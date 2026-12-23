export const generalPageAliases = {
  "ueber/": "about/",
  "kontakt/": "contact/",
  "datenschutz/": "privacy/",
};

export const youtubeChannel = { url: "https://www.youtube.com/@PrettyOldPixel", label: "YouTube-Kanal Pretty Old Pixel" };

export const projectLinks = [
  { url: "https://prettyoldpixel.de/", label: "Pretty Old Pixel – Website und Kontakt", description: "Weitere Informationen und Kontaktmöglichkeiten zu Pretty Old Pixel." },
  { ...youtubeChannel, description: "Originalvideos zu Retrospielen, Zeitschriften, Hardware und Gesprächen." },
  { url: "https://www.twitch.tv/prettyoldpixel", label: "Twitch-Kanal Pretty Old Pixel", description: "Livestreams von Pretty Old Pixel.", aboutOnly: true },
  { url: "https://discord.gg/7Gkh4XxVu", label: "Discord-Server von Pretty Old Pixel", description: "Community-Server zum Kanal: Austausch und Hinweise zu Videos.", contactOnly: true },
];

export const externalContentNotice = "Links zu externen Inhalten sind mit dem Symbol ↗ und einem zugänglichen Hinweis gekennzeichnet. Die verlinkten Websites werden erst beim Öffnen des Links aufgerufen. Verwendete Logos und Markenicons dienen der Zuordnung zu den jeweiligen Zeitschriften, Quellen und Diensten. Sie sind als statische Dateien dieser Website oder direkt im Seitencode eingebunden und laden selbst keine Inhalte von den Anbietern nach. Marken- und Kennzeichenrechte bleiben bei den jeweiligen Rechteinhabern. Für YouTube-Vorschaubilder und aktivierte Player gelten die gesonderten Hinweise zu direkten Verbindungen mit YouTube.";

export const projectInfo = [
  {
    route: "about/",
    title: "Über Pretty Old Pixel",
    description: "Der Videokatalog zum YouTube-Kanal Pretty Old Pixel: Retrospiele, Computerzeitschriften, Hardware und Gespräche mit Links zu den Originalquellen.",
    paragraphs: [
      "Diese Website ist der durchsuchbare Videokatalog zum YouTube-Kanal Pretty Old Pixel. Hier findest du öffentlich verfügbare Videos über Retrospiele, klassische Computerzeitschriften, Retro-Hardware und die Geschichte der Computer- und Videospiele. Die Originalvideos bleiben auf YouTube; die jeweiligen Seiten verlinken auf ihre Quellen.",
      "Spieleseiten bündeln Folgen einer Reihe. Blätterabende lassen sich über Zeitschriften und bekannte Heftausgaben finden. Weitere Themen sind Retrospektiven, Interviews und Gespräche. Vorhandene Kapitelverweise führen zu den entsprechenden Stellen im Video.",
      "Titel und Videobeschreibungen stammen aus den öffentlichen Kanalangaben. Ergänzende Angaben zu Spielen und Zeitschriften werden mit Quellen ausgewiesen. Nicht jedes Video enthält Kapitel oder vollständige Metadaten; unbekannte Angaben bleiben als solche erkennbar. Der Katalog ist keine vollständige Spieleenzyklopädie.",
    ],
  },
  {
    route: "contact/",
    title: "Kontakt und Quellen",
    description: "Kontaktinformationen auf prettyoldpixel.de und Originalquellen des YouTube-Kanals Pretty Old Pixel.",
    paragraphs: [
      "Kontaktinformationen zu Pretty Old Pixel findest du auf der Website prettyoldpixel.de. Der Link führt zu einer externen Website, nicht zu einem Kontaktformular dieses Katalogs. Welche Kontaktmöglichkeiten dort angeboten werden und wann eine Antwort möglich ist, richtet sich nach den Angaben auf der verlinkten Seite.",
      "Inhaltliche Originalquellen sind die öffentlich zugänglichen Videos vom YouTube-Kanal Pretty Old Pixel. Die Spiel-, Heft- und Videoseiten dieses Katalogs verlinken auf die jeweils zugehörigen Quellen. Für den Kontext einer Angabe sind die Originalbeschreibung und das betreffende Video maßgeblich.",
      "Dieser Katalog bietet keinen eigenen Support, keine direkte E-Mail-Adresse und keine Telefonnummer an. Der Kontaktlink trifft keine Aussage darüber, wer rechtlich für diese Website verantwortlich ist. Hinweise zum Hosting, zu externen Medien und zur lokalen Speicherung stehen auf der Datenschutzseite.",
    ],
  },
];
