// Receives a message from the contact form, saves it, and emails it to the shop.
import { getStore } from '@netlify/blobs';
import nodemailer from 'nodemailer';

const clean = (v, max) => String(v ?? '').replace(/[<>]/g, '').trim().slice(0, max);
const line = (v, max) => clean(v, max).replace(/[\r\n]+/g, ' ');
const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json' } });
const TYPES = { commission: 'Commission a piece', wholesale: 'Wholesale order', general: 'General enquiry' };

export default async (req) => {
  if (req.method !== 'POST') return json({ ok: false, error: 'Method not allowed' }, 405);
  let b;
  try { b = await req.json(); } catch { return json({ ok: false, error: 'Bad request' }, 400); }
  if (b?.website) return json({ ok: true }); // honeypot for bots

  const m = { date: new Date().toISOString(), name: line(b?.name, 80), email: line(b?.email, 120),
    type: TYPES[b?.type] || 'General enquiry', message: clean(b?.message, 3000) };
  if (!m.name || !m.message || !/^\S+@\S+\.\S+$/.test(m.email))
    return json({ ok: false, error: 'Please fill in your name, a valid email and a message.' }, 400);

  let saved = false, sent = false;
  try {
    await getStore('enquiries').setJSON(`${m.date}-${Math.random().toString(36).slice(2, 7)}`, m);
    saved = true;
  } catch (e) { console.error('Enquiry save failed', e); }

  const user = process.env.GMAIL_USER, pass = process.env.GMAIL_APP_PASSWORD;
  if (user && pass) {
    try {
      const t = nodemailer.createTransport({ service: 'gmail', auth: { user, pass } });
      await t.sendMail({ from: `"Desi Panday Website" <${user}>`, to: process.env.OWNER_EMAIL || user, replyTo: m.email,
        subject: `New message from ${m.name} (${m.type})`,
        text: `Name: ${m.name}\nEmail: ${m.email}\nType: ${m.type}\n\n${m.message}\n\nReply to this email to answer the customer.` });
      sent = true;
    } catch (e) { console.error('Enquiry email failed', e); }
  } else console.warn('GMAIL_USER / GMAIL_APP_PASSWORD not set: enquiry email skipped');

  // Only say "received" if the shop will actually see it
  return sent ? json({ ok: true }) : json({ ok: false, saved, error: 'Your message could not be sent right now.' }, 500);
};

export const config = { path: '/api/contact' };
