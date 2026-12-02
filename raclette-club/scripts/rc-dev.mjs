// Serveur de dev Raclette Club : sert public/ + fonctions rc-* avec Supabase et Stripe simulés en mémoire.
// Usage : node scripts/rc-dev.mjs  ->  http://localhost:8788/
// Aucune dépendance, aucun appel réseau. Pour tester contre le vrai Supabase/Stripe, utiliser `netlify dev`.
import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { randomUUID, createHmac } from "node:crypto";

process.env.SUPABASE_URL = "https://mock.supabase.local";
process.env.SUPABASE_SERVICE_KEY = "mock";
process.env.STRIPE_SECRET_KEY = "sk_test_mock";
process.env.STRIPE_WEBHOOK_SECRET = "whsec_mock";
process.env.RC_ADMIN_PASSWORD = process.env.RC_ADMIN_PASSWORD || "raclette";
process.env.PENNYLANE_API_KEY = process.env.PENNYLANE_API_KEY || "pl_mock";
process.env.URL = "http://localhost:8788"; process.env.RC_SITE_URL = "http://localhost:8788";
delete process.env.RESEND_API_KEY; // pas d'email en dev

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const PUBLIC = path.join(ROOT, "public");

// ---------- Base en mémoire ----------
const SERVICES = ["12:00", "14:00", "19:00", "21:00"];
const slots = []; let slotId = 1;
for (let d = new Date("2026-11-27T12:00:00Z"); d <= new Date("2026-12-24T12:00:00Z"); d.setUTCDate(d.getUTCDate() + 1)) {
  const date = d.toISOString().slice(0, 10);
  for (const s of SERVICES) for (let b = 1; b <= 5; b++) {
    if (date === "2026-12-25") continue;
    if (date === "2026-12-24" && (s === "19:00" || s === "21:00")) continue;
    slots.push({ id: slotId++, date, service: s, bubble: b, capacity: 8, status: "open" });
  }
}
const bookings = [];
const sessions = new Map();
const active = (b) => b.status === "paid" || b.status === "manual" || (b.status === "hold" && new Date(b.expires_at) > new Date());
const usage = (s) => { const act = bookings.filter((b) => b.slot_id === s.id && active(b)); let used = act.reduce((n, b) => n + b.seats, 0); if (act.some((b) => b.exclusive)) used = Math.max(used, s.capacity); return { slot_id: s.id, date: s.date, service: s.service, bubble: s.bubble, capacity: s.capacity, status: s.status, used, free: s.capacity - used }; };

// Données de démo : quelques résas payées
function seed() {
  const demo = [["2026-11-27", "19:00", 4, 0, "Famille Martin"], ["2026-11-27", "19:00", 2, 1, "Sophie L."], ["2026-11-27", "19:00", 8, 0, "Anniversaire Driss"], ["2026-11-28", "12:00", 2, 0, "Paul & Léa"], ["2026-12-12", "21:00", 6, 0, "Team ARKT"]];
  for (const [date, service, adults, kids, name] of demo) {
    const b = hold({ p_date: date, p_service: service, p_adults: adults, p_kids: kids, p_name: name, p_email: "demo@example.com", p_phone: "0600000000", p_notes: "", p_amount_cents: adults * 3600 + kids * 2400, p_hold_minutes: 30, p_source: "web", p_status: "hold" });
    b.status = "paid"; b.paid_at = new Date().toISOString(); b.stripe_payment_intent = "pi_demo_" + b.id.slice(0, 6); b.stripe_session_id = "cs_demo_" + b.id.slice(0, 6);
  }
}

