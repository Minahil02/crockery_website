/* ═══════════════════════════════════════════════
   Desi PanDay — app.js  (Complete Final Version)
   Direct Website Checkout + EmailJS Order Emails
   (customer confirmation + shop owner notification)
   ═══════════════════════════════════════════════ */

'use strict';

// ╔══════════════════════════════════════════════╗
// ║         ⚙️  YOUR CONFIGURATION               ║
// ║   Fill these in — everything else is done    ║
// ╚══════════════════════════════════════════════╝
const CONFIG = {

  // ── FORMSPREE (optional extra: you get order email) ──
  // 1. Go to https://formspree.io → Sign Up free
  // 2. New Form → name it "Desi Panday Orders"
  // 3. Paste the endpoint below (looks like /f/xxxxxxxx)
  // Leave as-is (with YOUR_FORM_ID) to skip this — it's optional
  // since the EmailJS owner notification below already emails you.
  formspreeEndpoint: 'https://formspree.io/f/YOUR_FORM_ID',  // ← paste here

  // ── EMAILJS (customer gets confirmation email) ─
  // 1. Go to https://emailjs.com → Sign Up free
  // 2. Email Services → Add Service → Gmail
  //    → When Google asks for permission, tick ALL boxes
  // 3. Email Templates → Create Template
  //    Subject: "Your Desi Panday Order is Confirmed!"
  //    Body: use the variables below:
  //    Dear {{customer_name}},
  //    Your order {{order_id}} is confirmed!
  //    Items: {{order_items}}
  //    Total: {{order_total}}
  //    We will contact you on {{customer_phone}} for delivery.
  //    Thank you! — Desi Panday ({{shop_phone}})
  // 4. Set "To Email" field to: {{to_email}}
  // 5. Account page → copy Public Key
  //
  // ── EMAILJS (YOU get notified of every new order) ─
  // Create a SECOND template on the same EmailJS service, e.g.:
  //    Subject: "🏺 New Order {{order_id}} — Desi Panday"
  //    Body:
  //    New order received!
  //    Order ID: {{order_id}}
  //    Customer: {{customer_name}} ({{customer_phone}})
  //    Address: {{delivery_address}}
  //    Items: {{order_items}}
  //    Delivery: {{delivery_zone}} — {{delivery_fee}}
  //    Total: {{order_total}}
  // Set "To Email" on THIS template to your own shop email
  // (fixed value, not a variable — so it always comes to you).
  // Paste that template's ID into ownerTemplateId below.
  emailjs: {
    serviceId:      'service_0qomaoh',
    templateId:     'template_v7xx188',
    ownerTemplateId:'template_5pcpkkl',
    publicKey:      'uR8ppRJai5yn5p_oX',
  },

  // ── SHOP INFO ─────────────────────────────────
  shopName:  'Desi Panday',
  shopPhone: '+92 324 8825813',
  shopEmail: 'desipanday83@gmail.com',

  // ── YOUR WHATSAPP NUMBER ──────────────────────
  // Customer's order opens a pre-filled WhatsApp
  // message to you. No API needed — just your number.
  // Format: country code + number, no + or spaces
  whatsappNumber: '923267727448',   // ← your number

  // ── DELIVERY / SHIPPING ───────────────────────
  // Fee = zone base fee + (extra Rs. per kg for weight
  // above the zone's free allowance).
  // Edit these numbers any time — nothing else needs to change.
  delivery: {
    zones: {
      lahore: {
        label: 'Lahore',
        baseFee: 500,       // flat delivery fee
        freeKg: 1,          // kg included in baseFee
        perKgFee: 0          // flat fee — no extra charge for weight
      },
      other: {
        label: 'Rest of Pakistan',
        baseFee: 500,       // flat delivery fee
        freeKg: 1,          // kg included in baseFee
        perKgFee: 0          // flat fee — no extra charge for weight
      }
    },
    defaultZone: 'lahore'
  },

  // ── SITE-WIDE SALE ────────────────────────────
  // Turn the sale off any time with  enabled: false
  sale: {
    enabled: false,
    percent: 10,
    excludeCategories: ['mugs'],            // no sale on these categories (Glasses)
    excludeNameRegex: /\b(mugs?|glass(es)?)\b/i,  // ...or any product with these words in its name
    label: '10% OFF'
  },

  // ── ONE-OF-A-KIND ITEMS ───────────────────────
  // Only one piece exists, so customers can't add more than 1.
  singlePieceCategories: ['antique']
};

