// Admin only: list saved orders / update an order's status. Needs the ADMIN_PASSWORD.
import { getStore } from '@netlify/blobs';

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

export default async (req) => {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw || req.headers.get('x-admin-password') !== pw) return json({ ok: false, error: 'Wrong password' }, 401);
  const store = getStore('orders');

  if (req.method === 'POST') {
    const { id, status } = await req.json();
    const allowed = ['New', 'Payment received', 'Shipped', 'Delivered', 'Cancelled'];
    const o = await store.get(String(id), { type: 'json' });
    if (!o || !allowed.includes(status)) return json({ ok: false, error: 'Bad request' }, 400);
    o.status = status;
    await store.setJSON(o.id, o);
    return json({ ok: true });
  }

  const { blobs } = await store.list();
  const orders = (await Promise.all(blobs.map(b => store.get(b.key, { type: 'json' })))).filter(Boolean);
  orders.sort((a, b) => b.date.localeCompare(a.date));
  return json({ ok: true, orders });
};

export const config = { path: '/api/orders' };