function hold(a) {
  const seats = a.p_adults + a.p_kids;
  if (seats < 1 || seats > 10) throw Object.assign(new Error("SEATS_OUT_OF_RANGE"), { code: 400 });
  bookings.forEach((b) => { if (b.status === "hold" && new Date(b.expires_at) <= new Date()) b.status = "expired"; });
  const cands = slots.filter((s) => s.date === a.p_date && s.service === a.p_service && s.status === "open").map(usage).filter((u) => seats >= 8 ? u.used === 0 : u.free >= seats).sort((x, y) => x.free - y.free || x.bubble - y.bubble);
  if (!cands.length) throw Object.assign(new Error("NO_CAPACITY"), { code: 400 });
  const u = cands[0];
  const b = { id: randomUUID(), slot_id: u.slot_id, date: a.p_date, service: a.p_service, bubble: u.bubble, adults: a.p_adults, kids: a.p_kids, seats, name: a.p_name, email: a.p_email || null, phone: a.p_phone || null, notes: a.p_notes || null, amount_cents: a.p_amount_cents, status: a.p_status, source: a.p_source, stripe_session_id: null, stripe_payment_intent: null, refund_id: null, cancel_token: randomUUID().replace(/-/g, ""), expires_at: a.p_status === "hold" ? new Date(Date.now() + a.p_hold_minutes * 60000).toISOString() : null, created_at: new Date().toISOString(), paid_at: a.p_status === "manual" ? new Date().toISOString() : null, cancelled_at: null, group_id: null, exclusive: false, manual_paid_at: null, parent_id: null, pennylane_customer_id: null, pennylane_invoice_id: null, pennylane_invoice_number: null, pennylane_status: null, pennylane_invoiced_at: null, pennylane_sent_at: null };
  bookings.push(b); return b;
}

function addSeats(a) {
  const seats = a.p_adults + a.p_kids; if (seats < 1) throw Object.assign(new Error("NO_SEATS"), { code: 400 });
  const parent = bookings.find((b) => b.id === a.p_booking_id);
  if (!parent || !["paid", "manual"].includes(parent.status)) throw Object.assign(new Error("NOT_ACTIVE"), { code: 400 });
  if (parent.group_id) throw Object.assign(new Error("IS_GROUP"), { code: 400 });
  bookings.forEach((b) => { if (b.status === "hold" && new Date(b.expires_at) <= new Date()) b.status = "expired"; });
  const slot = slots.find((s) => s.id === parent.slot_id); if (slot.status !== "open") throw Object.assign(new Error("NO_CAPACITY"), { code: 400 });
  const act = bookings.filter((b) => b.slot_id === slot.id && active(b));
  const fam = act.filter((b) => b.id === parent.id || b.parent_id === parent.id).reduce((n, b) => n + b.seats, 0);
  const others = act.filter((b) => b.id !== parent.id && b.parent_id !== parent.id).reduce((n, b) => n + b.seats, 0);
  if (fam + seats > 10) throw Object.assign(new Error("TOO_MANY"), { code: 400 });
  if (others > 0 && fam + others + seats > slot.capacity) throw Object.assign(new Error("NO_CAPACITY"), { code: 400 });
  const b = { id: randomUUID(), slot_id: slot.id, date: parent.date, service: parent.service, bubble: parent.bubble, adults: a.p_adults, kids: a.p_kids, seats, name: parent.name, email: parent.email, phone: parent.phone, notes: "Complément de la réservation " + parent.id.slice(0, 8).toUpperCase(), amount_cents: a.p_amount_cents, status: "hold", source: "admin", stripe_session_id: null, stripe_payment_intent: null, refund_id: null, cancel_token: randomUUID().replace(/-/g, ""), expires_at: new Date(Date.now() + a.p_hold_minutes * 60000).toISOString(), created_at: new Date().toISOString(), paid_at: null, cancelled_at: null, group_id: null, exclusive: fam + seats >= 8, manual_paid_at: null, parent_id: parent.id, pennylane_customer_id: null, pennylane_invoice_id: null, pennylane_invoice_number: null, pennylane_status: null, pennylane_invoiced_at: null, pennylane_sent_at: null };
  bookings.push(b);
  if (fam + seats >= 8) bookings.forEach((x) => { if (x.id === parent.id || x.parent_id === parent.id) x.exclusive = true; });
  return b;
}

