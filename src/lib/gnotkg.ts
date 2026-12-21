// Anlage 2 zu § 34 GNotKG, TABELLE B — einfache (1,0) Wertgebühr je Geschäftswert.
// Tabelle B gilt für Notar- UND Grundbuchgebühren beim Immobilienkauf (nicht Tabelle A).
// Über 1.000.000 €: je angefangene 50.000 € + 80 € (Tabelle B; Tabelle A wäre 210 €).
const GEBUEHR_TABELLE: [number, number][] = [
  [500, 15], [1000, 19], [1500, 23], [2000, 27], [3000, 33], [4000, 39], [5000, 45],
  [6000, 51], [7000, 57], [8000, 63], [9000, 69], [10000, 75],
  [13000, 83], [16000, 91], [19000, 99], [22000, 107], [25000, 115],
  [30000, 125], [35000, 135], [40000, 145], [45000, 155], [50000, 165],
  [65000, 192], [80000, 219], [95000, 246], [110000, 273], [125000, 300],
  [140000, 327], [155000, 354], [170000, 381], [185000, 408], [200000, 435],
  [230000, 485], [260000, 535], [290000, 585], [320000, 635], [350000, 685],
  [380000, 735], [410000, 785], [440000, 835], [470000, 885], [500000, 935],
  [550000, 1015], [600000, 1095], [650000, 1175], [700000, 1255], [750000, 1335],
  [800000, 1415], [850000, 1495], [900000, 1575], [950000, 1655], [1000000, 1735],
]

export function einfacheGebuehr(wert: number): number {
  if (!Number.isFinite(wert) || wert <= 0) return 0
  for (const [grenze, gebuehr] of GEBUEHR_TABELLE) {
    if (wert <= grenze) return gebuehr
  }
  const schritte = Math.ceil((wert - 1_000_000) / 50_000)
  return 1735 + schritte * 80
}

export const UST = 0.19