// ═══════════════════════════════════════════════
// PRODUCT DATA
// ═══════════════════════════════════════════════
const PRODUCT_SEED = [
  {
    id: 10, category: 'bottles', badge: 'Top Seller',
    image: 'images/copper-water-bottle.jpg',
    name: 'Pure Copper Water Bottle — 600ml',
    shortDesc: 'Hand-hammered 100% pure copper bottle + free green pouch',
    fullDesc: 'Our signature pure copper water bottle, hand-hammered by Lahore artisans into a dimpled surface that catches the light. Rooted in Ayurvedic tradition, copper vessels are believed to aid digestion, boost immunity, and naturally purify water. Eco-friendly, reusable, and built to last a lifetime — a healthier, more elegant alternative to plastic. Comes with a complimentary green pouch for safe storage and travel. Also available in a 1 Litre size.',
    price: 7000, material: '99.9% Pure Copper', origin: 'Lahore Workshop',
    technique: 'Hand Hammering', era: 'Ayurvedic-Inspired', dimensions: '600ml capacity', weight: 0.3
  },
  {
    id: 11, category: 'bottles', badge: 'Top Seller',
    image: 'images/copper-water-bottle.jpg',
    name: 'Pure Copper Water Bottle — 1 Litre',
    shortDesc: 'Hand-hammered 100% pure copper bottle + free green pouch',
    fullDesc: 'Our signature pure copper water bottle in a larger 1 Litre size, hand-hammered by Lahore artisans into a dimpled surface that catches the light. Rooted in Ayurvedic tradition, copper vessels are believed to aid digestion, boost immunity, and naturally purify water. Eco-friendly, reusable, and built to last a lifetime — a healthier, more elegant alternative to plastic. Comes with a complimentary green pouch for safe storage and travel. Also available in a 600ml size.',
    price: 8000, material: '99.9% Pure Copper', origin: 'Lahore Workshop',
    technique: 'Hand Hammering', era: 'Ayurvedic-Inspired', dimensions: '1 Litre capacity', weight: 0.4
  },
  {
    id: 1, category: 'mugs', badge: 'Bestseller',
    image: 'images/1.jpg',
    name: 'Hammered Copper Glass — Collared Design',
    shortDesc: 'Hand-hammered pure copper glass with a collared rim',
    fullDesc: 'This hand-hammered copper glass carries the ancient tradition of the subcontinent, finished with an elegant collared rim for a comfortable grip and a refined silhouette. Each dimple is struck individually by a craftsman\'s hammer, creating a surface that catches the light like a constellation. Perfect for serving water, or as a decorative piece.',
    price: 3800, material: 'Pure Copper', origin: 'Lahore Workshop',
    technique: 'Hand Hammering', era: 'Mughal-Inspired', dimensions: '10cm tall, 250ml', weight: 0.15
  },
  {
    id: 20, category: 'bottles', badge: 'Premium',
    image: 'images/copper-diamond-bottle (1).jpeg',
    name: 'Copper Diamond Shape Premium Bottle — 600ml',
    shortDesc: 'Diamond-faceted premium pure copper bottle',
    fullDesc: 'A premium pure copper water bottle hand-finished with a striking diamond-faceted body. The angular, multi-faceted surface catches the light beautifully while keeping the same Ayurvedic benefits as our classic bottles — aiding digestion, boosting immunity, and naturally purifying water. A statement piece for anyone who wants their copper bottle to look as refined as it feels. Buy two for Rs. 18,000 — message us on WhatsApp to claim the pair price.',
    price: 10000, material: '99.9% Pure Copper', origin: 'Imported',
    technique: 'Diamond Faceting', era: 'Contemporary Premium', dimensions: '600ml capacity', weight: 0.35
  },
  {
    id: 21, category: 'mugs', badge: 'Handmade',
    image: 'images/kashmiri.jpeg',
    name: 'Copper Kashmiri Glass — Handmade Engraved',
    shortDesc: 'Hand-engraved Kashmiri-style pure copper glass',
    fullDesc: 'A pure copper glass hand-engraved in the intricate floral style of Kashmiri metalwork. Each piece is individually etched by hand, so no two glasses are ever quite identical. Lightweight yet sturdy, it brings a touch of heritage craftsmanship to everyday water.',
    price: 2999, material: 'Pure Copper', origin: 'Lahore Workshop, Kashmiri-Inspired Design',
    technique: 'Hand Engraving', era: 'Kashmiri-Inspired', dimensions: '400ml capacity', weight: 0.14
  },
  {
    id: 30, category: 'antique', badge: 'Antique Set',
    image: 'images/antique-tea-set-6cup.jpg.jpeg',
    name: 'Royal Handwork Brass Tea / Kehwa / Coffee Set',
    images: ['images/antique-tea-set-6cup1', 'images/antique-tea-set-6cup2', 'images/antique-tea-set-6cup3'],
    shortDesc: 'Tray, 6 cups, kettle & 2 sugar pots in hand-engraved brass',
    fullDesc: 'A complete royal tea, kehwa and coffee service in hand-engraved brass: one ornate octagonal tray, six cups, one kettle and two lidded sugar pots. Every piece carries traditional handwork, making it a showpiece for the table and a gift that lasts generations.',
    price: 50000, material: 'Brass', origin: 'Lahore Workshop',
    technique: 'Hand Engraving', era: 'Antique Heritage', dimensions: '1 tray, 6 cups, 1 kettle, 2 sugar pots', weight: 4.5
  },
  {
    id: 31, category: 'new', badge: 'New',
    image: 'images/copper-cezve.jpg.jpeg',
    name: 'Hammered Copper Cezve (Ibrik / Jazve)',
    images: ['images/copper-cezve (1)', 'images/copper-cezve (2)', 'images/copper-cezve (3)', 'images/copper-cezve (4)'],
    shortDesc: 'Traditional hammered copper pot for Turkish, Greek & Arabic coffee',
    fullDesc: 'A traditional hammered copper cezve, also known as an ibrik or jazve, used to brew Turkish, Greek and Arabic coffee. Hand-hammered body, wooden handle and a food-safe kalai (tin) lining inside.',
    price: 5500, material: 'Pure Copper, kalai-lined', origin: 'Lahore Workshop',
    technique: 'Hand Hammering', era: 'Traditional', dimensions: 'Single pot with wooden handle', weight: 0.4
  },
  {
    id: 33, category: 'antique', badge: 'Heavy Duty',
    image: 'images/brass-traditional-serving-bowl.jpg.jpeg',
    name: 'Brass Traditional Serving Bowl — Heavy Duty',
    images: ['images/brass-traditional-serving-bowl1', 'images/brass-traditional-serving-bowl2', 'images/brass-traditional-serving-bowl3'],
    shortDesc: 'Heavy-duty traditional brass serving bowl',
    fullDesc: 'A heavy-duty traditional brass serving bowl with a deep, rounded form and a polished finish. Built for generations of daily use. Price is per piece.',
    price: 4000, material: 'Brass', origin: 'Lahore Workshop',
    technique: 'Hand Finishing', era: 'Traditional', dimensions: 'Per piece', weight: 1.0
  },
  {
    id: 36, category: 'antique', badge: 'Royal Set',
    image: 'images/antique-tea-set-4cup.jpg.jpeg',
    name: 'Royal Brass Tea Set for Four Persons',
    images: ['images/antique-tea-set-4cup1', 'images/antique-tea-set-4cup2', 'images/antique-tea-set-4cup3', 'images/antique-tea-set-4cup4'],
    shortDesc: 'Two dallahs, four cups and one tray',
    fullDesc: 'A royal brass tea set for four persons: two dallahs, four cups and one engraved tray.',
    price: 45000, material: 'Brass', origin: 'Lahore Workshop',
    technique: 'Hand Engraving', era: 'Antique Heritage', dimensions: '2 dallah, 4 cups, 1 tray', weight: 4.0
  },
  {
    id: 38, category: 'bowls', badge: 'Antique',
    image: 'images/brass-spoon-bowl.jpg.jpeg',
    name: 'Brass Soup Bowl with Spoon',
    images: ['images/brass-spoon-bowl1', 'images/brass-spoon-bowl2', 'images/brass-spoon-bowl3'],
    shortDesc: 'Brass soup bowl with an engraved soup spoon',
    fullDesc: 'A brass soup bowl with one hand-engraved soup spoon.',
    price: 7000, material: 'Brass', origin: 'Lahore Workshop',
    technique: 'Hand Finishing', era: 'Traditional', dimensions: '1 bowl + 1 spoon', weight: 0.6
  },
  {
    id: 39, category: 'cookware', badge: 'Heavy Duty',
    image: 'images/2kg_patlili.jpeg',
    name: 'Copper Patili with Inside Kalai — 2kg',
    images: ['images/2kg_patlili (1)', 'images/2kg_patlili (2)'],
    shortDesc: 'Pure copper patili, tin-lined, 2kg meat capacity',
    fullDesc: 'A traditional pure copper patili with food-safe kalai (tin) lining on the inside. Holds up to 2kg of meat, ideal for slow-cooked karahi, qorma and family-size curries. Hand-finished by our Lahore artisans.',
    price: 25000, material: 'Pure Copper, kalai-lined', origin: 'Lahore Workshop',
    technique: 'Hand Hammering', era: 'Traditional', dimensions: '2kg meat capacity', weight: 2.0
  },
  {
    id: 42, category: 'antique', badge: 'Brass',
    image: 'images/brass2.jpeg',
    name: 'Hammered Brass Ashtray on Three Legs',
    images: [],
    shortDesc: 'Hammered brass bowl on three slim legs',
    fullDesc: 'A solid brass ashtray with a hammered bowl, standing on three slim legs. Heavy, stable and built to last.',
    price: 2000, material: 'Brass', origin: 'Lahore Workshop',
    technique: 'Hand Finishing', era: 'Traditional', dimensions: 'Single piece', weight: 0.5
  },
  {
    id: 43, category: 'antique', badge: 'Brass',
    image: 'images/brass3.jpeg',
    name: 'Engraved Brass Ashtray',
    images: [],
    shortDesc: 'Polished brass with an engraved rim',
    fullDesc: 'A solid brass ashtray with a polished bowl and a finely engraved rim. Heavy, stable and built to last.',
    price: 2000, material: 'Brass', origin: 'Lahore Workshop',
    technique: 'Hand Finishing', era: 'Traditional', dimensions: 'Single piece', weight: 0.5
  },  {
    id: 44, category: 'cookware', badge: 'Pure Copper',
    image: 'images/pure_copper_plates (1).jpeg',
    name: 'Pure Copper Plate',
    images: ['images/pure_copper_plates (1)', 'images/pure_copper_plates (2)', 'images/pure_copper_plates (3)'],
    shortDesc: 'Hand-finished pure copper serving plate, sold per plate',
    fullDesc: 'A pure copper plate with a warm, lustrous finish, made by hand in our Lahore workshop. Ideal for serving and for the table. Price is for one plate.',
    price: 5199, material: 'Pure Copper', origin: 'Lahore Workshop',
    technique: 'Hand Finishing', era: 'Traditional', dimensions: 'Single plate', weight: 0.6
  },  {
    id: 45, category: 'antique', badge: 'Antique',
    image: 'images/pure_brass_dryfruit_tray (1).jpeg',
    name: 'Pure Brass Dry Fruit Tray',
    images: ['images/pure_brass_dryfruit_tray (1)', 'images/pure_brass_dryfruit_tray (2)', 'images/pure_brass_dryfruit_tray (3)', 'images/pure_brass_dryfruit_tray (4)'],
    shortDesc: 'Four-compartment antique brass dry fruit tray with engraved border',
    fullDesc: 'An antique pure brass dry fruit tray with four petal-shaped compartments and an intricately worked border. A rare, one-of-a-kind piece for serving dry fruits, sweets and sides.',
    price: 8199, material: 'Pure Brass', origin: 'Antique Heritage',
    technique: 'Hand Engraving', era: 'Antique Heritage', dimensions: 'Single piece', weight: 1.0
  },  {
    id: 46, category: 'cookware', badge: 'Pure Copper',
    image: 'images/copper_daig (1).jpeg',
    name: 'Pure Copper Deghchi — Small',
    images: ['images/copper_daig (1)', 'images/copper_daig (2)', 'images/copper_daig (3)', 'images/copper_daig (4)', 'images/copper_daig (5)'],
    shortDesc: 'Small hand-hammered copper deghchi with lid and kalai lining',
    fullDesc: 'A small pure copper deghchi with a hand-hammered body, a fitted lid and a food-safe kalai (tin) lining inside. Perfect for cooking and serving rice, curries and everyday meals.',
    price: 12199, material: 'Pure Copper, kalai-lined', origin: 'Lahore Workshop',
    technique: 'Hand Hammering', era: 'Traditional', dimensions: 'Small, with lid', weight: 2.0
  },
  {
    id: 47, category: 'antique', badge: 'Antique',
    image: 'images/pure_brass_dallah (1).jpeg',
    name: 'Pure Brass Dallah Jug — Ottoman Empire',
    images: ['images/pure_brass_dallah (1)', 'images/pure_brass_dallah (2)', 'images/pure_brass_dallah (3)'],
    shortDesc: 'Antique engraved pure brass dallah from the Ottoman Empire',
    fullDesc: 'An antique pure brass dallah (coffee jug) from the Ottoman Empire, with hand-engraved detailing and a graceful curved spout. A rare, one-of-a-kind heritage piece.',
    price: 12199, material: 'Pure Brass', origin: 'Ottoman Empire',
    technique: 'Hand Engraving', era: 'Ottoman Empire', dimensions: 'Single piece', weight: 1.0
  },
];