function holdGroup(a) {
  const services = [...new Set(a.p_services || [])].sort();
  if (!services.length) throw Object.assign(new Error("NO_SERVICE"), { code: 400 });
  bookings.forEach((b) => { if (b.status === "hold" && new Date(b.expires_at) <= new Date()) b.status = "expired"; });
  const target = slots.filter((s) => s.date === a.p_date && services.includes(s.service)).sort((x, y) => x.service.localeCompare(y.service) || x.bubble - y.bubble);
  const n = target.length, total = a.p_adults + a.p_kids;
  if (n !== 5 * services.length) throw Object.assign(new Error("NO_CAPACITY"), { code: 400 });
  if (total < n) throw Object.assign(new Error("TOO_FEW"), { code: 400 });
  if (total > 10 * n) throw Object.assign(new Error("TOO_MANY"), { code: 400 });
  if (target.map(usage).some((u) => u.status !== "open" || u.used > 0)) throw Object.assign(new Error("NO_CAPACITY"), { code: 400 });
  const gid = randomUUID(); let remAd = a.p_adults; const out = [];
  target.forEach((s, i) => {
    const seats = Math.floor(total / n) + (i < total % n ? 1 : 0); const ad = Math.min(remAd, seats); remAd -= ad;
    const b = { id: randomUUID(), slot_id: s.id, date: a.p_date, service: s.service, bubble: s.bubble, adults: ad, kids: seats - ad, seats, name: a.p_name, email: a.p_email || null, phone: a.p_phone || null, notes: a.p_notes || null, amount_cents: i === 0 ? a.p_amount_cents : 0, status: a.p_status, source: a.p_source, stripe_session_id: null, stripe_payment_intent: null, refund_id: null, cancel_token: randomUUID().replace(/-/g, ""), expires_at: a.p_status === "hold" ? new Date(Date.now() + a.p_hold_minutes * 60000).toISOString() : null, created_at: new Date().toISOString(), paid_at: a.p_status === "manual" ? new Date().toISOString() : null, cancelled_at: null, group_id: gid, exclusive: true, manual_paid_at: null, parent_id: null, pennylane_customer_id: null, pennylane_invoice_id: null, pennylane_invoice_number: null, pennylane_status: null, pennylane_invoiced_at: null, pennylane_sent_at: null };
    bookings.push(b); out.push(b);
  });
  return out;
}

