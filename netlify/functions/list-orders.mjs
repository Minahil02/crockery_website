// Admin only: list saved orders / update an order's status. Needs the ADMIN_PASSWORD.
import { getStore } from '@netlify/blobs';
import nodemailer from 'nodemailer';

const rs = n => 'Rs. ' + Number(n).toLocaleString('en-PK');
const MAILS = {
  'Payment received': { subject: 'confirmed', title: 'Payment received — your order is confirmed!', body: 'Thank you! We have received your advance payment and your order is now <b>confirmed</b>. We are preparing it and will let you know when it is dispatched.' },
  'Shipped': { subject: 'shipped', title: 'Your order is on its way', body: 'Your order has been dispatched and is on its way to you. We will contact you on the phone number you gave us at delivery.' },
  'Delivered': { subject: 'delivered', title: 'Your order has been delivered', body: 'Your order has been delivered. We hope you love it! If anything is not right, just reply to this email.' },
  'Cancelled': { subject: 'cancelled', title: 'Your order has been cancelled', body: 'Your order has been cancelled. If you did not ask for this or have any questions, please reply to this email or WhatsApp us.' },
};
async function notifyCustomer(o, status) {
  const m = MAILS[status], user = process.env.GMAIL_USER, pass = process.env.GMAIL_APP_PASSWORD;
  if (!m || !user || !pass || !o.customer?.email) return false;
  const rows = o.items.map(i => `<tr><td style="padding:5px 0">${i.name} × ${i.qty}</td><td style="text-align:right">${rs(i.price * i.qty)}</td></tr>`).join('');
  const html = `<div style="font-family:Georgia,serif;max-width:560px;margin:auto;color:#17302A"><div style="background:#00513E;color:#FFF9F4;padding:22px;text-align:center"><h2 style="margin:0">Desi Panday</h2></div><div style="padding:22px;background:#FFFDF8;border:1px solid #E6DFCB"><h3 style="margin-top:0">${m.title}</h3><p>Hello ${o.customer.name},</p><p>${m.body}</p><p><b>Order ID:</b> ${o.id}</p><table style="width:100%;border-top:1px solid #E6DFCB;border-bottom:1px solid #E6DFCB;border-collapse:collapse">${rows}<tr><td style="padding:5px 0">Delivery</td><td style="text-align:right">${rs(o.deliveryFee)}</td></tr><tr><td><b>Total</b></td><td style="text-align:right"><b>${rs(o.total)}</b></td></tr></table><p>Questions? WhatsApp us at +92 326 7727448.</p></div></div>`;
  try {
    const t = nodemailer.createTransport({ service: 'gmail', auth: { user, pass } });
    await t.sendMail({ from: `"Desi Panday" <${user}>`, to: o.customer.email, replyTo: process.env.OWNER_EMAIL || user, subject: `Order ${o.id} ${m.subject} — Desi Panday`, html,
      text: `Hello ${o.customer.name},\n\n${m.title}\n\nOrder ID: ${o.id}\nTotal: ${rs(o.total)}\n\nDesi Panday — +92 326 7727448` });
    return true;
  } catch (e) { console.error('Status email failed', e); return false; }
}

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

export default async (req) => {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw || req.headers.get('x-admin-password') !== pw) return json({ ok: false, error: 'Wrong password' }, 401);
  const store = getStore('orders');

  if (req.method === 'POST') {
    const body = await req.json();
    if (body.action === 'test-email') {
      const user = process.env.GMAIL_USER, pass = process.env.GMAIL_APP_PASSWORD;
      const info = { GMAIL_USER: user || 'MISSING', GMAIL_APP_PASSWORD: pass ? `set (${pass.length} characters${/\s/.test(pass) ? ', contains spaces!' : ''})` : 'MISSING', OWNER_EMAIL: process.env.OWNER_EMAIL || '(not set, using GMAIL_USER)' };
      if (!user || !pass) return json({ ok: false, info, error: 'Gmail settings are missing in this deploy.' });
      try {
        const t = nodemailer.createTransport({ service: 'gmail', auth: { user, pass } });
        await t.sendMail({ from: `"Desi Panday" <${user}>`, to: body.to || process.env.OWNER_EMAIL || user, subject: 'Desi Panday test email', text: 'If you can read this, order emails are working.' });
        return json({ ok: true, info, sent: true });
      } catch (e) { return json({ ok: false, info, error: String(e && e.message || e) }); }
    }
    const { id, status } = body;
    const allowed = ['New', 'Payment received', 'Shipped', 'Delivered', 'Cancelled'];
    const o = await store.get(String(id), { type: 'json' });
    if (!o || !allowed.includes(status)) return json({ ok: false, error: 'Bad request' }, 400);
    const changed = o.status !== status;
    o.status = status;
    await store.setJSON(o.id, o);
    const emailed = changed ? await notifyCustomer(o, status) : false;
    return json({ ok: true, emailed });
  }

  const { blobs } = await store.list();
  const orders = (await Promise.all(blobs.map(b => store.get(b.key, { type: 'json' })))).filter(Boolean);
  orders.sort((a, b) => b.date.localeCompare(a.date));
  return json({ ok: true, orders });
};

export const config = { path: '/api/orders' };
