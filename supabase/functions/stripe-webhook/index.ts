// Supabase Edge Function: stripe-webhook
// Handles Stripe webhook events, marks orders as paid

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { euroGenau } from '../_shared/preise.ts'
import { renderInvoicePdf, splitGross, toBase64, PACKAGE_NAMES } from './invoice.ts'

// ═══════════════════════════════════════════════════════════════
// Manual webhook signature verification (no SDK dependency)
// ═══════════════════════════════════════════════════════════════

// Constant-time string comparison to avoid timing side-channels.
// Both inputs are fixed-length hex strings (SHA-256 -> 64 chars).
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let mismatch = 0
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i)
  }
  return mismatch === 0
}

// Minimal HTML escaping for values interpolated into the confirmation email.
function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

async function verifyWebhookSignature(
  payload: string,
  sigHeader: string,
  secret: string,
  tolerance = 300 // 5 minutes
): Promise<boolean> {
  // Parse the Stripe-Signature header. During signing-secret rotation Stripe
  // sends MULTIPLE v1 signatures (comma-separated) — collect them all and
  // accept if any matches. Split on the FIRST '=' so values are never mangled.
  let timestamp = ''
  const v1Signatures: string[] = []
  for (const part of sigHeader.split(',')) {
    const eq = part.indexOf('=')
    if (eq === -1) continue
    const key = part.slice(0, eq).trim()
    const value = part.slice(eq + 1).trim()
    if (key === 't') timestamp = value
    else if (key === 'v1') v1Signatures.push(value)
  }

  if (!timestamp || v1Signatures.length === 0) return false

  // Check timestamp tolerance (replay protection)
  const now = Math.floor(Date.now() / 1000)
  const ts = parseInt(timestamp, 10)
  if (!Number.isFinite(ts) || Math.abs(now - ts) > tolerance) return false

  // Compute expected signature
  const signedPayload = `${timestamp}.${payload}`
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(signedPayload))
  const expectedSig = Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')

  // Constant-time compare against every provided v1 signature
  return v1Signatures.some((s) => timingSafeEqual(expectedSig, s))
}

// ═══════════════════════════════════════════════════════════════
// Main Handler
// ═══════════════════════════════════════════════════════════════