// ═══════════════════════════════════════════════
// REVIEW SEED DATA (shown before any customer submits their own)
// ═══════════════════════════════════════════════
const REVIEW_SEED = [
  {
    id: 1, seed: true, rating: 5, name: 'Ahmad Shah, Islamabad',
    text: "Ordered the copper water bottle for my dad's birthday, thought it would be small but it's actually quite solid and heavy. Delivery took 4 days but worth the wait. Will order a glass next.",
    date: '2025-06-01T00:00:00.000Z'
  },
  {
    id: 2, seed: true, rating: 5, name: 'Sameen Ambreen, Karachi',
    text: "Was skeptical ordering copper online but this is genuine quality, you can tell by the weight. The hammering pattern isn't perfectly even but that's what makes it look handmade, not factory made. Seller replied fast on WhatsApp too.",
    date: '2025-06-10T00:00:00.000Z'
  },
  {
    id: 3, seed: true, rating: 4, name: 'Mehmood Malik, Lahore',
    text: 'Bought a copper glass for my mother, she loved the collared design and the weight of it. The green pouch that came with my bottle order was a nice touch too. Great for gifting.',
    date: '2025-06-18T00:00:00.000Z'
  }
];

// ═══════════════════════════════════════════════
// DATABASE (localStorage)
// ═══════════════════════════════════════════════
// ═══════════════════════════════════════════════
// SALE + SINGLE-PIECE HELPERS
// ═══════════════════════════════════════════════
function isOnSale(p) {
  const s = CONFIG.sale;
  if (!s || !s.enabled) return false;
  if (p.noSale || p.originalPrice) return false;                 // bundles already carry their own deal
  if (s.excludeCategories.includes(p.category)) return false;
  if (s.excludeNameRegex && s.excludeNameRegex.test(p.name)) return false;
  return true;
}

function applySale(p) {
  if (!p || !isOnSale(p)) return p;
  const price = Math.round(p.price * (100 - CONFIG.sale.percent) / 100);
  return { ...p, originalPrice: p.price, price, onSale: true, salePercent: CONFIG.sale.percent };
}

function maxQtyFor(p) {
  return CONFIG.singlePieceCategories.includes(p.category) ? 1 : Infinity;
}

// Kitchen groups used by the filter buttons and "What are you shopping for?".
// The numbers are product ids from PRODUCT_SEED. A product can be in several groups.
const PRODUCT_GROUPS = {
  water:   [10, 11, 20, 1, 21],
  cooking: [46, 39, 31],
  chai:    [30, 36, 31, 47],
  dawat:   [44, 33, 38, 45, 30],
  gifts:   [21, 20, 10, 31, 38, 45, 36, 30]
};
const SHOW_LAST = [42, 43];   // shown at the end of the full list
const CATEGORY_LABELS = { bottles: 'Bottles', mugs: 'Glasses', antique: 'Antique', bowls: 'Brass bowls', cookware: 'Cookware', new: 'New' };

const DB = {
  _key: 'desipanday_db',
  _seedVersion: 35,  // bumped — added antique brass collection + cezve
  init() {
    const existing = localStorage.getItem(this._key);
    let needSeed = !existing;
    if (existing) {
      try {
        const parsed = JSON.parse(existing);
        // Force reseed if version mismatch OR products missing/empty
        // OR the product list above was edited (so price changes reach returning visitors)
        if (parsed._seedVersion !== this._seedVersion || JSON.stringify(parsed.products) !== JSON.stringify(PRODUCT_SEED)) {
          needSeed = true;
        }
      } catch (e) { needSeed = true; }
    }
    if (needSeed) {
      let preserved = { orders: [], enquiries: [], nextOrderId: 1, reviews: null };
      try {
        const old = JSON.parse(existing || '{}');
        preserved = {
          orders: old.orders || [],
          enquiries: old.enquiries || [],
          nextOrderId: old.nextOrderId || 1,
          reviews: old.reviews || null   // keep customer-submitted reviews across reseeds
        };
      } catch (e) {}
      localStorage.setItem(this._key, JSON.stringify({
        _seedVersion: this._seedVersion,
        products: PRODUCT_SEED,
        reviews: preserved.reviews || REVIEW_SEED,
        orders: preserved.orders,
        enquiries: preserved.enquiries,
        nextOrderId: preserved.nextOrderId
      }));
      console.log('✅ Products loaded:', PRODUCT_SEED.length);
    }
    return this;
  },
  read() { return JSON.parse(localStorage.getItem(this._key)); },
  write(data) { localStorage.setItem(this._key, JSON.stringify(data)); },
  getProducts(filter = 'all') {
    const db = this.read();
    let list;
    if (PRODUCT_GROUPS[filter]) list = PRODUCT_GROUPS[filter].map(id => db.products.find(p => p.id === id)).filter(Boolean);
    else if (filter === 'all') list = [...db.products].sort((a, b) => SHOW_LAST.includes(a.id) - SHOW_LAST.includes(b.id));
    else list = db.products.filter(p => p.category === filter);
    return list.map(applySale);
  },
  getProduct(id) { return applySale(this.read().products.find(p => p.id === id) || null); },
  saveEnquiry(e) {
    const db = this.read();
    db.enquiries.push({ ...e, id: Date.now(), date: new Date().toISOString() });
    this.write(db);
  },
  saveOrder(order) {
    const db = this.read();
    const id = `DP-${String(db.nextOrderId).padStart(4, '0')}`;
    db.orders.push({ ...order, id, date: new Date().toISOString(), status: 'Confirmed' });
    db.nextOrderId++;
    this.write(db);
    return id;
  },
  getReviews() {
    const db = this.read();
    return db.reviews || [];
  },
  saveReview(r) {
    const db = this.read();
    if (!db.reviews) db.reviews = [];
    db.reviews.unshift({ ...r, id: Date.now(), seed: false, date: new Date().toISOString() });
    this.write(db);
  }
};