function parseFilters(qs) {
  const f = [];
  for (const [k, v] of new URLSearchParams(qs)) {
    if (["limit", "order", "select"].includes(k)) continue;
    if (k === "or") { const alts = v.replace(/^\(|\)$/g, "").split(",").map((a) => { const [col, op, ...rest] = a.split("."); const val = rest.join("."); return op === "ilike" ? (r) => new RegExp("^" + val.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*") + "$", "i").test(String(r[col] ?? "")) : (r) => String(r[col]) === val; }); f.push((r) => alts.some((fn) => fn(r))); continue; }
    if (v === "is.null") { f.push((r) => r[k] == null); continue; }
    if (v === "not.is.null") { f.push((r) => r[k] != null); continue; }
    const m = v.match(/^(eq|gt)\.(.*)$/) || v.match(/^(in)\.(.*)$/); if (!m) continue;
    if (m[1] === "gt") { f.push((r) => String(r[k]) > m[2]); continue; }
    f.push(m[1] === "eq" ? (r) => String(r[k]) === m[2] : (r) => m[2].replace(/^\(|\)$/g, "").split(",").includes(String(r[k])));
  }
  return (r) => f.every((fn) => fn(r));
}

async function mockSupabase(url, init) {
  const u = new URL(url); const [, , , table] = u.pathname.split("/"); const method = init?.method || "GET";
  const body = init?.body ? JSON.parse(init.body) : null;
  const ok = (d) => new Response(JSON.stringify(d), { status: 200, headers: { "content-type": "application/json" } });
  const err = (m, code = 400) => new Response(JSON.stringify({ message: m }), { status: code });
  if (table === "rpc") {
    const fn = u.pathname.split("/").pop();
    try {
      if (fn === "rc_hold") return ok(hold(body));
      if (fn === "rc_hold_group") return ok(holdGroup(body));
      if (fn === "rc_add_seats") return ok(addSeats(body));
      if (fn === "rc_availability") {
        return ok(SERVICES.map((s) => { const us = slots.filter((x) => x.date === body.p_date && x.service === s).map(usage); if (!us.length) return null; const open = us.filter((x) => x.status === "open"); const empty = open.filter((x) => x.used === 0).length; return { service: s, free_total: open.reduce((n, x) => n + Math.max(0, x.free), 0), max_group: empty > 0 ? 10 : Math.max(0, ...open.map((x) => x.free)), open_bubbles: open.length, empty_bubbles: empty }; }).filter(Boolean));
      }
      if (fn === "rc_availability_range") {
        const days = {}; slots.filter((s) => s.date >= body.p_from && s.date <= body.p_to).map(usage).forEach((x) => { const d = days[x.date] ||= { date: x.date, free_total: 0, max_group: 0, used_total: 0 }; d.used_total += x.used; if (x.status === "open") { d.free_total += Math.max(0, x.free); d.max_group = x.used === 0 ? 10 : Math.max(d.max_group, x.free); } });
        return ok(Object.values(days));
      }
      if (fn === "rc_day") return ok({ slots: slots.filter((s) => s.date === body.p_date).map(usage), bookings: bookings.filter((b) => b.date === body.p_date && (["paid", "manual", "cancelled"].includes(b.status) || active(b))) });
    } catch (e) { return err(e.message, e.code || 500); }
  }
  const store = table === "rc_bookings" ? bookings : table === "rc_slots" ? slots : table === "rc_slot_usage" ? slots.map(usage) : null;
  if (!store) return err("table inconnue", 404);
  const match = parseFilters(u.search.slice(1));
  if (method === "GET") { let rows = store.filter(match); const ord = u.searchParams.get("order"); if (ord) { const keys = ord.split(",").map((k) => k.split(".")[0]); rows = [...rows].sort((x, y) => { for (const k of keys) { if (x[k] < y[k]) return -1; if (x[k] > y[k]) return 1; } return 0; }); } return ok(rows); }
  if (method === "PATCH") { const rows = store.filter(match); rows.forEach((r) => Object.assign(r, body)); return ok(rows); }
  return err("méthode", 405);
}

async function mockStripe(url, init) {
  const u = new URL(url); const p = new URLSearchParams(init?.body || "");
  const ok = (d) => new Response(JSON.stringify(d), { status: 200, headers: { "content-type": "application/json" } });
  if (u.pathname === "/v1/checkout/sessions" && init.method === "POST") {
    const id = "cs_test_" + randomUUID().replace(/-/g, "").slice(0, 20);
    const s = { id, object: "checkout.session", payment_status: "unpaid", payment_intent: "pi_" + id.slice(8), client_reference_id: p.get("client_reference_id"), success_url: p.get("success_url") };
    sessions.set(id, s);
    return ok({ ...s, url: `${process.env.URL}/__stripe-mock/${id}` });
  }
  const m = u.pathname.match(/^\/v1\/checkout\/sessions\/(.+)$/);
  if (m) return ok(sessions.get(m[1]) || { id: m[1], payment_status: "unpaid" });
  if (u.pathname === "/v1/refunds") return ok({ id: "re_" + randomUUID().slice(0, 8), status: "succeeded", payment_intent: p.get("payment_intent") });
  // Finance : charges issues des réservations payées, frais 1,5 % + 0,25 €, un virement par jour
  if (u.pathname === "/v1/charges") {
    const paid = bookings.filter((b) => b.stripe_payment_intent && (b.status === "paid" || (b.status === "cancelled" && b.refund_id)));
    const seen = new Set();
    const data = paid.filter((b) => !seen.has(b.stripe_payment_intent) && seen.add(b.stripe_payment_intent)).map((b) => {
      const amt = bookings.filter((x) => x.stripe_payment_intent === b.stripe_payment_intent).reduce((n, x) => n + x.amount_cents, 0);
      const fee = Math.round(amt * 0.015 + 25);
      return { id: "ch_" + b.id.slice(0, 8), paid: true, payment_intent: b.stripe_payment_intent, amount: amt, amount_refunded: b.status === "cancelled" ? amt : 0, currency: "eur", created: Math.floor(new Date(b.paid_at || b.created_at).getTime() / 1000), payment_method_details: { type: "card", card: { brand: "visa", last4: "4242" } }, balance_transaction: { fee, net: amt - fee } };
    });
    data.push({ id: "ch_autre", paid: true, payment_intent: "pi_autre", amount: 1500, amount_refunded: 0, currency: "eur", created: Math.floor(Date.now() / 1000), payment_method_details: { type: "card", card: { brand: "mastercard", last4: "1111" } }, balance_transaction: { fee: 48, net: 1452 } });
    return ok({ object: "list", data, has_more: false });
  }
  if (u.pathname === "/v1/payouts") return ok({ object: "list", has_more: false, data: [
    { id: "po_1", amount: 21600, currency: "eur", status: "paid", arrival_date: Math.floor(Date.now() / 1000) - 86400 * 3, created: Math.floor(Date.now() / 1000) - 86400 * 5, method: "standard", description: "STRIPE PAYOUT" },
    { id: "po_2", amount: 7200, currency: "eur", status: "in_transit", arrival_date: Math.floor(Date.now() / 1000) + 86400, created: Math.floor(Date.now() / 1000) - 86400, method: "standard", description: "STRIPE PAYOUT" },
  ] });
  if (u.pathname === "/v1/balance") return ok({ available: [{ currency: "eur", amount: 3600 }], pending: [{ currency: "eur", amount: 14400 }] });
  return new Response(JSON.stringify({ error: { message: "mock: route inconnue " + u.pathname } }), { status: 404 });
}

// Pennylane mock : client, facture (payée au 2e GET), envoi
const plInvoices = new Map();
async function mockPennylane(url, init) {
  const u = new URL(url); const ok = (d) => new Response(JSON.stringify(d), { status: 200, headers: { "content-type": "application/json" } });
  const body = init?.body ? JSON.parse(init.body) : {};
  if (u.pathname.endsWith("/customers") && init?.method === "GET") return ok({ items: [] });
  if (u.pathname.endsWith("/company_customers")) return ok({ id: 4242, name: body.name });
  if (u.pathname.endsWith("/customer_invoices") && init?.method === "POST") {
    const id = 9000 + plInvoices.size; const total = body.invoice_lines.reduce((n, l) => n + Number(l.raw_currency_unit_price) * l.quantity * 1.1, 0);
    const inv = { id, invoice_number: "F2026-" + String(id).padStart(4, "0"), status: "upcoming", paid: false, currency_amount: total.toFixed(2), remaining_amount_with_tax: total.toFixed(2), public_file_url: null, deadline: body.deadline, reads: 0 };
    plInvoices.set(id, inv); return ok(inv);
  }
  const m = u.pathname.match(/\/customer_invoices\/(\d+)(\/send_by_email)?$/);
  if (m) {
    const inv = plInvoices.get(Number(m[1])); if (!inv) return new Response(JSON.stringify({ message: "not found" }), { status: 404 });
    if (m[2]) return ok({ ok: true });
    inv.reads++; if (inv.reads >= 2) { inv.paid = true; inv.status = "paid"; inv.remaining_amount_with_tax = "0.00"; } inv.public_file_url = "https://example.com/" + inv.invoice_number + ".pdf";
    return ok(inv);
  }
  return new Response(JSON.stringify({ message: "mock pennylane: route inconnue " + u.pathname }), { status: 404 });
}

const realFetch = globalThis.fetch;
globalThis.fetch = (url, init) => {
  const s = String(url);
  if (s.startsWith(process.env.SUPABASE_URL)) return mockSupabase(s, init);
  if (s.startsWith("https://api.stripe.com")) return mockStripe(s, init);
  if (s.startsWith("https://app.pennylane.com")) return mockPennylane(s, init);
  return realFetch(url, init);
};

seed();

// ---------- Serveur HTTP ----------
const MIME = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".webp": "image/webp", ".ico": "image/x-icon" };
const fns = {};
for (const n of ["rc-availability", "rc-checkout", "rc-webhook", "rc-booking", "rc-admin", "rc-finance", "rc-pennylane-sync", "rc-reconcile"]) fns[n] = (await import(`../netlify/functions/${n}.mjs`)).handler;

http.createServer(async (req, res) => {
  const url = new URL(req.url, process.env.URL);
  let raw = ""; for await (const c of req) raw += c;

  // Page Stripe simulée : bouton payer -> webhook signé -> success_url
  const sm = url.pathname.match(/^\/__stripe-mock\/(.+)$/);
  if (sm) {
    const s = sessions.get(sm[1]);
    if (!s) { res.writeHead(404); return res.end("session inconnue"); }
    if (url.searchParams.get("pay")) {
      s.payment_status = "paid";
      if (url.searchParams.get("silent")) { res.writeHead(302, { Location: "/" }); return res.end(); } // paiement Stripe sans webhook
      if (url.searchParams.get("late")) bookings.filter((b) => b.stripe_session_id === s.id).forEach((b) => { b.status = "expired"; }); // simule un hold expiré avant le webhook
      const payload = JSON.stringify({ id: "evt_" + randomUUID().slice(0, 8), type: "checkout.session.completed", data: { object: s } });
      const t = Math.floor(Date.now() / 1000); const sig = createHmac("sha256", process.env.STRIPE_WEBHOOK_SECRET).update(`${t}.${payload}`).digest("hex");
      const r = await fns["rc-webhook"]({ httpMethod: "POST", headers: { "stripe-signature": `t=${t},v1=${sig}` }, body: payload });
      console.log("webhook ->", r.statusCode, r.body);
      res.writeHead(302, { Location: s.success_url.replace("{CHECKOUT_SESSION_ID}", s.id) }); return res.end();
    }
    if (url.searchParams.get("expire")) {
      const payload = JSON.stringify({ id: "evt_x", type: "checkout.session.expired", data: { object: s } });
      const t = Math.floor(Date.now() / 1000); const sig = createHmac("sha256", process.env.STRIPE_WEBHOOK_SECRET).update(`${t}.${payload}`).digest("hex");
      await fns["rc-webhook"]({ httpMethod: "POST", headers: { "stripe-signature": `t=${t},v1=${sig}` }, body: payload });
      res.writeHead(302, { Location: "/?cancelled=1" }); return res.end();
    }
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    return res.end(`<!doctype html><body style="font-family:sans-serif;padding:40px;max-width:480px;margin:auto"><h2>Stripe Checkout (simulé)</h2><p>Session ${s.id}</p><p><a href="?pay=1" style="display:inline-block;padding:14px 22px;background:#635bff;color:#fff;border-radius:8px;text-decoration:none">Payer</a> &nbsp; <a href="?expire=1">Abandonner (expire la session)</a></p></body>`);
  }

  const fm = url.pathname.match(/^\/\.netlify\/functions\/([\w-]+)$/);
  if (fm && fns[fm[1]]) {
    const headers = Object.fromEntries(Object.entries(req.headers).map(([k, v]) => [k.toLowerCase(), v]));
    const r = await fns[fm[1]]({ httpMethod: req.method, headers, queryStringParameters: Object.fromEntries(url.searchParams), body: raw, isBase64Encoded: false });
    res.writeHead(r.statusCode, r.headers || {}); return res.end(r.body);
  }

  // Statique
  let file = path.join(PUBLIC, decodeURIComponent(url.pathname));
  try { if ((await stat(file)).isDirectory()) file = path.join(file, "index.html"); } catch {}
  try {
    const data = await readFile(file);
    res.writeHead(200, { "content-type": MIME[path.extname(file)] || "application/octet-stream" }); res.end(data);
  } catch { res.writeHead(404); res.end("404"); }
}).listen(8788, () => console.log("Raclette Club dev : http://localhost:8788/  (admin : mot de passe « " + process.env.RC_ADMIN_PASSWORD + " »)"));
