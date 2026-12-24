import { test } from 'node:test'
import assert from 'node:assert/strict'
import { kasseAnlegen } from '../supabase/functions/create-checkout/zahlungsarten.ts'

const GRUND = { mode: 'payment', line_items: [{ price: 'preis_1', quantity: 1 }], customer_email: 'test@example.com' }

/** Steht für Stripe: merkt sich jede Anfrage. `ablehnen` sagt, welche Kasse Stripe nicht anlegt. */
function stripe(ablehnen = () => false) {
  const anfragen = []
  const anlegen = async (p) => {
    anfragen.push(p)
    if (ablehnen(p)) throw new Error(`Kasse ${anfragen.length} abgelehnt`)
    return { url: `kasse-${anfragen.length}` }
  }
  return { anfragen, anlegen }
}

test('Wer PayPal wählt, bekommt eine Kasse nur mit PayPal und den Hinweis, wie man umkehrt', async () => {
  const { anfragen, anlegen } = stripe()
  assert.deepEqual(await kasseAnlegen(anlegen, GRUND, 'paypal'), { url: 'kasse-1' })
  const [{ payment_method_types, custom_text, payment_method_options, ...rest }, ...weitere] = anfragen
  assert.deepEqual(payment_method_types, ['paypal'])
  assert.match(custom_text.submit.message, /anders bezahlen.*zurück/i)
  assert.deepEqual(rest, GRUND)
  assert.equal(weitere.length, 0)
})

test('Ohne diese Wahl gibt es alle Zahlungsarten aus den Stripe-Einstellungen', async () => {
  for (const wahl of ['andere', undefined, null, '', 'PAYPAL', 'card', ['paypal'], { paypal: true }]) {
    const { anfragen, anlegen } = stripe()
    await kasseAnlegen(anlegen, GRUND, wahl)
    const [{ payment_method_options, ...rest }, ...weitere] = anfragen
    assert.deepEqual(rest, GRUND, JSON.stringify(wahl))
    assert.equal(weitere.length, 0)
  }
})

test('PayPal wird um die deutsche Seite gebeten, von beiden Kassen aus', async () => {
  for (const wahl of ['paypal', 'andere']) {
    const { anfragen, anlegen } = stripe()
    await kasseAnlegen(anlegen, GRUND, wahl)
    assert.deepEqual(anfragen[0].payment_method_options, { paypal: { preferred_locale: 'de-DE' } }, wahl)
  }
})

test('Lehnt Stripe die Vorgaben zu PayPal ab, öffnet sich die Kasse ohne sie', async () => {
  for (const wahl of ['paypal', 'andere']) {
    const { anfragen, anlegen } = stripe((p) => 'payment_method_options' in p)
    const meldungen = []
    assert.deepEqual(await kasseAnlegen(anlegen, GRUND, wahl, (...m) => meldungen.push(m.join(' '))), { url: 'kasse-2' })
    assert.deepEqual(anfragen[1], GRUND)
    assert.match(meldungen.join('\n'), /PayPal.*Kasse 1 abgelehnt/)
  }
})

test('Geht auch die Kasse ohne Vorgaben nicht, kommt der Fehler an', async () => {
  const { anfragen, anlegen } = stripe(() => true)
  await assert.rejects(kasseAnlegen(anlegen, GRUND, 'andere', () => {}), /Kasse 2 abgelehnt/)
  assert.equal(anfragen.length, 2)
})
