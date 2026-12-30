// Receives an order from the website, saves it to the database (Netlify Blobs),
// emails the customer a confirmation and emails the shop owner a copy.
import { getStore } from '@netlify/blobs';
import nodemailer from 'nodemailer';
import vm from 'node:vm';

const SHOP = 'Desi Panday';
const clean = (v, max = 300) => String(v ?? '').replace(/[<>]/g, '').trim().slice(0, max);
const rs = n => 'Rs. ' + Number(n).toLocaleString('en-PK');
const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json' } });

const advanceFor = total => {
  const pct = Number(process.env.ADVANCE_PERCENT);
  return pct > 0 && pct < 100 ? Math.ceil(total * pct / 100 / 100) * 100 : 0;
};

function textFor(o) {
  const adv = advanceFor(o.total);
  return `Hello ${o.customer.name},\n\nThank you for your order at ${SHOP}. We have received it.\n\nOrder ID: ${o.id}\n` +
    o.items.map(i => `- ${i.name} x ${i.qty}: ${rs(i.price * i.qty)}`).join('\n') +
    `\nDelivery: ${rs(o.deliveryFee)}\nTotal: ${rs(o.total)}\n\n` +
    `Your order is not confirmed yet. It will be confirmed once we receive an advance payment${adv ? ' of ' + rs(adv) : ''}. ` +
    `We will contact you on ${o.customer.phone} with the payment details.` +
    (process.env.PAYMENT_DETAILS ? `\n\n${process.env.PAYMENT_DETAILS.replace(/\\n/g, '\n')}` : '') +
    `\n\nYou will get another email once your payment is received.\n\n${SHOP} — +92 326 7727448`;
}

// Real prices come from PRODUCT_SEED in this site's own app.js, so there is only
// one place to edit them. Returns null if app.js can't be read right now.
async function loadCatalog(reqUrl) {
  try {
    const r = await fetch(new URL('/app.js', reqUrl), { signal: AbortSignal.timeout(4000) });
    if (!r.ok) throw new Error('app.js HTTP ' + r.status);
    const src = await r.text();
    const pick = re => vm.runInNewContext('(' + src.match(re)[1] + ')', {}, { timeout: 500 });
    const products = pick(/const PRODUCT_SEED = (\[[\s\S]*?\r?\n\]);/);
    const cfg = pick(/const CONFIG = (\{[\s\S]*?\r?\n\});/);
    const map = new Map();
    for (const p of products) {
      const s = cfg.sale;
      const onSale = s && s.enabled && !p.noSale && !p.originalPrice &&
        !s.excludeCategories.includes(p.category) && !(s.excludeNameRegex && s.excludeNameRegex.test(p.name));
      map.set(p.id, { name: p.name,
        price: onSale ? Math.round(p.price * (100 - s.percent) / 100) : p.price,
        max: cfg.singlePieceCategories.includes(p.category) ? 1 : 50 });
    }
    return map.size ? map : null;
  } catch (e) { console.error('Could not load prices', e); return null; }
}

function newOrderId() {
  const d = new Date();
  const ymd = String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let r = '';
  for (let i = 0; i < 4; i++) r += chars[Math.floor(Math.random() * chars.length)];
  return `DP-${ymd}-${r}`;
}

function emailHtml(o, forOwner) {
  const rows = o.items.map(i =>
    `<tr><td style="padding:6px 0">${i.name} × ${i.qty}</td><td style="padding:6px 0;text-align:right">${rs(i.price * i.qty)}</td></tr>`).join('');
  return `<div style="font-family:Georgia,serif;max-width:560px;margin:auto;color:#17302A">
  <div style="background:#00513E;color:#FFF9F4;padding:22px;text-align:center"><h2 style="margin:0;font-weight:600">${SHOP}</h2>
  <div style="color:#F0CFA0;font-size:13px;letter-spacing:2px">COPPER &amp; BRASS · LAHORE</div></div>
  <div style="padding:22px;background:#FFFDF8;border:1px solid #E6DFCB">
  <h3 style="margin-top:0">${forOwner ? 'New order received' : 'Thank you, ' + o.customer.name + '! We have received your order.'}</h3>
  ${forOwner && !o.pricesChecked ? '<p style="background:#FBE9E7;padding:12px;border-left:3px solid #B3261E"><b>Check the prices on this order.</b> The website could not verify them automatically.</p>' : ''}
  <p><b>Order ID:</b> ${o.id}</p>
  <table style="width:100%;border-collapse:collapse;border-top:1px solid #E6DFCB;border-bottom:1px solid #E6DFCB">${rows}
  <tr><td style="padding:6px 0">Delivery (${o.customer.zone})</td><td style="text-align:right">${rs(o.deliveryFee)}</td></tr>
  <tr><td style="padding:8px 0"><b>Total</b></td><td style="text-align:right"><b>${rs(o.total)}</b></td></tr></table>
  <p><b>Delivery to:</b><br>${o.customer.name}<br>${o.customer.address}<br>${o.customer.phone}</p>
  ${o.customer.note ? `<p><b>Note:</b> ${o.customer.note}</p>` : ''}
  ${forOwner ? `<p><b>Customer email:</b> ${o.customer.email}</p>` :
   `<p style="background:#FFF9F4;padding:12px;border-left:3px solid #A8581F"><b>Your order is not confirmed yet.</b> It will be confirmed once we receive an advance payment${advanceFor(o.total) ? ' of <b>' + rs(advanceFor(o.total)) + '</b>' : ''}. We will contact you on ${o.customer.phone} with the payment details${process.env.PAYMENT_DETAILS ? ':<br><br>' + process.env.PAYMENT_DETAILS.replace(/\n/g, '<br>') : '.'}<br><br>Delivery across Pakistan is a flat Rs. 500. You will get another email as soon as your payment is received and the order is confirmed.</p>
    <p>Questions? Reply to this email or WhatsApp us at +92 326 7727448.</p>`}
  </div></div>`;
}

