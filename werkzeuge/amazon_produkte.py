#!/usr/bin/env python3
"""Holt für jedes Produkt aus daten/inhalte.csv Name und Produktbild über Amazons Creators API.

  daten/amazon.json   {"asins": {Link: ASIN}, "produkte": {ASIN: {titel, bild}}}

Die Seite zeigt das Bild direkt von Amazons Server an (Amazon erlaubt nicht, Produktbilder
selbst zu speichern; der Bild-Link darf höchstens 24 h alt sein -> dieses Skript läuft stündlich).
Steht in der Tabelle kein Name, nimmt die Seite den Amazon-Titel.

Zugangsdaten kommen aus den Umgebungsvariablen AMAZON_ID und AMAZON_SECRET
(bei GitHub als Repository-Secrets hinterlegt). Fehlen sie oder ist der Zugang noch nicht
freigeschaltet, bleibt alles wie es ist und das Skript endet trotzdem ohne Fehler,
damit das Veröffentlichen der Seite nie daran scheitert.
Nur Python-Standardbibliothek.
"""
import csv
import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request

WURZEL = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TABELLE = os.path.join(WURZEL, "daten", "inhalte.csv")
ZIEL_JSON = os.path.join(WURZEL, "daten", "amazon.json")

PARTNER_TAG = "ratugami0a-21"
MARKTPLATZ = "www.amazon.de"
TOKEN_URL = "https://api.amazon.co.uk/auth/o2/token"          # EU-Region (Credential-Version 3.2)
GETITEMS_URL = "https://creatorsapi.amazon/catalog/v1/getItems"
ASIN_MUSTER = re.compile(r"/(?:dp|gp/product|gp/aw/d|exec/obidos/ASIN)/([A-Z0-9]{10})(?:[/?#]|$)", re.I)
KOPF = {"User-Agent": "Mozilla/5.0 (compatible; ratun-de-seite/1.0)"}