// ═══════════════════════════════════════════════
// MOCK API
// ═══════════════════════════════════════════════
const API = {
  async getProducts(filter = 'all') { await delay(80); return { ok: true, data: DB.getProducts(filter) }; },
  async getProduct(id) { await delay(60); const p = DB.getProduct(id); return p ? { ok: true, data: p } : { ok: false }; },
  async submitEnquiry(payload) { await delay(500); DB.saveEnquiry(payload); return { ok: true }; },
  async submitReview(payload) { await delay(400); DB.saveReview(payload); return { ok: true }; },
  async placeOrder(items, customer) {
    await delay(300);
    const subtotal = items.reduce((s, i) => s + (i.price * i.qty), 0);
    const deliveryFee = customer.deliveryFee || 0;
    const total = subtotal + deliveryFee;
    const orderId = DB.saveOrder({ items, subtotal, deliveryFee, total, customer });
    return { ok: true, orderId, total };
  }
};

// ═══════════════════════════════════════════════
// 0. WHATSAPP — opens pre-filled message for you
//    Customer sees order details, taps Send.
//    You receive it on your WhatsApp instantly.
// ═══════════════════════════════════════════════
function openWhatsAppOrder(orderId, name, phone, address, note, items, total, deliveryFee, zoneLabel) {
  const DIVIDER = '━━━━━━━━━━━━━━━';
  const itemLines = items.map(i =>
    `• ${i.name} × ${i.qty}  —  Rs. ${(i.price * i.qty).toLocaleString()}`
  ).join('\n');
  const subtotal = items.reduce((s, i) => s + (i.price * i.qty), 0);

  const msg =
    `🏺 *NEW ORDER — DESI PANDAY*\n` +
    `${DIVIDER}\n` +
    `📦 Order ID: *${orderId}*\n\n` +
    `🛒 *ITEMS*\n${itemLines}\n\n` +
    `${DIVIDER}\n` +
    (items.some(i => i.onSale) ? `🏷️ ${CONFIG.sale.percent}% sale discount applied (saved Rs. ${items.reduce((s, i) => s + (i.onSale ? (i.originalPrice - i.price) * i.qty : 0), 0).toLocaleString()})\n` : '') +
    `Subtotal: Rs. ${subtotal.toLocaleString()}\n` +
    `Delivery (${zoneLabel}): Rs. ${deliveryFee.toLocaleString()}\n` +
    `💰 *TOTAL: Rs. ${total.toLocaleString()}*\n` +
    `⚠️ _Advance payment is required to confirm this order._\n` +
    `${DIVIDER}\n\n` +
    `👤 *CUSTOMER DETAILS*\n` +
    `Name: ${name}\n` +
    `Phone: ${phone}\n` +
    `Address: ${address}` +
    (note ? `\n\n📝 *Note:* ${note}` : '');

  const url = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}`;
  window.open(url, '_blank');
}

// ═══════════════════════════════════════════════
// 1. EMAILJS — notifies YOU (the shop) the instant
//    a customer places an order on the website.
// ═══════════════════════════════════════════════
async function notifyShopOrderEmail(orderId, name, phone, email, address, note, items, total, deliveryFee, zoneLabel) {
  if (typeof emailjs === 'undefined') { console.error('EmailJS not loaded'); return; }
  if (!CONFIG.emailjs.ownerTemplateId || CONFIG.emailjs.ownerTemplateId.includes('YOUR_OWNER_TEMPLATE_ID')) {
    console.warn('Owner order-notification skipped — set CONFIG.emailjs.ownerTemplateId (see comments in CONFIG).');
    return;
  }
  const itemLines = items.map(i =>
    `${i.name} x${i.qty} = Rs.${(i.price * i.qty).toLocaleString()}`
  ).join('\n');
  const subtotal = items.reduce((s, i) => s + (i.price * i.qty), 0);

  try {
    await emailjs.send(
      CONFIG.emailjs.serviceId,
      CONFIG.emailjs.ownerTemplateId,
      {
        order_id:         orderId,
        customer_name:    name,
        customer_phone:   phone,
        customer_email:   email || '',
        delivery_address: address,
        delivery_zone:    zoneLabel,
        delivery_fee:     `Rs. ${deliveryFee.toLocaleString()}`,
        order_items:      itemLines,
        subtotal:         `Rs. ${subtotal.toLocaleString()}`,
        order_total:      `Rs. ${total.toLocaleString()}`,
        note:              note || '—',
        shop_name:         CONFIG.shopName,
      }
    );
    console.log('✅ Shop notified of new order', orderId);
  } catch (e) { console.error('❌ EmailJS owner-notification error:', e); }
}

// ═══════════════════════════════════════════════
// 2. FORMSPREE — sends order details to YOUR email
// ═══════════════════════════════════════════════
async function notifyShopByEmail(orderId, name, phone, address, items, total, deliveryFee, zoneLabel) {
  if (CONFIG.formspreeEndpoint.includes('YOUR_FORM_ID')) return;
  const itemLines = items.map(i =>
    `${i.name} x${i.qty} = Rs.${(i.price * i.qty).toLocaleString()}`
  ).join('\n');
  try {
    await fetch(CONFIG.formspreeEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        _subject: `🏺 NEW ORDER ${orderId} — Desi Panday`,
        order_id: orderId,
        customer_name: name,
        customer_phone: phone,
        delivery_address: address,
        delivery_zone: zoneLabel,
        delivery_fee: `Rs. ${deliveryFee.toLocaleString()}`,
        items: itemLines,
        total: `Rs. ${total.toLocaleString()}`
      })
    });
  } catch (e) { console.log('Formspree error:', e); }
}

// ═══════════════════════════════════════════════
// 2b. FORMSPREE — sends enquiry details to YOUR email
// ═══════════════════════════════════════════════
async function notifyShopOfEnquiry(name, email, type, message) {
  if (CONFIG.formspreeEndpoint.includes('YOUR_FORM_ID')) return;
  try {
    await fetch(CONFIG.formspreeEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        _subject: `✉️ NEW ENQUIRY — Desi Panday (${type || 'General'})`,
        enquiry_type: type || 'General',
        customer_name: name,
        customer_email: email,
        message: message
      })
    });
  } catch (e) { console.log('Formspree enquiry error:', e); }
}

// ═══════════════════════════════════════════════
// 3. EMAILJS — sends confirmation email to CUSTOMER
// ═══════════════════════════════════════════════
async function sendConfirmationEmail(orderId, name, email, phone, items, total, deliveryFee, zoneLabel) {
  if (!email) return;
  if (typeof emailjs === 'undefined') { console.error('EmailJS not loaded'); return; }

  const itemLines = items.map(i =>
    `${i.name} x${i.qty}  —  Rs.${(i.price * i.qty).toLocaleString()}`
  ).join('\n');

  try {
    await emailjs.send(
      CONFIG.emailjs.serviceId,
      CONFIG.emailjs.templateId,
      {
        to_email:       email,
        customer_name:  name,
        customer_phone: phone,
        order_id:       orderId,
        order_items:    itemLines,
        delivery_zone:  zoneLabel,
        delivery_fee:   `Rs. ${deliveryFee.toLocaleString()}`,
        order_total:    `Rs. ${total.toLocaleString()}`,
        shop_name:      CONFIG.shopName,
        shop_phone:     CONFIG.shopPhone,
        shop_email:     CONFIG.shopEmail,
      }
    );
    console.log('✅ Confirmation email sent to', email);
  } catch (e) { console.error('❌ EmailJS error:', e); }
}

function cartTotalWeight(items) {
  return items.reduce((s, i) => s + ((i.weight || 0) * i.qty), 0);
}

function calcDeliveryFee(zoneKey, totalWeight) {
  const zone = CONFIG.delivery.zones[zoneKey] || CONFIG.delivery.zones[CONFIG.delivery.defaultZone];
  const extraKg = Math.max(0, totalWeight - zone.freeKg);
  const fee = zone.baseFee + Math.ceil(extraKg) * zone.perKgFee;
  return { fee, zone };
}

// ═══════════════════════════════════════════════
// CART
// ═══════════════════════════════════════════════
let cart = JSON.parse(localStorage.getItem('desipanday_cart') || '[]');

function saveCart() { localStorage.setItem('desipanday_cart', JSON.stringify(cart)); }

// Re-price (and clamp quantities of) anything already in the cart,
// so sale changes and one-piece rules apply to older saved carts too.
function repriceCart() {
  // Products removed from the shop are dropped from saved carts
  cart = cart.filter(i => DB.getProduct(i.id)).map(i => {
    const fresh = DB.getProduct(i.id);
    const max = maxQtyFor(fresh);
    return { ...i, price: fresh.price, originalPrice: fresh.originalPrice, onSale: fresh.onSale, salePercent: fresh.salePercent, qty: Math.min(i.qty, max) };
  });
}

function addToCart(product, qty = 1) {
  const max = maxQtyFor(product);
  const existing = cart.find(i => i.id === product.id);
  if (existing) {
    if (existing.qty >= max) {
      showToast(`Only one piece of ${product.name} is available — it's already in your selection`);
      return;
    }
    existing.qty = Math.min(existing.qty + qty, max);
  } else cart.push({ ...product, qty: Math.min(qty, max) });
  saveCart();
  updateCartUI();
  showToast(`✦ ${product.name} added to your selection`);
}

