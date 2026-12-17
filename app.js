(function () {
  "use strict";
  var E = window.RATUN || {};
  var $ = function (id) { return document.getElementById(id); };

  // ---------- Schwebende Mini-Logos im Hintergrund ----------
  (function () {
    var hg = document.querySelector(".hintergrund");
    if (!hg) { return; }
    var anzahl = window.innerWidth < 600 ? 10 : 16;
    for (var i = 0; i < anzahl; i++) {
      var img = document.createElement("img");
      var groesse = 16 + Math.random() * 34;          // 16–50 px
      var dauer = 22 + Math.random() * 26;            // 22–48 s
      img.src = E.profilbild || "bilder/logo.png";
      img.alt = ""; img.className = "mini-logo"; img.decoding = "async";
      img.style.width = groesse + "px";
      img.style.left = (Math.random() * 100) + "%";
      img.style.opacity = (0.08 + Math.random() * 0.17).toFixed(2);
      img.style.animationDuration = dauer + "s";
      img.style.animationDelay = (-Math.random() * dauer) + "s"; // sofort über den Bildschirm verteilt
      img.style.setProperty("--seite", ((Math.random() * 6 + 2) * (Math.random() < .5 ? -1 : 1)) + "vw");
      img.style.setProperty("--dreh", ((Math.random() * 300 + 60) * (Math.random() < .5 ? -1 : 1)) + "deg");
      hg.appendChild(img);
    }
  })();

  // ---------- Besucherzähler (Umami, ohne Cookies) ----------
  // Zählt Seitenaufrufe und jeden Klick auf Kacheln, Links und Knöpfe als Ereignis "Bereich: Name".
  (function () {
    var u = E.umami || {};
    if (!/^[0-9a-f-]{36}$/i.test(u.websiteId || "")) { return; }
    var s = document.createElement("script");
    s.defer = true; s.src = u.skript || "https://cloud.umami.is/script.js";
    s.setAttribute("data-website-id", u.websiteId);
    if (u.domain) { s.setAttribute("data-domains", u.domain); }
    document.head.appendChild(s);

    var KURZ = { "video-block": "Video", "partner-block": "Partner", "codes-block": "Rabattcode", "produkte-block": "Setup",
                 "modelle-block": "3D-Modell", "kontakt-block": "Kooperation", "links": "Link" };
    function bereich(el) {
      var b = el.closest("section, header, footer, nav");
      if (!b) { return "Seite"; }
      if (b.matches("header, nav")) { return "Social"; }
      if (b.matches("footer")) { return "Fuß"; }
      if (KURZ[b.id]) { return KURZ[b.id]; }
      var h = b.querySelector("h2");
      return h ? h.textContent.replace(/^[^\wÄÖÜäöü0-9]+/, "").trim() : "Seite";
    }
    function name(el) {
      var t = el.dataset.name || el.getAttribute("aria-label") || "";
      if (!t) { var s = el.querySelector("strong"); t = s ? s.textContent : el.textContent; }
      return t.replace(/\s*\*$/, "").replace(/\s+/g, " ").trim();
    }
    document.addEventListener("click", function (e) {
      var el = e.target.closest("a, button");
      if (!el || !window.umami || typeof window.umami.track !== "function") { return; }
      if (el.classList.contains("karussell-pfeil")) { return; } // Blättern nicht zählen
      var ber = bereich(el), n = name(el) || "Unbenannt";
      var ereignis = (ber + ": " + n).slice(0, 50);
      window.umami.track(ereignis, { bereich: ber, name: n.slice(0, 100), ziel: (el.href || "").slice(0, 200) });
    }, true);
  })();

  // ---------- Kopf ----------
  if (E.name) { $("name").textContent = E.name; }
  if (E.motto) { $("motto").textContent = E.motto; }
  if (E.profilbild) { $("profilbild").src = E.profilbild; }

  var ICONS = {
    youtube: '<path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.7 15.1V8.9l5.8 3.1-5.8 3.1z"/>',
    instagram: '<path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4zM17.3 5.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zM12 2.2c2.7 0 3 0 4 .1 2.7.1 4 1.4 4.1 4.1.1 1 .1 1.3.1 4s0 3-.1 4c-.1 2.7-1.4 4-4.1 4.1-1 .1-1.3.1-4 .1s-3 0-4-.1C5.3 19.9 4 18.6 3.9 15.9c-.1-1-.1-1.3-.1-4s0-3 .1-4C4 5.3 5.3 4 8 3.9c1-.1 1.3-.1 4-.1z"/>',
    tiktok: '<path d="M16.6 2h-3.3v13.2a2.9 2.9 0 1 1-2.9-2.9c.3 0 .6 0 .8.1V9a6.3 6.3 0 1 0 5.4 6.2V8.6a8 8 0 0 0 4.6 1.5V6.8a4.7 4.7 0 0 1-4.6-4.8z"/>',
    twitch: '<path d="M4 2 2.5 5.8v14h4.8V22h2.7l2.6-2.2h3.9L22 14.3V2H4zm16 11.3-3 3h-4.9l-2.6 2.2v-2.2H5.4V4H20v9.3zM15.4 6.8h2v5.6h-2zm-5.3 0h2v5.6h-2z"/>',
    discord: '<path d="M20 5.3A17 17 0 0 0 15.8 4l-.5 1a16 16 0 0 0-4.6 0l-.5-1A17 17 0 0 0 6 5.3 17.6 17.6 0 0 0 3 17.2a17 17 0 0 0 5.1 2.6l1.1-1.8-1.7-.8.4-.3a12 12 0 0 0 10.2 0l.4.3-1.7.8 1.1 1.8a17 17 0 0 0 5.1-2.6A17.6 17.6 0 0 0 20 5.3zM9.5 14.8c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2zm5 0c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2z"/>'
  };
  var NAMEN = { youtube: "YouTube", instagram: "Instagram", tiktok: "TikTok", twitch: "Twitch", discord: "Discord" };
  var soz = E.sozial || {};
  Object.keys(ICONS).forEach(function (k) {
    if (!soz[k]) { return; }
    var a = document.createElement("a");
    a.href = soz[k]; a.target = "_blank"; a.rel = "noopener";
    a.setAttribute("aria-label", NAMEN[k]);
    a.className = "sozial-" + k;
    a.style.animationDelay = (0.35 + $("sozial").children.length * 0.08) + "s";
    a.innerHTML = '<span class="sozial-kreis"><svg viewBox="0 0 24 24" aria-hidden="true">' + ICONS[k] + '</svg></span><span class="sozial-name">' + NAMEN[k] + "</span>";
    $("sozial").appendChild(a);
  });

  // ---------- Kontakt-Knopf ----------
  var kontakt = E.kontakt || {};
  if (kontakt.mail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(kontakt.mail)) {
    $("kontakt-knopf").href = "mailto:" + kontakt.mail + (kontakt.betreff ? "?subject=" + encodeURIComponent(kontakt.betreff) : "");
    $("kontakt-mail").textContent = kontakt.mail;
    $("kontakt-kopieren").addEventListener("click", function () {
      var fertig = function () { toast("Adresse kopiert"); };
      if (navigator.clipboard) { navigator.clipboard.writeText(kontakt.mail).then(fertig, fertig); } else { fertig(); }
    });
    $("kontakt-block").hidden = false;
  }

  // ---------- Neuestes Video (lädt erst nach Klick, wegen Datenschutz) ----------
  var kanaele = (E.kanaele || []).filter(function (k) { return k.kanalId; });
  var aktiv = 0;
  var videos = {}; // daten/videos.json: neuestes Video je Kanal (ohne Shorts), Vorschaubild liegt auf dieser Seite
  var IFRAME_ERLAUBT = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";

  function zeigeVorschau() {
    var k = kanaele[aktiv]; if (!k) { return; }
    var v = videos[k.kanalId.trim()];
    var knopf = el("button", "video-laden"); knopf.type = "button"; knopf.id = "video-laden";
    var bild = v && /^[\w-]{11}$/.test(v.id || "") ? bildOk(v.bild) : "";
    if (bild) {
      knopf.classList.add("mit-bild");
      knopf.style.backgroundImage = "url('" + bild + "?v=" + v.id + "')";
      knopf.setAttribute("aria-label", "Video abspielen: " + (v.titel || ""));
    }
    knopf.appendChild(el("span", "play", "▶"));
    knopf.lastChild.setAttribute("aria-hidden", "true");
    if (!bild) { knopf.appendChild(el("span", "", "Video laden")); }
    knopf.appendChild(el("small", "", "Beim Abspielen wird eine Verbindung zu YouTube hergestellt."));
    knopf.addEventListener("click", ladeVideo);
    $("video").innerHTML = ""; $("video").appendChild(knopf);
    zeigeInfo();
  }

  // Titelzeile oben (Kanalbild, Videotitel, Kanal · Alter) wie bei YouTube
  function vorWann(datum) {
    var t = Date.parse(datum); if (!t) { return ""; }
    var s = (Date.now() - t) / 1000, rtf = window.Intl && Intl.RelativeTimeFormat ? new Intl.RelativeTimeFormat("de", { numeric: "auto" }) : null;
    if (!rtf) { return ""; }
    var stufen = [[31536000, "year"], [2592000, "month"], [604800, "week"], [86400, "day"], [3600, "hour"], [60, "minute"]];
    for (var i = 0; i < stufen.length; i++) { if (s >= stufen[i][0]) { return rtf.format(-Math.floor(s / stufen[i][0]), stufen[i][1]); } }
    return "gerade eben";
  }
  function zeigeInfo() {
    var k = kanaele[aktiv], v = k && videos[k.kanalId.trim()];
    if (!v || !v.titel) { $("video-info").hidden = true; return; }
    $("video-info-titel").textContent = v.titel;
    $("video-info-meta").textContent = [E.name || "Ratun", vorWann(v.datum)].filter(Boolean).join(" · ");
    $("video-info").title = v.titel;
    $("video-info").hidden = false;
  }
  $("video-info").addEventListener("click", function () { if (!$("video").querySelector("iframe")) { ladeVideo(); } });

  fetch("daten/videos.json", { cache: "no-store" })
    .then(function (r) { return r.ok ? r.json() : {}; })
    .then(function (j) { videos = j || {}; if (!$("video").querySelector("iframe")) { zeigeVorschau(); } })
    .catch(function () {});
  if (!kanaele.length) {
    $("video").innerHTML = '<p class="leer">Hier erscheint automatisch dein neuestes Video, sobald die Kanal-ID in einstellungen.js eingetragen ist.</p>';
  } else {
    if (kanaele.length > 1) {
      kanaele.forEach(function (k, i) {
        var b = document.createElement("button");
        b.type = "button"; b.textContent = k.titel; b.setAttribute("role", "tab");
        b.setAttribute("aria-selected", i === 0 ? "true" : "false");
        b.addEventListener("click", function () {
          aktiv = i;
          Array.prototype.forEach.call($("video-tabs").children, function (c, j) { c.setAttribute("aria-selected", j === i ? "true" : "false"); });
          if ($("video").querySelector("iframe")) { ladeVideo(); } else { zeigeVorschau(); }
        });
        $("video-tabs").appendChild(b);
      });
    }
    $("video-laden").addEventListener("click", ladeVideo);
  }
  function ladeVideo() {
    var id = kanaele[aktiv].kanalId.trim();
    var v = videos[id];
    var src = v && /^[\w-]{11}$/.test(v.id || "")
      ? "https://www.youtube-nocookie.com/embed/" + v.id + "?autoplay=1&rel=0"
      : "https://www.youtube-nocookie.com/embed/videoseries?list=" + encodeURIComponent("UU" + id.slice(2)); // Notlösung: Upload-Playlist
    $("video").innerHTML = '<iframe src="' + src + '" title="Neuestes Video" allow="' + IFRAME_ERLAUBT + '" allowfullscreen></iframe>';
    zeigeInfo();
  }

  // ---------- Inhalte aus Tabelle ----------
  function csv(text) {
    var zeilen = [], z = [], f = "", q = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else { q = false; } }
        else { f += c; }
      } else if (c === '"') { q = true; }
      else if (c === ",") { z.push(f); f = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") { i++; }
        z.push(f); zeilen.push(z); z = []; f = "";
      } else { f += c; }
    }
    if (f !== "" || z.length) { z.push(f); zeilen.push(z); }
    var kopf = (zeilen.shift() || []).map(function (h) { return h.trim().toLowerCase(); });
    return zeilen.filter(function (r) { return r.join("").trim(); }).map(function (r) {
      var o = {}; kopf.forEach(function (h, j) { o[h] = (r[j] || "").trim(); }); return o;
    });
  }
  function ja(w) { return /^(ja|j|x|yes|1|true)$/i.test(w || ""); }
  function sicher(url) { return /^(https?:|mailto:)/i.test(url || "") ? url : ""; }
  function bildOk(url) { return /^(https:\/\/|bilder\/)[^\s"'<>]+$/i.test(url || "") ? url : ""; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text) { e.textContent = text; } return e; }
  function linkEl(url, cls) {
    var a = el("a", cls); var u = sicher(url);
    if (u) { a.href = u; if (!/^mailto:/i.test(u)) { a.target = "_blank"; a.rel = "noopener sponsored"; } }
    return a;
  }

  function zeige(daten) {
    daten = daten.filter(function (d) { return d.sichtbar === "" || d.sichtbar === undefined || ja(d.sichtbar); });
    // Spalte "Bis" (JJJJ-MM-TT): Eintrag ist bis einschließlich diesem Tag sichtbar, danach automatisch weg
    var j = new Date(), heute = j.getFullYear() + "-" + ("0" + (j.getMonth() + 1)).slice(-2) + "-" + ("0" + j.getDate()).slice(-2);
    daten = daten.filter(function (d) { return !/^\d{4}-\d{2}-\d{2}$/.test(d.bis || "") || heute <= d.bis; });
    // Spalte "Ab" (JJJJ-MM-TT): Eintrag erscheint erst ab diesem Tag (z. B. Kachel wechselt den Text)
    daten = daten.filter(function (d) { return !/^\d{4}-\d{2}-\d{2}$/.test(d.ab || "") || heute >= d.ab; });

    // Links (große Buttons ganz oben)
    var links = daten.filter(function (d) { return d.typ === "link"; });
    links.forEach(function (d) {
      var a = linkEl(d.link, "knopf"); a.textContent = d.name + (ja(d.anzeige) ? " *" : ""); $("links").appendChild(a);
    });
    $("links").hidden = !links.length;

    // Partner-Kacheln
    var partner = daten.filter(function (d) { return d.typ === "partner"; });
    // Typ "partnerprodukt": kleine Produkte IN der Partner-Kachel, Kategorie = Name der Kachel
    var pprod = daten.filter(function (d) { return d.typ === "partnerprodukt"; });
    partner.forEach(function (d) {
      var eigene = pprod.filter(function (p) { return p.kategorie === d.name && sicher(p.link); });
      var a = linkEl(d.link, eigene.length ? "partner-kopf" : "partner-kachel");
      a.dataset.name = d.name; // für die Klick-Zählung
      var huelle = a;
      if (eigene.length) {
        // Kachel als Rahmen; oben der Link zum Shop, darunter die Produkte (keine Links in Links)
        huelle = el("div", "partner-kachel mit-produkten");
        huelle.appendChild(a);
      }
      var logo = el("div", "partner-logo");
      // Spalte "Farbe": "Hintergrund Schrift [Rand]" als Hex, z. B. "#00AE42 #FFFFFF"
      var farben = (d.farbe || "").split(/\s+/).filter(function (f) { return /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(f); });
      if (farben[0]) { logo.style.background = farben[0]; }
      if (farben[1]) { logo.style.color = farben[1]; }
      var rand = farben[2] || farben[0];
      if (rand) { huelle.style.setProperty("--marke", rand); huelle.classList.add("mit-marke"); }
      if (bildOk(d.bild)) { var img = el("img"); img.src = d.bild; img.alt = d.name; img.loading = "lazy"; logo.appendChild(img); }
      else { logo.textContent = d.name; }
      a.appendChild(logo);
      var txt = el("div", "partner-text");
      if (d.beschreibung) { txt.appendChild(el("span", "", d.beschreibung)); }
      if (d.rabattcode) {
        // Code-Knopf in der Kachel: Klick kopiert nur den Code und öffnet NICHT den Link der Kachel
        var ck = el("span", "partner-code", d.rabattcode);
        ck.setAttribute("role", "button"); ck.tabIndex = 0;
        ck.title = "Code kopieren"; ck.setAttribute("aria-label", "Code " + d.rabattcode + " kopieren");
        // Spalte "Rabatt" (z. B. "10 %"): steht direkt am Code
        if (d.rabatt) { ck.insertBefore(el("span", "partner-code-rabatt", "−" + d.rabatt.replace(/^[-−]\s*/, "")), ck.firstChild); }
        ck.appendChild(el("span", "partner-code-hinweis", d.rabatt ? "Rabattcode · kopieren" : "kopieren"));
        (function (code) {
          var kopiere = function (e) {
            e.preventDefault(); e.stopPropagation();
            var fertig = function () { toast("Code " + code + " kopiert"); };
            if (navigator.clipboard) { navigator.clipboard.writeText(code).then(fertig, fertig); } else { fertig(); }
          };
          ck.addEventListener("click", kopiere);
          ck.addEventListener("mousedown", function (e) { e.preventDefault(); }); // kein Fokus-Sprung per Maus
          ck.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { kopiere(e); } });
        })(d.rabattcode);
        txt.appendChild(ck);
      }
      a.appendChild(txt);
      a.appendChild(el("span", "partner-pfeil", "→"));
      if (eigene.length) {
        var reihe = el("div", "partner-produkte");
        eigene.forEach(function (p) {
          var pa = linkEl(p.link, "partner-produkt");
          pa.dataset.name = d.name + ": " + p.name;
          var pb = el("div", "partner-produkt-bild");
          if (bildOk(p.bild)) { var pi = el("img"); pi.src = p.bild; pi.alt = p.name; pi.loading = "lazy"; pi.referrerPolicy = "no-referrer"; pb.appendChild(pi); }
          pa.appendChild(pb);
          pa.appendChild(el("strong", "", p.beschreibung || p.name));
          if (p.beschreibung) { pa.appendChild(el("span", "", p.name)); }
          reihe.appendChild(pa);
        });
        huelle.appendChild(reihe);
      }
      if (ja(d.anzeige)) { huelle.appendChild(el("em", "anzeige", "Anzeige")); }
      $("partner").appendChild(huelle);
    });
    $("partner-block").hidden = !partner.length;

    // Rabattcodes
    var codes = daten.filter(function (d) { return d.typ === "code"; });
    codes.forEach(function (d) {
      var k = el("div", "code");
      var t = el("div", "code-text");
      t.appendChild(el("strong", "", d.name + (ja(d.anzeige) ? " *" : "")));
      if (d.beschreibung) { t.appendChild(el("span", "", d.beschreibung)); }
      k.appendChild(t);
      var b = el("button", "code-knopf", d.rabattcode); b.type = "button";
      b.setAttribute("aria-label", "Code " + d.rabattcode + " kopieren");
      b.addEventListener("click", function () {
        var fertig = function () { toast("Code " + d.rabattcode + " kopiert"); };
        if (navigator.clipboard) { navigator.clipboard.writeText(d.rabattcode).then(fertig, fertig); } else { fertig(); }
        var u = sicher(d.link); if (u) { setTimeout(function () { window.open(u, "_blank", "noopener"); }, 400); }
      });
      k.appendChild(b);
      $("codes").appendChild(k);
    });
    $("codes-block").hidden = !codes.length;

    // Produkte mit Kategorie-Filter. Bild (und Name, falls leer) kommen automatisch von Amazon
    // (daten/amazon.json, stündlich erneuert); das Bild wird direkt von Amazons Server geladen.
    var produkte = daten.filter(function (d) { return d.typ === "produkt"; });
    produkte.forEach(function (p) {
      var a = (amazon.produkte || {})[(amazon.asins || {})[p.link]];
      if (!a) { return; }
      if (/^https:\/\/(m\.media-amazon\.com|images-[a-z]{2}\.ssl-images-amazon\.com)\/[^\s"'<>]+$/i.test(a.bild || "")) {
        p.bild = a.bild; p.vonAmazon = true;
      }
      if (!p.name && a.titel) { p.name = kurzName(a.titel); }
    });
    produkte.forEach(function (p) {
      if (/^https:\/\/m\.media-amazon\.com\//i.test(p.bild || "")) { p.vonAmazon = true; }
      if (!p.name) { p.name = p.beschreibung || "Produkt"; p.beschreibung = ""; } // bis Amazon den Namen liefert
    });
    var kats = [];
    produkte.forEach(function (p) { if (p.kategorie && kats.indexOf(p.kategorie) < 0) { kats.push(p.kategorie); } });
    function filtere(kat) {
      $("produkte").innerHTML = "";
      produkte.filter(function (p) { return !kat || p.kategorie === kat; }).forEach(function (p) {
        var a = linkEl(p.link, "produkt");
        var bild = el("div", "produkt-bild");
        if (bildOk(p.bild)) {
          var img = el("img"); img.alt = p.name; img.loading = "lazy";
          if (p.vonAmazon) { img.referrerPolicy = "no-referrer"; }
          img.src = p.bild; bild.appendChild(img);
        }
        else { bild.textContent = (p.name || "?").charAt(0); }
        a.appendChild(bild);
        var txt = el("div", "produkt-text");
        txt.appendChild(el("strong", "", p.name + (ja(p.anzeige) ? " *" : "")));
        if (p.beschreibung) { txt.appendChild(el("span", "", p.beschreibung)); }
        a.appendChild(txt);
        a.appendChild(el("span", "produkt-ansehen", "Ansehen →"));
        $("produkte").appendChild(a);
      });
      $("produkte").scrollLeft = 0; pfeile();
    }
    // Karussell: Pfeile am PC, Ausblendung am rechten Rand nur solange es weitergeht
    function pfeile() {
      var p = $("produkte"), ende = p.scrollLeft + p.clientWidth >= p.scrollWidth - 4;
      $("produkte-zurueck").disabled = p.scrollLeft <= 4;
      $("produkte-weiter").disabled = ende;
      p.classList.toggle("am-ende", ende);
    }
    function blaettern(r) {
      var p = $("produkte"), karte = p.querySelector(".produkt");
      p.scrollBy({ left: r * (karte ? karte.offsetWidth + 10 : 200) * 2, behavior: "smooth" });
    }
    $("produkte").addEventListener("scroll", pfeile, { passive: true });
    window.addEventListener("resize", pfeile);
    $("produkte-zurueck").addEventListener("click", function () { blaettern(-1); });
    $("produkte-weiter").addEventListener("click", function () { blaettern(1); });
    if (kats.length > 1) {
      ["Alle"].concat(kats).forEach(function (k, i) {
        var b = el("button", "", k); b.type = "button"; b.setAttribute("role", "tab");
        b.setAttribute("aria-selected", i === 0 ? "true" : "false");
        b.addEventListener("click", function () {
          Array.prototype.forEach.call($("filter").children, function (c) { c.setAttribute("aria-selected", c === b ? "true" : "false"); });
          filtere(i === 0 ? "" : k);
        });
        $("filter").appendChild(b);
      });
    }
    filtere("");
    $("produkte-block").hidden = !produkte.length;

    // 3D-Modelle, die ich gedruckt habe: eigenes Karussell, Bild = Foto vom Druck/Modell
    var modelle = daten.filter(function (d) { return d.typ === "modell"; });
    modelle.forEach(function (m) {
      var a = linkEl(m.link, "produkt modell");
      var bild = el("div", "produkt-bild");
      if (bildOk(m.bild)) { var img = el("img"); img.alt = m.name; img.loading = "lazy"; img.referrerPolicy = "no-referrer"; img.src = m.bild; bild.appendChild(img); }
      else { bild.textContent = (m.name || "?").charAt(0); }
      a.appendChild(bild);
      var txt = el("div", "produkt-text");
      txt.appendChild(el("strong", "", m.name || "3D-Modell"));
      if (m.beschreibung) { txt.appendChild(el("span", "", m.beschreibung)); }
      a.appendChild(txt);
      a.appendChild(el("span", "produkt-ansehen", "Zum Modell →"));
      $("modelle").appendChild(a);
    });
    function modellPfeile() {
      var p = $("modelle"), ende = p.scrollLeft + p.clientWidth >= p.scrollWidth - 4;
      $("modelle-zurueck").disabled = p.scrollLeft <= 4;
      $("modelle-weiter").disabled = ende;
      p.classList.toggle("am-ende", ende);
      p.classList.toggle("zentriert", p.scrollWidth <= p.clientWidth + 4);   // wenige Modelle: mittig statt links
    }
    function modellBlaettern(r) {
      var p = $("modelle"), karte = p.querySelector(".produkt");
      p.scrollBy({ left: r * (karte ? karte.offsetWidth + 10 : 200) * 2, behavior: "smooth" });
    }
    $("modelle").addEventListener("scroll", modellPfeile, { passive: true });
    window.addEventListener("resize", modellPfeile);
    $("modelle-zurueck").addEventListener("click", function () { modellBlaettern(-1); });
    $("modelle-weiter").addEventListener("click", function () { modellBlaettern(1); });
    $("modelle-block").hidden = !modelle.length;
    modellPfeile();

    // Freie Blöcke
    daten.filter(function (d) { return d.typ === "text"; }).forEach(function (d) {
      var s = el("section", "block frei");
      if (d.name) { s.appendChild(el("h2", "", d.name)); }
      if (bildOk(d.bild)) { var img = el("img", "frei-bild"); img.src = d.bild; img.alt = ""; img.loading = "lazy"; s.appendChild(img); }
      if (d.beschreibung) { s.appendChild(el("p", "", d.beschreibung)); }
      if (sicher(d.link)) { var a = linkEl(d.link, "knopf klein"); a.textContent = "Mehr"; s.appendChild(a); }
      $("bloecke").appendChild(s);
    });
  }

  function toast(t) {
    $("toast").textContent = t; $("toast").classList.add("an");
    clearTimeout(toast.z); toast.z = setTimeout(function () { $("toast").classList.remove("an"); }, 1800);
  }

  // ---------- Bereiche gleiten beim Scrollen sanft ins Bild ----------
  (function () {
    var ruhig = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (ruhig || !("IntersectionObserver" in window)) { return; }
    var beob = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("ist-sichtbar"); beob.unobserve(e.target); }
      });
    }, { threshold: 0.08 });
    Array.prototype.forEach.call(document.querySelectorAll(".block"), function (b) {
      if (b.getBoundingClientRect().top > window.innerHeight * 0.9) { b.classList.add("scroll-rein"); beob.observe(b); }
    });
  })();

  // Amazon-Titel kürzen: "Gigabyte M28U EU Monitor 28 Zoll, 3840x2160 ..." -> "Gigabyte M28U EU Monitor 28 Zoll"
  function kurzName(t) {
    t = String(t).split(/\s[-–|]\s|,\s|\s\(/)[0].trim();
    return t.length > 48 ? t.slice(0, 46).replace(/\s+\S*$/, "") + " …" : t;
  }

  var amazon = {};
  var quelle = E.tabelleCsv ? E.tabelleCsv : "daten/inhalte.csv";
  var amazonLaden = fetch("daten/amazon.json", { cache: "no-store" })
    .then(function (r) { return r.ok ? r.json() : {}; })
    .then(function (j) { amazon = j || {}; }, function () {});
  fetch(quelle, { cache: "no-store" })
    .then(function (r) { if (!r.ok) { throw new Error(r.status); } return r.text(); })
    .then(function (t) { return amazonLaden.then(function () { zeige(csv(t)); }); })
    .catch(function () {
      $("produkte").innerHTML = '<p class="leer">Die Produkte konnten gerade nicht geladen werden.</p>';
    });
})();