class KeineWeiterleitung(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def asin_aus_url(url):
    m = ASIN_MUSTER.search(url or "")
    return m.group(1).upper() if m else ""


def asin_fuer_link(link):
    """Direkte Amazon-Links enthalten die ASIN. Kurzlinks (amzn.to) werden genau einmal
    aufgelöst: nur die Weiterleitungsadresse lesen, Amazon selbst wird nicht aufgerufen."""
    asin = asin_aus_url(link)
    if asin or not re.match(r"^https?://(amzn\.to|amzn\.eu|a\.co|link\.amazon|amzlinks\.in)/", link or "", re.I):
        return asin
    url = link
    oeffner = urllib.request.build_opener(KeineWeiterleitung)
    for _ in range(4):  # Kurzlinks leiten teils über mehrere Stationen weiter (link.amazon -> amzlinks.in -> amazon.de)
        try:
            oeffner.open(urllib.request.Request(url, headers=KOPF), timeout=20)
            return ""  # keine Weiterleitung
        except urllib.error.HTTPError as f:
            if f.code not in (301, 302, 303, 307, 308):
                return ""
            url = urllib.parse.urljoin(url, f.headers.get("Location") or "")
        except Exception as f:
            print("Kurzlink nicht auflösbar (%s): %s" % (type(f).__name__, link))
            return ""
        asin = asin_aus_url(url)
        if asin:
            return asin  # Amazon selbst wird nie aufgerufen
    return ""


def post_json(url, daten, kopf):
    anfrage = urllib.request.Request(url, data=json.dumps(daten).encode("utf-8"), method="POST",
                                     headers=dict(KOPF, **kopf, **{"Content-Type": "application/json"}))
    with urllib.request.urlopen(anfrage, timeout=30) as antwort:
        return json.loads(antwort.read().decode("utf-8"))


def fehlertext(f):
    try:
        j = json.loads(f.read().decode("utf-8"))
        return "%s %s %s" % (f.code, j.get("reason") or j.get("type") or j.get("error") or "", j.get("message") or "")
    except Exception:
        return str(f.code)


def hole_token():
    j = post_json(TOKEN_URL, {
        "grant_type": "client_credentials",
        "client_id": os.environ["AMAZON_ID"].strip(),
        "client_secret": os.environ["AMAZON_SECRET"].strip(),
        "scope": "creatorsapi::default",
    }, {})
    return j["access_token"]


def hole_produkte(token, asins):
    ergebnis = {}
    for i in range(0, len(asins), 10):  # max. 10 ASINs pro Anfrage
        j = post_json(GETITEMS_URL, {
            "itemIds": asins[i:i + 10],
            "itemIdType": "ASIN",
            "marketplace": MARKTPLATZ,
            "partnerTag": PARTNER_TAG,
            "resources": ["itemInfo.title", "images.primary.large"],
        }, {"Authorization": "Bearer " + token, "x-marketplace": MARKTPLATZ})
        container = j.get("itemResults") or j.get("itemsResult") or j.get("ItemsResult") or {}
        for p in container.get("items") or container.get("Items") or []:
            asin = (p.get("asin") or p.get("ASIN") or "").upper()
            titel = (((p.get("itemInfo") or {}).get("title") or {}).get("displayValue") or "").strip()
            bild = ((((p.get("images") or {}).get("primary") or {}).get("large") or {}).get("url") or "")
            if asin and bild.startswith("https://"):
                ergebnis[asin] = {"titel": titel, "bild": bild}
        for fehler in j.get("errors") or []:
            print("Amazon meldet: %s %s" % (fehler.get("code", ""), fehler.get("message", "")))
    return ergebnis


def main():
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass
    try:
        alt = json.load(open(ZIEL_JSON, encoding="utf-8"))
    except Exception:
        alt = {}
    zuordnung = dict(alt.get("asins") or {})
    with open(TABELLE, encoding="utf-8", newline="") as d:
        zeilen = list(csv.DictReader(d))
    links = []
    for z in zeilen:
        z = {k.strip().lower(): (v or "").strip() for k, v in z.items() if k}
        if z.get("typ") == "produkt" and z.get("link"):
            links.append(z["link"])

    # ASINs ermitteln (neue Links nur einmal, danach aus amazon.json)
    zuordnung = {l: zuordnung[l] for l in links if zuordnung.get(l)}
    for link in links:
        if link not in zuordnung:
            asin = asin_fuer_link(link)
            if asin:
                zuordnung[link] = asin
                print("Neuer Link %s -> ASIN %s" % (link, asin))
            else:
                print("Keine ASIN gefunden: %s" % link)

    produkte = {a: p for a, p in (alt.get("produkte") or {}).items() if a in zuordnung.values()}
    if os.environ.get("AMAZON_ID") and os.environ.get("AMAZON_SECRET"):
        try:
            token = hole_token()
            frisch = hole_produkte(token, sorted(set(zuordnung.values())))
            print("Amazon: %d von %d Produkten aktualisiert" % (len(frisch), len(set(zuordnung.values()))))
            produkte = {a: frisch[a] for a in sorted(set(zuordnung.values())) if a in frisch}
        except urllib.error.HTTPError as f:
            print("Amazon-Schnittstelle: %s (nicht schlimm, Seite nutzt solange die eigenen Bilder)" % fehlertext(f))
            produkte = {}  # Bild-Links ohne Erneuerung nicht weiter nutzen (24-h-Regel)
        except Exception as f:
            print("Amazon-Schnittstelle nicht erreichbar: %s" % type(f).__name__)
            produkte = {}
    else:
        print("AMAZON_ID / AMAZON_SECRET nicht gesetzt - nur ASINs ermittelt")
        produkte = {}

    neu = {"asins": zuordnung, "produkte": produkte}
    if neu != alt:
        with open(ZIEL_JSON, "w", encoding="utf-8") as d:
            json.dump(neu, d, ensure_ascii=False, indent=2, sort_keys=True)
            d.write("\n")
        print("amazon.json aktualisiert")
    else:
        print("keine Änderung")
    return 0


if __name__ == "__main__":
    sys.exit(main())