function removeFromCart(productId) {
  cart = cart.filter(i => i.id !== productId);
  saveCart();
  updateCartUI();
}

function updateCartUI() {
  repriceCart();
  const count = cart.reduce((s, i) => s + i.qty, 0);
  document.getElementById('cartCount').textContent = count;
  const container = document.getElementById('cartItems');
  const footer    = document.getElementById('cartFooter');

  if (!cart.length) {
    container.innerHTML = '<div class="cart-empty">Your cart is empty. Add something you love.</div>';
    footer.style.display = 'none';
    return;
  }

  footer.style.display = 'block';
  container.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-img">
        <img src="${item.image}" alt="${item.name}"
             onerror="imgFallback(this,'<div style=font-size:1.8rem;text-align:center>🏺</div>')">
      </div>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">Rs. ${(item.price * item.qty).toLocaleString()} ×${item.qty}${item.onSale ? ` <span style="text-decoration:line-through;opacity:.55;font-size:.85em">Rs. ${(item.originalPrice * item.qty).toLocaleString()}</span> <span style="color:var(--copper);font-size:.8em">${item.salePercent}% off</span>` : ''}</div>
      </div>
      <button class="cart-item-remove" onclick="removeFromCart(${item.id})">✕</button>
    </div>
  `).join('');

  document.getElementById('cartTotal').textContent =
    `Rs. ${cart.reduce((s, i) => s + (i.price * i.qty), 0).toLocaleString()}`;
}

function toggleCart() {
  document.getElementById('cartSidebar').classList.toggle('open');
  document.getElementById('cartOverlay').classList.toggle('open');
}

// ═══════════════════════════════════════════════
// CHECKOUT MODAL
// ═══════════════════════════════════════════════
function checkout() {
  if (!cart.length) return;
  toggleCart();
  const subtotal = cart.reduce((s, i) => s + (i.price * i.qty), 0);
  const totalWeight = cartTotalWeight(cart);
  const initialZone = CONFIG.delivery.defaultZone;
  const { fee: initialFee } = calcDeliveryFee(initialZone, totalWeight);

  document.getElementById('checkoutModalContent').innerHTML = `
    <div class="co-header">
      <h3>✦ Complete Your Order</h3>
      <button class="co-close" onclick="closeCheckoutModal()">✕</button>
    </div>
    <div class="co-body">
      <div class="co-summary">
        <div class="co-summary-title">Order Summary</div>
        ${cart.map(i => `
          <div class="co-item">
            <span>${i.name} ×${i.qty}</span>
            <span>Rs. ${(i.price * i.qty).toLocaleString()}</span>
          </div>
        `).join('')}
        <div class="co-item"><span>Subtotal</span><span id="coSubtotal">Rs. ${subtotal.toLocaleString()}</span></div>
        ${cart.some(i => i.onSale) ? `<div class="co-item" style="color:var(--copper)"><span>${CONFIG.sale.percent}% sale discount applied</span><span>− Rs. ${cart.reduce((s, i) => s + (i.onSale ? (i.originalPrice - i.price) * i.qty : 0), 0).toLocaleString()}</span></div>` : ''}
        <div class="co-item"><span>Delivery (<span id="coWeightLabel">${totalWeight.toFixed(2)}kg</span>)</span><span id="coDeliveryFee">Rs. ${initialFee.toLocaleString()}</span></div>
        <div class="co-total"><span>Total</span><span id="coGrandTotal">Rs. ${(subtotal + initialFee).toLocaleString()}</span></div>
      </div>
      <div class="co-form">
        <div class="co-form-title">Your Details</div>
        <div class="form-group">
          <input type="text"  id="coName"    placeholder="Full Name *" />
        </div>
        <div class="form-group">
          <input type="tel"   id="coPhone"   placeholder="Phone Number *" />
        </div>
        <div class="form-group">
          <input type="email" id="coEmail"   placeholder="Email Address * (for your order confirmation)" />
        </div>
        <div class="form-group">
          <select id="coZone" onchange="updateDeliveryDisplay()">
            ${Object.entries(CONFIG.delivery.zones).map(([key, z]) =>
              `<option value="${key}" ${key === initialZone ? 'selected' : ''}>Delivery to: ${z.label}</option>`
            ).join('')}
          </select>
          <p style="font-size:.88rem;line-height:1.5;margin:.6rem 0 0">Outside Pakistan? Please <a href="https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent('Hello Desi Panday, I would like to order from outside Pakistan. My country is: ')}" target="_blank" rel="noopener" style="color:var(--copper);font-weight:700">ask us on WhatsApp</a> first. We will tell you the shipping cost to your country.</p>
        </div>
        <div class="form-group">
          <textarea id="coAddress" rows="2"  placeholder="Delivery Address *"></textarea>
        </div>
        <div class="form-group">
          <input type="text" id="coWebsite" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px;opacity:0" aria-hidden="true">
          <textarea id="coNote"    rows="2"  placeholder="Special instructions? (optional)"></textarea>
        </div>
        <div class="co-advance-note" style="margin:0 0 1rem;padding:.8rem 1rem;border:1px solid var(--border);border-left:3px solid var(--copper);border-radius:6px;background:var(--bg-card);font-size:.85rem;line-height:1.6;color:var(--text-secondary)">
          <strong style="color:var(--text-primary)">Advance payment required.</strong>
          Part of the payment must be paid in advance to confirm your order. Our team will share the amount and payment details with you on WhatsApp.
        </div>
        <button class="btn btn-primary full" id="coBtn" onclick="confirmOrder()">
          Place Order
        </button>
        <p style="font-size:0.72rem;opacity:0.65;text-align:center;margin-top:0.6rem;line-height:1.5">
          Your order is saved with us and a confirmation email is sent to you straight away. Our team will then contact you to arrange the advance payment and delivery.
        </p>
        <div id="coSuccess" class="co-success" style="display:none"></div>
      </div>
    </div>
  `;

  document.getElementById('checkoutModalOverlay').classList.add('open');
  document.getElementById('checkoutModal').classList.add('open');
}

function updateDeliveryDisplay() {
  const subtotal = cart.reduce((s, i) => s + (i.price * i.qty), 0);
  const totalWeight = cartTotalWeight(cart);
  const zoneKey = document.getElementById('coZone').value;
  const { fee } = calcDeliveryFee(zoneKey, totalWeight);
  document.getElementById('coDeliveryFee').textContent = `Rs. ${fee.toLocaleString()}`;
  document.getElementById('coGrandTotal').textContent = `Rs. ${(subtotal + fee).toLocaleString()}`;
}

async function confirmOrder() {
  const name    = document.getElementById('coName').value.trim();
  const phone   = document.getElementById('coPhone').value.trim();
  const email   = document.getElementById('coEmail').value.trim();
  const zoneKey = document.getElementById('coZone').value;
  const address = document.getElementById('coAddress').value.trim();
  const note    = document.getElementById('coNote').value.trim();

  if (!name || !phone || !email || !address) {
    showToast('✦ Please fill in your name, phone, email and address');
    return;
  }

  const btn = document.getElementById('coBtn');
  const btnHTML = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = 'Processing…';

  const totalWeight = cartTotalWeight(cart);
  const { fee: deliveryFee, zone } = calcDeliveryFee(zoneKey, totalWeight);

  // ── Place the order on the server (database + confirmation emails) ──
  try {
    const r = await fetch('/api/place-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: cart.map(i => ({ id: i.id, name: i.name, price: i.price, qty: i.qty })),
        customer: { name, phone, email, address, note, zone: zone.label },
        website: (document.getElementById('coWebsite') || {}).value || ''
      })
    });
    const data = await r.json();
    if (r.ok && data.ok) {
      const orderedItems = [...cart];
      cart = []; saveCart(); updateCartUI();
      localStorage.setItem('lastOrderRef', data.orderId);
      try { localStorage.setItem('lastOrder', JSON.stringify({ id: data.orderId, items: orderedItems.map(i => ({ name: i.name, price: i.price, qty: i.qty })), total: data.total, customer: { name, phone } })); } catch (e) {}
      const waUrl = () => openWhatsAppOrder(data.orderId, name, phone, address, note, orderedItems, data.total, data.deliveryFee, zone.label);
      window.__waOrder = waUrl;
      document.getElementById('coSuccess').style.display = 'block';
      document.getElementById('coSuccess').innerHTML = `
        <div class="co-success-inner">
          <div class="co-success-icon">✦</div>
          <strong>Order ${data.orderId} received!</strong>
          <p>Thank you, ${name}. We have received your order.</p>
          <p style="font-size:0.9rem">${data.emailSent ? `We have emailed your order details to <b>${email}</b>. <b>Please check your Spam or Promotions folder</b> if you don't see it in your inbox.` : `We will contact you on ${phone} to confirm.`}</p>
          <div style="font-size:0.85rem;opacity:0.9;text-align:left;background:rgba(168,88,31,.12);padding:.7rem .9rem;border-radius:8px;margin-top:.6rem">
            <b>Your order is not confirmed yet.</b> It is confirmed once we receive an advance payment${data.advance ? ' of <b>Rs. ' + Number(data.advance).toLocaleString() + '</b>' : ''}.
            ${data.paymentDetails ? '<br><br>' + String(data.paymentDetails).replace(/\n/g, '<br>') : '<br>We will contact you on ' + phone + ' with the payment details.'}
          </div>
          <button class="btn btn-primary" onclick="window.__waOrder()" style="margin-top:0.8rem;width:100%">Also send on WhatsApp</button>
          <button class="btn btn-ghost" onclick="window.location.href='Thankyou.html?ref=${encodeURIComponent(data.orderId)}'" style="margin-top:0.6rem;width:100%">View Order Confirmation</button>
        </div>`;
      btn.style.display = 'none';
      return;
    }
    // Something the customer can fix (missing details, changed price)
    if (r.status === 400 || r.status === 409) { alert(data.error || 'Please check your details.'); btn.disabled = false; btn.innerHTML = btnHTML; return; }
    // Server answered but could not save the order: tell the customer, do NOT hide it
    showToast('✦ ' + (data.error || 'Sorry, we could not place your order. Please try again.'));
    alert('ORDER ERROR (' + r.status + '): ' + (data.error || 'unknown') + '\nPlease send a screenshot of this to the shop.');
    btn.disabled = false; btn.innerHTML = btnHTML; return;
  } catch (e) {
    console.warn('Server order failed, using fallback', e);
    alert('Could not reach the order system (' + (e && e.message || e) + '). Your order will be sent by WhatsApp instead.');
  }

  // ── Fallback (server unreachable): old local flow + WhatsApp ──
  // Save order locally
  const res = await API.placeOrder(cart, { name, phone, email, address, note, zone: zone.label, deliveryFee });
  const grandTotal = res.total;

  if (res.ok) {
    const orderedItems = [...cart];
    cart = [];
    saveCart();
    updateCartUI();

    localStorage.setItem('lastOrderRef', res.orderId);

    // 1. Notify the shop that a new order came in (EmailJS — see CONFIG)
    await notifyShopOrderEmail(res.orderId, name, phone, email, address, note, orderedItems, grandTotal, deliveryFee, zone.label);

    // 2. Notify the shop via Formspree too, if that's set up (optional, CONFIG.formspreeEndpoint)
    await notifyShopByEmail(res.orderId, name, phone, address, orderedItems, grandTotal, deliveryFee, zone.label);

    // 3. Send confirmation email to the customer
    await sendConfirmationEmail(res.orderId, name, email, phone, orderedItems, grandTotal, deliveryFee, zone.label);

    // 4. Open WhatsApp with a pre-filled order message so the
    //    customer can confirm directly with the shop
    openWhatsAppOrder(res.orderId, name, phone, address, note, orderedItems, grandTotal, deliveryFee, zone.label);

    // Show success state in the modal instead of redirecting immediately —
    // this gives the WhatsApp tab a moment to open before anything else happens.
    document.getElementById('coSuccess').style.display = 'block';
    document.getElementById('coSuccess').innerHTML = `
      <div class="co-success-inner">
        <div class="co-success-icon">✦</div>
        <strong>Order ${res.orderId} Confirmed!</strong>
        <p>WhatsApp is opening with your order details.</p>
        <p>Just tap <strong>Send</strong> to confirm your order with us.</p>
        ${email ? `<p style="font-size:0.85rem;opacity:0.75">A confirmation email is being sent to ${email}</p>` : ''}
        <button class="btn btn-ghost" onclick="window.location.href='Thankyou.html?ref=${encodeURIComponent(res.orderId)}'" style="margin-top:1rem;width:100%">
          View Order Confirmation
        </button>
      </div>
    `;
    btn.style.display = 'none';
  }
}

function closeCheckoutModal() {
  document.getElementById('checkoutModalOverlay').classList.remove('open');
  document.getElementById('checkoutModal').classList.remove('open');
}

// ═══════════════════════════════════════════════
// PRODUCT GRID
// ═══════════════════════════════════════════════
async function loadProducts(filter = 'all') {
  const grid = document.getElementById('productGrid');
  grid.innerHTML = '<div style="text-align:center;padding:3rem;font-style:italic;color:var(--umber-l)">Loading collection…</div>';
  const res = await API.getProducts(filter);
  if (!res.ok) return;

  grid.innerHTML = res.data.map((p, i) => `
    <div class="product-card" style="animation-delay:${i * 0.07}s" onclick="openModal(${p.id})">
      <div class="card-img">
        <img src="${p.image}" alt="${p.name}" loading="lazy"
             onerror="imgFallback(this,'<div style=font-size:5rem;text-align:center;padding:2rem>🏺</div>')">
        ${p.badge ? `<div class="card-badge">${p.badge}</div>` : ''}
        ${p.onSale ? `<div class="card-sale">${CONFIG.sale.label}</div>` : ''}
      </div>
      <div class="card-body">
        <div class="card-category">${CATEGORY_LABELS[p.category] || p.category}</div>
        <div class="card-name">${p.name}</div>
        <div class="card-desc">${p.shortDesc}</div>
        <div class="card-footer">
          <div class="card-price-row">
            <span class="card-price">Rs. ${p.price.toLocaleString()}</span>
            ${p.originalPrice ? `<span class="card-price-original">Rs. ${p.originalPrice.toLocaleString()}</span>` : ''}
          </div>
          <button class="card-add" onclick="event.stopPropagation(); quickAdd(${p.id})">Add</button>
        </div>
        ${p.originalPrice ? `<span class="card-savings">You save Rs. ${(p.originalPrice - p.price).toLocaleString()}</span>` : ''}
      </div>
    </div>
  `).join('');
}

// ═══════════════════════════════════════════════
// PRODUCT PHOTO GALLERY (modal)
// Extra photos are found automatically: for a product image "images/foo.jpeg"
// the modal looks for "images/foo-2.jpeg", "foo-3", "foo-4", "foo-5".
// (Or list them yourself with  images: ['images/a.jpg', 'images/b.jpg']  in PRODUCT_SEED.)
// ═══════════════════════════════════════════════
let pgList = [], pgIndex = 0;

function pgProbe(src) {
  return new Promise(resolve => {
    const im = new Image();
    im.onload = () => resolve(true);
    im.onerror = () => resolve(false);
    im.src = encodeURI(src);
  });
}

async function pgResolve(entry) {
  // entry with extension -> use as is; without -> try common extensions
  if (/\.[A-Za-z0-9]{3,4}$/.test(entry)) return (await pgProbe(entry)) ? entry : null;
  for (const e of ['jpeg', 'jpg', 'png', 'webp', 'JPG', 'JPEG', 'PNG']) {
    const src = `${entry}.${e}`;
    if (await pgProbe(src)) return src;
  }
  return null;
}

async function pgFindExtra(p) {
  // 1) explicit list on the product (an empty list means "no extra photos")
  const listed = p.images || (PRODUCT_SEED.find(s => s.name === p.name) || {}).images;
  if (Array.isArray(listed)) {
    return (await Promise.all(listed.map(pgResolve))).filter(Boolean);
  }
  // 2) automatic: images/foo.jpeg -> images/foo-2.jpeg ... foo-5
  const m = /^(.*)\.([A-Za-z0-9]+)$/.exec(p.image || '');
  if (!m) return [];
  const exts = [m[2], 'jpeg', 'jpg', 'png', 'webp'].filter((e, i, arr) => arr.indexOf(e) === i);
  const slots = [2, 3, 4, 5].map(async n => {
    for (const e of exts) {
      const src = `${m[1]}-${n}.${e}`;
      if (await pgProbe(src)) return src;
    }
    return null;
  });
  return (await Promise.all(slots)).filter(Boolean);
}

async function loadProductGallery(p) {
  pgList = [p.image]; pgIndex = 0;
  const extra = await pgFindExtra(p);
  if (!currentProduct || currentProduct.id !== p.id || !extra.length) return;
  pgList = [p.image, ...extra];
  const prev = document.getElementById('pgPrev'), next = document.getElementById('pgNext');
  if (!prev || !next) return;
  prev.hidden = false; next.hidden = false;
  // swipe left/right on touch screens
  const box = document.querySelector('.pg-main');
  let x0 = null;
  box.addEventListener('touchstart', ev => { x0 = ev.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', ev => {
    if (x0 === null) return;
    const dx = ev.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) pgStep(dx < 0 ? 1 : -1);
    x0 = null;
  });
}

function pgShow(i) {
  if (!pgList.length) return;
  pgIndex = (i + pgList.length) % pgList.length;
  const main = document.getElementById('pgMain');
  if (main) main.src = encodeURI(pgList[pgIndex]);
}
function pgStep(d) { pgShow(pgIndex + d); }
document.addEventListener('keydown', e => {
  if (!document.getElementById('productModal')?.classList.contains('open') || pgList.length < 2) return;
  if (e.key === 'ArrowLeft') pgStep(-1);
  if (e.key === 'ArrowRight') pgStep(1);
});

// ═══════════════════════════════════════════════
// IMAGE FALLBACK — if "images/foo.jpg.jpeg" is missing, try the same file
// name with other common extensions before giving up and showing the icon.
// ═══════════════════════════════════════════════
function imgFallback(img, emojiHtml) {
  const orig = img.dataset.orig || img.getAttribute('src');
  img.dataset.orig = orig;
  const tried = img.dataset.tried ? img.dataset.tried.split('|') : [];
  const stem = decodeURI(orig).replace(/\.[^\/]*$/, '');
  const exts = ['jpeg', 'jpg', 'png', 'webp', 'jpg.jpeg', 'JPG', 'JPEG', 'PNG'];
  const next = exts.map(e => encodeURI(`${stem}.${e}`)).find(c => c !== orig && !tried.includes(c));
  if (next) {
    tried.push(next);
    img.dataset.tried = tried.join('|');
    img.src = next;
  } else {
    img.onerror = null;
    img.outerHTML = emojiHtml;
  }
}

function quickAdd(id) {
  const p = DB.getProduct(id);
  if (p) addToCart(p, 1);
}

// ═══════════════════════════════════════════════
// PRODUCT MODAL
// ═══════════════════════════════════════════════
let currentProduct = null, modalQty = 1;

async function openModal(id) {
  const res = await API.getProduct(id);
  if (!res.ok) return;
  currentProduct = res.data;
  modalQty = 1;

  document.getElementById('modalContent').innerHTML = `
    <div class="modal-img">
      <div class="pg">
        <div class="pg-main">
          <img id="pgMain" src="${currentProduct.image}" alt="${currentProduct.name}"
               onerror="imgFallback(this,'<span style=font-size:6rem>🏺</span>')">
          <button type="button" class="pg-nav pg-prev" id="pgPrev" onclick="pgStep(-1)" aria-label="Previous photo" hidden>&#8249;</button>
          <button type="button" class="pg-nav pg-next" id="pgNext" onclick="pgStep(1)" aria-label="Next photo" hidden>&#8250;</button>
        </div>
      </div>
    </div>
    <div class="modal-body">
      <div class="modal-category">${CATEGORY_LABELS[currentProduct.category] || currentProduct.category}</div>
      <div class="modal-name">${currentProduct.name}</div>
      <div class="modal-desc">${currentProduct.fullDesc}</div>
      <div class="modal-details">
        <div class="modal-detail-row"><span>Material</span><span>${currentProduct.material}</span></div>
        <div class="modal-detail-row"><span>Technique</span><span>${currentProduct.technique}</span></div>
        <div class="modal-detail-row"><span>Dimensions</span><span>${currentProduct.dimensions}</span></div>
        ${['antique', 'bowls'].includes(currentProduct.category) ? '' : `<div class="modal-detail-row"><span>Origin</span><span>${currentProduct.origin}</span></div>`}
      </div>
      ${currentProduct.onSale ? `<div class="modal-sale-tag">${CONFIG.sale.label} — discount applied automatically</div>` : ''}
      <div class="modal-price">${currentProduct.originalPrice ? `<span class="modal-price-original">Rs. ${currentProduct.originalPrice.toLocaleString()}</span>` : ''}Rs. ${currentProduct.price.toLocaleString()}</div>
      ${maxQtyFor(currentProduct) === 1
        ? `<p class="single-piece-note">One-of-a-kind piece — only 1 available.</p>`
        : `<div class="modal-qty">
        <button class="qty-btn" onclick="changeQty(-1)">−</button>
        <span class="qty-val" id="modalQtyDisplay">1</span>
        <button class="qty-btn" onclick="changeQty(1)">+</button>
      </div>`}
      <button class="btn btn-primary full" onclick="addToCartFromModal()">Add to Selection</button>
    </div>
  `;

  loadProductGallery(currentProduct);
  document.getElementById('modalOverlay').classList.add('open');
  document.getElementById('productModal').classList.add('open');
}

function changeQty(delta) {
  modalQty = Math.max(1, modalQty + delta);
  if (currentProduct) modalQty = Math.min(modalQty, maxQtyFor(currentProduct));
  const el = document.getElementById('modalQtyDisplay');
  if (el) el.textContent = modalQty;
}

function addToCartFromModal() {
  if (!currentProduct) return;
  addToCart(currentProduct, modalQty);
  closeModal();
}

function closeModal() {
  document.getElementById('modalOverlay').classList.remove('open');
  document.getElementById('productModal').classList.remove('open');
  currentProduct = null;
}

// ═══════════════════════════════════════════════
// FILTERS
// ═══════════════════════════════════════════════
function setFilter(filter) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.toggle('active', b.dataset.filter === filter));
  loadProducts(filter);
}
document.querySelectorAll('.filter-btn').forEach(btn => btn.addEventListener('click', () => setFilter(btn.dataset.filter)));

// Used by the kitchen tiles and the gift button
function shopFor(filter) {
  setFilter(filter);
  document.getElementById('collection').scrollIntoView({ behavior: 'smooth' });
  const b = document.querySelector(`.filter-btn[data-filter="${filter}"]`);
  if (b) b.parentElement.scrollLeft = b.offsetLeft - 24;
}

// ═══════════════════════════════════════════════
// CONTACT FORM
// ═══════════════════════════════════════════════
document.getElementById('contactForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = e.target.querySelector('[type="submit"]');
  btn.textContent = 'Sending…'; btn.disabled = true;
  const fName    = document.getElementById('fname').value;
  const fEmail   = document.getElementById('femail').value;
  const fType    = document.getElementById('ftype').value;
  const fMessage = document.getElementById('fmessage').value;

  let error = '';
  try {
    const r = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: fName, email: fEmail, type: fType, message: fMessage,
        website: (document.getElementById('fwebsite') || {}).value || '' })
    });
    const data = await r.json();
    if (!r.ok || !data.ok) error = data.error || 'Your message could not be sent.';
  } catch (err) { error = 'Your message could not be sent.'; }

  btn.textContent = 'Send Message'; btn.disabled = false;
  if (error) { alert(error + ' You can also reach us on WhatsApp: +92 326 7727448.'); return; }
  document.getElementById('formSuccess').classList.add('show');
  e.target.reset();
  setTimeout(() => document.getElementById('formSuccess').classList.remove('show'), 6500);
});

// ═══════════════════════════════════════════════
// NAV + MISC
// ═══════════════════════════════════════════════
window.addEventListener('scroll', () => {
  document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 0);
});

function toggleMenu() {
  const links   = document.getElementById('navLinks');
  const overlay = document.getElementById('navOverlay');
  if (!links || !overlay) return;
  const isOpen = links.classList.contains('mobile-open');
  if (isOpen) {
    closeMenu();
  } else {
    links.classList.add('mobile-open');
    overlay.style.display = 'block';
    requestAnimationFrame(() => overlay.classList.add('open'));
    document.body.style.overflow = 'hidden';
  }
}

function closeMenu() {
  const links   = document.getElementById('navLinks');
  const overlay = document.getElementById('navOverlay');
  if (!links || !overlay) return;
  links.classList.remove('mobile-open');
  overlay.classList.remove('open');
  setTimeout(() => { overlay.style.display = 'none'; }, 320);
  document.body.style.overflow = '';
}

let toastTimer;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg; el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
}

function delay(ms) { return new Promise(r => setTimeout(r, ms)); }

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ═══════════════════════════════════════════════
// CUSTOMER REVIEWS — write & display
// ═══════════════════════════════════════════════
function renderReviews() {
  const grid = document.getElementById('testimonialGrid');
  if (!grid) return;
  const reviews = DB.getReviews();
  if (reviews.length === 0) {
    grid.innerHTML = `<p style="text-align:center;opacity:0.65;grid-column:1/-1">Be the first to leave a review!</p>`;
    return;
  }
  grid.innerHTML = reviews.map((r, idx) => `
    <div class="testimonial-card ${idx === 1 ? 'featured' : ''}">
      <div class="testi-stars">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</div>
      <p>"${escapeHtml(r.text)}"</p>
      <div class="testi-author">— ${escapeHtml(r.name)}</div>
    </div>
  `).join('');
}

let reviewRating = 5;

function openReviewModal() {
  reviewRating = 5;
  document.getElementById('reviewModalContent').innerHTML = `
    <button class="modal-close" onclick="closeReviewModal()" style="position:absolute;top:1rem;right:1.2rem;background:none;border:none;font-size:1.3rem;cursor:pointer;opacity:0.6;line-height:1">✕</button>
    <h3 style="font-family:var(--ff-display,'Cinzel',serif);margin-bottom:0.3rem;font-size:1.3rem">Share Your Experience</h3>
    <p style="font-size:0.85rem;opacity:0.7;margin-bottom:1.3rem">Tell other customers what you thought of your order.</p>
    <div class="form-group">
      <input type="text" id="rvName" placeholder="Your Name *" />
    </div>
    <div class="form-group">
      <div id="rvStars" style="font-size:1.7rem;letter-spacing:0.12em;cursor:pointer;margin-bottom:0.2rem"></div>
      <div style="font-size:0.7rem;opacity:0.6">Tap a star to rate</div>
    </div>
    <div class="form-group">
      <textarea id="rvText" rows="4" placeholder="Write your review here... *"></textarea>
    </div>
    <button class="btn btn-primary full" id="rvSubmitBtn" onclick="submitReview()">Submit Review</button>
    <div id="rvSuccess" style="display:none;text-align:center;margin-top:1rem"></div>
  `;
  renderStars();
  document.getElementById('reviewModalOverlay').classList.add('open');
  document.getElementById('reviewModal').classList.add('open');
}

function renderStars() {
  const el = document.getElementById('rvStars');
  if (!el) return;
  el.innerHTML = [1, 2, 3, 4, 5].map(n =>
    `<span onclick="setReviewRating(${n})" style="color:${n <= reviewRating ? 'var(--copper,#A0622A)' : '#cbb8a0'}">★</span>`
  ).join('');
}

function setReviewRating(n) {
  reviewRating = n;
  renderStars();
}

async function submitReview() {
  const name = document.getElementById('rvName').value.trim();
  const text = document.getElementById('rvText').value.trim();

  if (!name || !text) {
    showToast('✦ Please add your name and a short review');
    return;
  }

  const btn = document.getElementById('rvSubmitBtn');
  btn.disabled = true;
  btn.textContent = 'Submitting…';

  await API.submitReview({ name, rating: reviewRating, text });

  document.getElementById('rvSuccess').style.display = 'block';
  document.getElementById('rvSuccess').innerHTML = '<strong>✦ Thank you for your review!</strong>';
  btn.style.display = 'none';
  renderReviews();
  setTimeout(closeReviewModal, 1600);
}

function closeReviewModal() {
  document.getElementById('reviewModalOverlay').classList.remove('open');
  document.getElementById('reviewModal').classList.remove('open');
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeModal(); closeCheckoutModal(); closeReviewModal();
    if (document.getElementById('cartSidebar').classList.contains('open')) toggleCart();
  }
});

// ═══════════════════════════════════════════════
// INIT
// ═══════════════════════════════════════════════
DB.init();
loadProducts();
updateCartUI();
renderReviews();

// Initialize EmailJS — must run once after the script loads
if (typeof emailjs !== 'undefined') {
  emailjs.init(CONFIG.emailjs.publicKey);
} else {
  console.error('EmailJS not loaded — check the <script> tag in index.html');
}