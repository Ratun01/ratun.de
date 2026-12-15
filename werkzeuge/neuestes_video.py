#!/usr/bin/env python3
"""Holt für jeden Kanal aus einstellungen.js das neueste YouTube-Video (ohne Shorts)
und legt Vorschaubild + Titel auf der eigenen Seite ab:

  daten/videos.json          {kanalId: {id, titel, datum, bild}}
  bilder/video/<kanalId>.jpg  Vorschaubild

So lädt die Seite beim Öffnen nichts von Google; erst der Klick auf Play bindet YouTube ein.
Läuft automatisch über GitHub Actions (.github/workflows/seite.yml), geht aber auch lokal:
  python werkzeuge/neuestes_video.py
Nur Python-Standardbibliothek, keine Zusatzpakete.
"""
import json
import os
import re
import sys
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET

WURZEL = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EINSTELLUNGEN = os.path.join(WURZEL, "einstellungen.js")
ZIEL_JSON = os.path.join(WURZEL, "daten", "videos.json")
BILD_ORDNER = os.path.join(WURZEL, "bilder", "video")

KOPF = {
    "User-Agent": "Mozilla/5.0 (compatible; ratun-de-seite/1.0)",
    "Accept-Language": "de-DE,de;q=0.9",
    "Cookie": "SOCS=CAI; CONSENT=YES+1",  # vermeidet die EU-Zustimmungsseite
}
NS = {"a": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015"}


class KeineWeiterleitung(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def hole(url, weiterleiten=True, zeit=20):
    anfrage = urllib.request.Request(url, headers=KOPF)
    oeffner = urllib.request.build_opener() if weiterleiten else urllib.request.build_opener(KeineWeiterleitung)
    return oeffner.open(anfrage, timeout=zeit)


def kanaele():
    text = open(EINSTELLUNGEN, encoding="utf-8").read()
    return re.findall(r'kanalId\s*:\s*"(UC[\w-]{22})"', text)


def ist_short(video_id):
    """youtube.com/shorts/<id> liefert bei Shorts 200, bei normalen Videos eine Weiterleitung auf /watch."""
    try:
        antwort = hole("https://www.youtube.com/shorts/" + video_id, weiterleiten=False)
        return antwort.status == 200
    except urllib.error.HTTPError as f:
        if f.code in (301, 302, 303, 307, 308):
            return "/shorts/" in (f.headers.get("Location") or "")
        return False  # unklar -> lieber anzeigen als weglassen
    except Exception:
        return False


def neuestes_video(kanal_id):
    xml = hole("https://www.youtube.com/feeds/videos.xml?channel_id=" + kanal_id).read()
    wurzel = ET.fromstring(xml)
    for eintrag in wurzel.findall("a:entry", NS):
        vid = eintrag.findtext("yt:videoId", namespaces=NS)
        if not vid or ist_short(vid):
            continue
        return {
            "id": vid,
            "titel": (eintrag.findtext("a:title", namespaces=NS) or "").strip(),
            "datum": eintrag.findtext("a:published", namespaces=NS) or "",
        }
    return None


def lade_bild(video_id, ziel):
    for groesse in ("maxresdefault", "sddefault", "hqdefault"):
        try:
            daten = hole("https://i.ytimg.com/vi/%s/%s.jpg" % (video_id, groesse)).read()
            if len(daten) > 2000:  # YouTube liefert sonst ein graues Platzhalterbild
                with open(ziel, "wb") as d:
                    d.write(daten)
                return True
        except Exception:
            continue
    return False


def main():
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")  # Emojis in Titeln (Windows-Konsole)
    except Exception:
        pass
    os.makedirs(BILD_ORDNER, exist_ok=True)
    try:
        alt = json.load(open(ZIEL_JSON, encoding="utf-8"))
    except Exception:
        alt = {}
    neu = {}
    for kanal_id in kanaele():
        try:
            video = neuestes_video(kanal_id)
        except Exception as f:
            print("Kanal %s: Feed nicht lesbar (%s) – alter Stand bleibt" % (kanal_id, f))
            if kanal_id in alt:
                neu[kanal_id] = alt[kanal_id]
            continue
        if not video:
            print("Kanal %s: kein normales Video gefunden" % kanal_id)
            continue
        bild_datei = os.path.join(BILD_ORDNER, kanal_id + ".jpg")
        vorher = alt.get(kanal_id, {})
        if vorher.get("id") != video["id"] or not os.path.exists(bild_datei):
            if not lade_bild(video["id"], bild_datei):
                print("Kanal %s: Vorschaubild nicht ladbar" % kanal_id)
        video["bild"] = "bilder/video/%s.jpg" % kanal_id if os.path.exists(bild_datei) else ""
        neu[kanal_id] = video
        print("Kanal %s: %s – %s" % (kanal_id, video["id"], video["titel"]))
    if neu != alt:
        with open(ZIEL_JSON, "w", encoding="utf-8") as d:
            json.dump(neu, d, ensure_ascii=False, indent=2)
            d.write("\n")
        print("videos.json aktualisiert")
    else:
        print("keine Änderung")
    return 0


if __name__ == "__main__":
    sys.exit(main())
