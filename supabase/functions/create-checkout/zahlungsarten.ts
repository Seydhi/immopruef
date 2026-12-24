// Kasse bei Stripe anlegen, passend zur Zahlungsart aus dem Bestellformular.
//
// Welche Zahlungsarten die Kasse zeigt, steht in den Stripe-Einstellungen und wird hier bewusst nicht
// festgelegt. Einzige Ausnahme: Wer im Formular PayPal gewählt hat, soll nicht noch einmal wählen müssen.
// Dafür gibt es die Kasse nur mit PayPal, samt Hinweis, wie man zu den anderen Zahlungsarten zurückkommt.
//
// Lehnt Stripe diese Vorgaben ab, etwa weil PayPal dort gerade ausgeschaltet ist, öffnet sich die Kasse
// ohne sie. So geht keine Bestellung verloren.

// Bittet PayPal um seine deutsche Seite. Es bleibt eine Bitte: Ein Testbrowser, der nur die Sprache und kein
// Land meldet, bekam trotzdem Englisch (24.12.2026).
const PAYPAL_AUF_DEUTSCH = { payment_method_options: { paypal: { preferred_locale: 'de-DE' } } }

const NUR_PAYPAL = {
  payment_method_types: ['paypal'],
  custom_text: {
    submit: { message: 'Sie möchten doch anders bezahlen? Mit dem Pfeil oben links kommen Sie zurück zum Formular.' },
  },
}

export async function kasseAnlegen<Angaben extends object, Kasse>(
  anlegen: (angaben: Angaben) => Promise<Kasse>,
  angaben: Angaben,
  zahlungsart: unknown,
  melden: (...text: unknown[]) => void = console.error,
): Promise<Kasse> {
  try {
    return await anlegen({ ...angaben, ...PAYPAL_AUF_DEUTSCH, ...(zahlungsart === 'paypal' ? NUR_PAYPAL : {}) })
  } catch (err) {
    melden('Kasse mit den Vorgaben zu PayPal nicht möglich, öffne sie ohne:', err instanceof Error ? err.message : String(err))
    return await anlegen(angaben)
  }
}
