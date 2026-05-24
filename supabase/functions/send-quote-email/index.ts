import { serve } from 'https://deno.land/x/sift@0.6.0/mod.ts'

serve({
  '/send-quote-email': async (req) => {
    if (req.method !== 'POST') return new Response('Method Not Allowed', { status: 405 })

    const { to, customer_name, reference, total, quote_url } = await req.json()

    const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><style>
  body { font-family: Arial, sans-serif; color: #111; background: #f9f9f9; }
  .container { max-width: 600px; margin: 40px auto; background: white; border-radius: 12px; padding: 32px; }
  .header { background: #4f46e5; color: white; padding: 24px; border-radius: 8px; margin-bottom: 24px; }
  .btn { background: #4f46e5; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; display: inline-block; margin-top: 16px; }
</style></head>
<body>
<div class="container">
  <div class="header"><h1 style="margin:0">RanaTeckOS — Your Quotation</h1></div>
  <p>Dear ${customer_name},</p>
  <p>Please find your quotation <strong>${reference}</strong> for <strong>GHS ${total}</strong>.</p>
  <p>This quotation is valid for 7 days.</p>
  <a href="${quote_url}" class="btn">View and Approve Quote</a>
  <p style="margin-top:24px;font-size:12px;color:#999">If you have questions, reply to this email or contact us on WhatsApp.</p>
</div>
</body>
</html>`

    const RESEND_KEY = Deno.env.get('RESEND_API_KEY')
    if (!RESEND_KEY) return new Response('Missing RESEND_API_KEY', { status: 500 })

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'RanaTeckOS <quotes@ranateckos.io>',
        to: [to],
        subject: `Your Quote ${reference} — GHS ${total}`,
        html,
      }),
    })

    if (!res.ok) {
      const err = await res.text()
      return new Response(JSON.stringify({ error: err }), { status: 500 })
    }

    return new Response(JSON.stringify({ sent: true }), { headers: { 'Content-Type': 'application/json' } })
  },
})
