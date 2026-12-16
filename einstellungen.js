// ============================================================
//  EINSTELLUNGEN – das hier darfst du jederzeit ändern.
//  Produkte, Codes und Blöcke pflegst du in der Google-Tabelle
//  (siehe ANLEITUNG.md), nicht hier.
// ============================================================
window.RATUN = {
  name: "Ratun",
  motto: "Gaming · Technik · Quad",
  profilbild: "bilder/logo.png",

  // YouTube-Kanäle: die Kanal-ID beginnt mit "UC".
  // Zu finden auf youtube.com > dein Kanal > Info > Kanal teilen > Kanal-ID kopieren.
  // Das jeweils neueste Video wird dann automatisch angezeigt.
  kanaele: [
    { titel: "Gaming & Technik", kanalId: "UC8kChes38fwPR7qtKJfaIiw" },
    { titel: "Quad",             kanalId: "UCPi3T6tZ_bNzBSEv58Wnl2Q" }
  ],

  // Soziale Netzwerke (leer lassen = wird nicht angezeigt)
  sozial: {
    youtube:   "https://www.youtube.com/channel/UC8kChes38fwPR7qtKJfaIiw",
    instagram: "https://www.instagram.com/ratun_insta/",
    tiktok:    "https://www.tiktok.com/@ratun0",
    twitch:    "https://www.twitch.tv/ratun_",
    discord:   "https://discord.com/invite/PcuNtrUaTg"
  },

  // Kontakt-Knopf: Mail-Adresse und vorgefüllter Betreff (leer = Knopf wird nicht angezeigt)
  kontakt: {
    mail: "kontakt@ratun.de",
    betreff: "Kooperationsanfrage über ratun.de"
  },

  // Link zur veröffentlichten Google-Tabelle als CSV.
  // Leer lassen = es wird die Beispieldatei daten/inhalte.csv benutzt.
  tabelleCsv: "",

  // Besucherzähler Umami (ohne Cookies). Website-ID aus Umami: Einstellungen > Websites > Bearbeiten.
  // Leer lassen = kein Zähler. Gezählt wird nur auf ratun.de, nicht in der lokalen Vorschau.
  umami: {
    websiteId: "768655d6-a334-468d-bd4b-3dbacd37cc45",
    skript: "https://cloud.umami.is/script.js",
    domain: "ratun.de"
  }
};
