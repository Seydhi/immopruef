export interface Seite {
  titel: string
  /** Was auf der Seite zu sehen ist */
  text: string
  /** Was der Besucher mit der Maus markiert hat */
  auswahl: string
  /** Eingeklappte Abschnitte */
  versteckt: string
  adresse: string
  /** Großes eingebettetes Fenster einer anderen Website, dort hat die Erweiterung keinen Zugriff */
  rahmen?: string
  /** false: Die Seite lädt noch */
  fertig: boolean
  /** PDF-Datei im Browser: Der Text darin ist nicht lesbar */
  pdf: boolean
}

/**
 * Läuft in der fremden Seite, liest nur und ändert dort nichts. Der Browser überträgt allein den Text dieser
 * Funktion, deshalb darf sie nichts von außen benutzen.
 */
export function sammle(): Seite {
  const koerper = document.body as HTMLElement | null
  // Menüs, Formulare und Bildwechsler sind keine eingeklappten Abschnitte, dort stehen oft andere Angebote
  const auslassen = ['cookie', 'consent', 'menu', 'modal', 'slider', 'swiper', 'carousel', 'related', 'similar']
    .flatMap((w) => [`[class*=${w} i]`, `[id*=${w} i]`])
    .concat('script', 'style', 'noscript', 'template', 'nav', 'header', 'footer', 'form', 'select', 'dialog').join()
  const versteckt: string[] = []
  if (koerper?.checkVisibility) {
    const lauf = document.createTreeWalker(koerper, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, (n) =>
      n.nodeType === Node.TEXT_NODE ? NodeFilter.FILTER_ACCEPT : (n as Element).matches(auslassen) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP)
    let zeichen = 0
    while (zeichen < 40_000 && lauf.nextNode()) {
      const text = lauf.currentNode.nodeValue!.trim()
      if (!text || lauf.currentNode.parentElement!.checkVisibility({ visibilityProperty: true })) continue
      versteckt.push(text)
      zeichen += text.length
    }
  }
  // Sichtbare Auswahllisten stehen mit allen Einträgen im Text. „bis 300.000 €“ aus einem Suchformular ist aber kein Angebot.
  let text = koerper?.innerText ?? ''
  for (const liste of document.querySelectorAll('select')) if (liste.options.length > 2 && liste.getClientRects().length) text = text.replace(liste.innerText, '')
  const rahmen = [...document.querySelectorAll('iframe')].find((f) => f.offsetWidth >= 300 && f.offsetHeight >= 400 && /^https?:/.test(f.src)
    && new URL(f.src).origin !== location.origin && !/google|youtube|vimeo|facebook|captcha|consent|cookie|matterport|ogulo|calendly|map/i.test(f.src))
  return {
    titel: document.title, text, auswahl: String(getSelection() ?? ''), versteckt: versteckt.join('\n'),
    adresse: location.href, rahmen: rahmen?.src, fertig: document.readyState === 'complete', pdf: document.contentType === 'application/pdf',
  }
}