serve(async (req) => {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 })
  }

  const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET')!

  try {
    const body = await req.text()
    const sigHeader = req.headers.get('stripe-signature')

    if (!sigHeader) {
      console.error('Missing stripe-signature header')
      return new Response('Missing signature', { status: 400 })
    }

    // Verify signature manually (avoids Stripe SDK version issues)
    const isValid = await verifyWebhookSignature(body, sigHeader, webhookSecret)
    if (!isValid) {
      console.error('Invalid webhook signature')
      return new Response('Invalid signature', { status: 400 })
    }

    const event = JSON.parse(body)
    console.log(`Webhook received: ${event.type} (${event.id})`)

    // Fulfill on instant completion AND on delayed/async payment success.
    // checkout.session.completed fires immediately (payment_status may be 'unpaid'
    // for async methods like SEPA/Klarna); checkout.session.async_payment_succeeded
    // fires later when the async payment clears. Handling both prevents
    // paid-but-never-fulfilled orders. (Ensure both event types are enabled on the
    // webhook endpoint in the Stripe Dashboard.)
    if (
      event.type === 'checkout.session.completed' ||
      event.type === 'checkout.session.async_payment_succeeded'
    ) {
      const session = event.data.object

      // Only fulfill once payment is actually confirmed.
      if (session.payment_status !== 'paid') {
        console.log(`Skipping: payment_status=${session.payment_status} (not yet confirmed)`)
        return new Response('OK', { status: 200 })
      }

      // Email format validation — defense in depth. Eine fehlende/ungewöhnliche Adresse darf
      // die Freischaltung NICHT blockieren (der Kunde hat bezahlt): dann entfällt nur die Mail.
      const rawEmail = (session.customer_details?.email || '').trim()
      const EMAIL_RE = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
      const emailOk = !!rawEmail && EMAIL_RE.test(rawEmail) && rawEmail.length <= 254
      const email = emailOk ? rawEmail : ''
      if (!emailOk) console.error('Webhook: E-Mail fehlt oder ungültig — Bestellung wird freigeschaltet, Bestätigungsmail entfällt')

      const supabase = createClient(
        Deno.env.get('SUPABASE_URL')!,
        Deno.env.get('SB_SERVICE_ROLE_KEY')!
      )

      // Der Query-Builder von supabase-js ist nur "thenable" (kein .catch) — Fehler deshalb
      // über das error-Feld bzw. try/catch abfangen; ein Duplikat (23505) ist hier normal.
      const markProcessed = async () => {
        try {
          const { error } = await supabase.from('processed_events').insert({ event_id: event.id })
          if (error && error.code !== '23505') console.warn('processed_events:', error.message)
        } catch (e) {
          console.warn('processed_events:', e)
        }
      }

      // Idempotency check — only skip on true duplicates (same event fully processed)
      // Partial-failure recovery: if we haven't marked order paid yet, allow retry
      const sessionId = session.id

      const { data: existingOrder } = await supabase
        .from('orders')
        .select('id, package, status')
        .eq('stripe_session_id', sessionId)
        .single()

      if (existingOrder?.status === 'paid' || existingOrder?.status === 'processing' || existingOrder?.status === 'completed') {
        // Already processed this session — record event for deduplication then skip
        await markProcessed()
        console.log(`Order already ${existingOrder.status}, skipping:`, sessionId)
        return new Response('OK', { status: 200 })
      }

      const orderData = existingOrder

      console.log(`Marking order paid: session=${sessionId}, email=${email}`)

      const { data: updated, error: updateErr } = await supabase
        .from('orders')
        .update(emailOk ? { status: 'paid', email } : { status: 'paid' })
        .eq('stripe_session_id', sessionId)
        .eq('status', 'pending')
        .select('id')

      if (updateErr) {
        console.error('Failed to update order:', updateErr)
        return new Response('DB error', { status: 500 })  // force Stripe retry
      }
      if (!updated || updated.length === 0) {
        console.warn('Update matched 0 rows — race or wrong status:', sessionId)
        return new Response('OK', { status: 200 })
      }
      console.log(`Order updated:`, updated)

      // Mark event processed AFTER successful order update
      await markProcessed()

      // ═══════════════════════════════════════════════════════
      // Send instant confirmation email
      // ═══════════════════════════════════════════════════════
      if (email && Deno.env.get('RESEND_API_KEY')) {
        try {
          const pkg = orderData?.package || 'single'
          const isPremium = pkg === 'premium'
          const appUrl = Deno.env.get('APP_URL') || 'https://immopruef.de'
          const emailFrom = Deno.env.get('EMAIL_FROM') || 'ImmoPrüf <info@immopruef.de>'

          const packageNames: Record<string, string> = {
            single: '1 Immobilie · Quick-Check',
            double: '2 Immobilien · Quick-Check Duo', // bis 25.12.2026 im Angebot
            triple: '3 Immobilien · Quick-Check Triple',
            premium: '1 Immobilie · Kaufentscheidungs-Report',
          }
          // Was bezahlt wurde, nicht was das Paket heute kostet: Eine Kasse bleibt nach einer Preisänderung noch offen.
          const betrag = typeof session.amount_total === 'number' ? euroGenau(session.amount_total) : '—'

          // Get analyses URLs for this order
          const { data: orderAnalyses } = await supabase
            .from('analyses')
            .select('url')
            .eq('order_id', orderData?.id)

          const urlList = (orderAnalyses || [])
            .map((a: { url: string }, i: number) => {
              const cleanUrl = a.url.split('#')[0].split('?')[0]
              const isUpload = !cleanUrl.startsWith('http')
              const safeUrl = escapeHtml(cleanUrl)
              const exposeNr = a.url.match(/expose\/(\d+)/)?.[1] || ''
              return `
                <tr>
                  <td style="padding:10px 16px;border-bottom:1px solid #f0f0f0;">
                    <div style="font-size:13px;color:#444;">
                      <span style="color:#1a6b3c;font-weight:600;">${i + 1}.</span>
                      ${isUpload ? 'Hochgeladenes Exposé (PDF/Fotos)' : exposeNr ? `Exposé ${exposeNr}` : safeUrl}
                    </div>
                    ${isUpload ? '' : `
                    <div style="font-size:11px;color:#999;margin-top:2px;">
                      <a href="${safeUrl}" style="color:#999;text-decoration:none;">${safeUrl}</a>
                    </div>`}
                  </td>
                </tr>`
            }).join('')

          const estimatedMinutes = isPremium ? '3–5' : (orderAnalyses?.length || 1) > 1 ? '3–6' : '1–3'

          // ═══ Rechnung erzeugen, archivieren, an die Bestätigung hängen ═══
          // Scheitert das, geht die Bestätigung trotzdem raus: Die Bestellung darf
          // nie an der Rechnung hängen. Die Rechnung lässt sich aus der Tabelle nachziehen.
          let invoiceAttachment: { filename: string; content: string } | null = null
          if (Deno.env.get('INVOICE_ENABLED') === 'true' && updated[0]?.id && typeof session.amount_total === 'number') {
            try {
              const vatRate = Number(Deno.env.get('INVOICE_VAT_RATE') ?? '19')
              const { net, vat } = splitGross(session.amount_total, vatRate)
              const cd = session.customer_details || {}
              const addr = cd.address || {}
              const addressLines = [addr.line1, addr.line2, [addr.postal_code, addr.city].filter(Boolean).join(' '), addr.country && addr.country !== 'DE' ? addr.country : null]
                .filter(Boolean) as string[]
              const description = PACKAGE_NAMES[pkg] || PACKAGE_NAMES.single

              const { data: existing } = await supabase.from('invoices').select('*').eq('order_id', updated[0].id).maybeSingle()
              const row = existing ?? (await supabase.from('invoices').insert({
                order_id: updated[0].id,
                customer_name: cd.name || null,
                customer_email: email,
                customer_address: addressLines.join(', ') || null,
                description,
                gross_cents: session.amount_total,
                net_cents: net,
                vat_cents: vat,
                vat_rate: vatRate,
                currency: session.currency || 'eur',
              }).select('*').single()).data
              if (!row) throw new Error('Rechnungszeile konnte nicht angelegt werden')

              let letterhead: Uint8Array | null = null
              const letterheadUrl = Deno.env.get('INVOICE_LETTERHEAD_URL')
              if (letterheadUrl) {
                try {
                  const res = await fetch(letterheadUrl, { signal: AbortSignal.timeout(5000) })
                  if (res.ok) letterhead = new Uint8Array(await res.arrayBuffer())
                } catch (e) { console.warn('Briefpapier nicht geladen:', e) }
              }

              const pdf = await renderInvoicePdf({
                number: row.invoice_number,
                issuedAt: new Date(row.issued_at),
                customerName: row.customer_name,
                customerEmail: row.customer_email,
                customerAddress: addressLines,
                description: row.description,
                grossCents: row.gross_cents,
                netCents: row.net_cents,
                vatCents: row.vat_cents,
                vatRate: Number(row.vat_rate),
                orderRef: String(updated[0].id).slice(0, 8).toUpperCase(),
              }, letterhead)

              const path = `${new Date(row.issued_at).getUTCFullYear()}/${row.invoice_number}.pdf`
              const { error: upErr } = await supabase.storage.from('rechnungen').upload(path, pdf, { contentType: 'application/pdf', upsert: true })
              if (upErr) console.error('Rechnung nicht archiviert:', upErr)
              else await supabase.from('invoices').update({ storage_path: path }).eq('id', row.id)

              invoiceAttachment = { filename: `Rechnung-${row.invoice_number}.pdf`, content: toBase64(pdf) }
              console.log(`Rechnung ${row.invoice_number} erstellt`)
            } catch (e) {
              console.error('Rechnung fehlgeschlagen:', e)
            }
          }

          console.log(`Sending confirmation email to ${email}`)

          await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${Deno.env.get('RESEND_API_KEY')}`,
            },
            body: JSON.stringify({
              from: emailFrom,
              to: email,
              subject: 'Bestellung bestätigt — Ihre Analyse wird erstellt',
              ...(invoiceAttachment ? { attachments: [invoiceAttachment] } : {}),
              html: `
<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f7f5f0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <div style="max-width:560px;margin:0 auto;padding:32px 16px;">

    <!-- Header -->
    <div style="background:#1a3c2a;border-radius:12px 12px 0 0;padding:28px 24px;text-align:center;">
      <h1 style="margin:0;color:#f7f5f0;font-size:22px;font-weight:600;letter-spacing:0.5px;">
        Immo<span style="color:#c9a84c;">Prüf</span>
      </h1>
    </div>

    <!-- Body -->
    <div style="background:#ffffff;padding:28px 24px;border-left:1px solid #e8e4dc;border-right:1px solid #e8e4dc;">

      <!-- Success Banner -->
      <div style="background:#e8f5e9;border:1px solid #a5d6a7;border-radius:8px;padding:16px;margin-bottom:24px;text-align:center;">
        <div style="font-size:28px;margin-bottom:6px;">✓</div>
        <div style="font-size:16px;font-weight:600;color:#2e7d32;">Zahlung erfolgreich!</div>
        <div style="font-size:13px;color:#4a8c5c;margin-top:4px;">Ihre Bestellung wurde bestätigt.${invoiceAttachment ? ' Ihre Rechnung finden Sie im Anhang.' : ''}</div>
      </div>

      <!-- Order Details -->
      <div style="background:#f9f8f5;border-radius:8px;padding:16px;margin-bottom:20px;">
        <div style="font-size:11px;color:#999;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:10px;">Bestelldetails</div>
        <table width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td style="font-size:14px;color:#333;padding:4px 0;">Paket</td>
            <td style="font-size:14px;color:#333;padding:4px 0;text-align:right;font-weight:600;">${packageNames[pkg] || pkg}</td>
          </tr>
          <tr>
            <td style="font-size:14px;color:#333;padding:4px 0;">Betrag</td>
            <td style="font-size:14px;color:#1a6b3c;padding:4px 0;text-align:right;font-weight:600;">${betrag}</td>
          </tr>
        </table>
      </div>

      <!-- URLs being analyzed -->
      <div style="margin-bottom:20px;">
        <div style="font-size:11px;color:#999;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:8px;">Wird analysiert</div>
        <table width="100%" cellpadding="0" cellspacing="0" style="background:#f9f8f5;border-radius:8px;overflow:hidden;">
          ${urlList}
        </table>
      </div>

      <!-- Timer Info -->
      <div style="background:#fff8e1;border:1px solid #ffe082;border-radius:8px;padding:16px;margin-bottom:20px;">
        <table cellpadding="0" cellspacing="0"><tr>
          <td style="vertical-align:top;padding-right:12px;">
            <div style="font-size:24px;">⏱</div>
          </td>
          <td>
            <div style="font-size:14px;font-weight:600;color:#f57f17;margin-bottom:4px;">Analyse läuft — ca. ${estimatedMinutes} Minuten</div>
            <div style="font-size:13px;color:#666;line-height:1.5;">
              Unsere KI analysiert jetzt Ihr${isPremium ? ' Objekt im Detail' : (orderAnalyses?.length || 1) > 1 ? 'e Immobilien' : 'e Immobilie'}.
              Sie erhalten eine <strong>zweite E-Mail</strong> sobald die Analyse fertig ist — mit direktem Link zum Ergebnis.
            </div>
          </td>
        </tr></table>
      </div>

      <!-- Reassurance -->
      <div style="text-align:center;padding:8px 0;">
        <div style="font-size:13px;color:#888;line-height:1.5;">
          Sie können diese Seite bedenkenlos schließen.<br/>
          Ihr Ergebnis geht nicht verloren.
        </div>
      </div>

    </div>

    <!-- Footer -->
    <div style="background:#f9f8f5;border-radius:0 0 12px 12px;padding:20px 24px;border:1px solid #e8e4dc;border-top:none;">
      <p style="margin:0 0 8px;font-size:11px;color:#999;line-height:1.4;">
        Bei Fragen antworten Sie einfach auf diese E-Mail oder kontaktieren Sie uns unter
        <a href="mailto:info@immopruef.de" style="color:#1a6b3c;text-decoration:none;">info@immopruef.de</a>
      </p>
      <p style="margin:0 0 8px;font-size:11px;color:#999;line-height:1.4;">
        Hinweis: Ihre Analyse wird von einem KI-System automatisiert erstellt. Beträge werden
        deterministisch berechnet, Schätzwerte sind gekennzeichnet.
        <a href="${appUrl}/ki-transparenz" style="color:#1a6b3c;text-decoration:none;">Wie wir KI einsetzen</a>
      </p>
      <p style="margin:0;font-size:11px;color:#bbb;">
        <a href="${appUrl}" style="color:#1a6b3c;text-decoration:none;">immopruef.de</a> · Professionelle Immobilienanalyse
      </p>
    </div>

  </div>
</body></html>
              `,
            }),
          })

          console.log('Confirmation email sent successfully')
        } catch (emailErr) {
          console.error('Failed to send confirmation email:', emailErr)
          // Don't fail the webhook because of email issues
        }
      }
    }

    // Async payment failed (e.g. SEPA/Klarna) — log for visibility.
    // The order stays 'pending' and is treated like an abandoned checkout.
    if (event.type === 'checkout.session.async_payment_failed') {
      const session = event.data.object
      console.warn(`Async payment failed for session ${session.id}`)
    }

    return new Response('OK', { status: 200 })
  } catch (err) {
    console.error('Webhook error:', err)
    return new Response('Webhook Error', { status: 400 })
  }
})