export default async (req) => {
  if (req.method !== 'POST') return json({ ok: false, error: 'Method not allowed' }, 405);

  let b;
  try { b = await req.json(); } catch { return json({ ok: false, error: 'Bad request' }, 400); }
  if (b.website) return json({ ok: true, orderId: 'DP-OK' }); // honeypot for bots

  const c = b.customer || {};
  const customer = {
    name: clean(c.name, 80), phone: clean(c.phone, 30).replace(/[^\d+()\-\s]/g, ''), email: clean(c.email, 120),
    address: clean(c.address, 400), note: clean(c.note, 500), zone: clean(c.zone, 80) || 'Pakistan',
  };
  if (!customer.name || !customer.phone || !customer.address || !/^\S+@\S+\.\S+$/.test(customer.email))
    return json({ ok: false, error: 'Please fill in name, phone, a valid email and address.' }, 400);

  const rawItems = Array.isArray(b.items) ? b.items.slice(0, 40) : [];
  const items = rawItems.map(i => ({
    id: Number(i.id) || 0, name: clean(i.name, 120),
    price: Math.round(Number(i.price)), qty: Math.round(Number(i.qty)),
  })).filter(i => i.name && i.price > 0 && i.price < 1000000 && i.qty > 0 && i.qty <= 50);
  if (!items.length) return json({ ok: false, error: 'Your cart is empty.' }, 400);

  // Never trust prices sent by the browser
  const catalog = await loadCatalog(req.url);
  if (catalog) {
    for (const i of items) {
      const p = catalog.get(i.id);
      if (!p) return json({ ok: false, error: `${i.name} is no longer available. Please refresh the page and try again.` }, 409);
      if (p.price !== i.price) return json({ ok: false, error: 'Some prices have changed. Please refresh the page and try again.' }, 409);
      if (i.qty > p.max) return json({ ok: false, error: `Only ${p.max} of ${p.name} can be ordered.` }, 409);
      i.name = p.name;
    }
  }

  const deliveryFee = 500; // flat delivery, set by the server
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const order = {
    id: newOrderId(), date: new Date().toISOString(), status: 'New',
    items, subtotal, deliveryFee, total: subtotal + deliveryFee, customer, pricesChecked: !!catalog,
  };

  // 1. Save to the database
  try {
    await getStore('orders').setJSON(order.id, order);
  } catch (e) {
    console.error('DB save failed', e);
    return json({ ok: false, error: 'Could not save your order. Please try again.' }, 500);
  }

  // 2. Emails (a failure here must not lose the order)
  let emailSent = false;
  const user = process.env.GMAIL_USER, pass = process.env.GMAIL_APP_PASSWORD;
  if (user && pass) {
    try {
      const t = nodemailer.createTransport({ service: 'gmail', auth: { user, pass } });
      const owner = process.env.OWNER_EMAIL || user;
      await t.sendMail({ from: `"${SHOP}" <${user}>`, to: customer.email, replyTo: owner,
        subject: `Order ${order.id} received — advance payment needed — ${SHOP}`, html: emailHtml(order, false),
        text: textFor(order) });
      emailSent = true;
      await t.sendMail({ from: `"${SHOP} Orders" <${user}>`, to: owner, replyTo: customer.email,
        subject: `🏺 NEW ORDER ${order.id} — ${rs(order.total)}`, html: emailHtml(order, true) });
    } catch (e) { console.error('Email failed', e); }
  } else console.warn('GMAIL_USER / GMAIL_APP_PASSWORD not set — emails skipped');

  return json({ ok: true, orderId: order.id, total: order.total, deliveryFee, emailSent,
    advance: advanceFor(order.total), paymentDetails: (process.env.PAYMENT_DETAILS || '').replace(/\\n/g, '\n') });
};

export const config = { path: '/api/place-order' };
