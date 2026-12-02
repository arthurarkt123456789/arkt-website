// Toutes les heures : rapproche les blocages expirés avec Stripe. Un paiement validé à la limite de la session
// peut arriver sur une résa déjà expirée ; Stripe fait foi et confirmPaidBooking réactive la résa (ou alerte).
// À la demande : GET /.netlify/functions/rc-booking?reconcile=7 (jours), lecture Stripe seule, idempotent, compteurs seulement.
import { json, sbSelect, stripe, confirmPaidBooking } from "../lib/rc.mjs";

export async function reconcileExpired(days = 3, max = 200) {
  const since = new Date(Date.now() - days * 86400000).toISOString();
  const rows = await sbSelect("rc_bookings", `status=eq.expired&stripe_session_id=not.is.null&created_at=gt.${encodeURIComponent(since)}&order=created_at.desc&limit=${max}`);
  const out = { checked: 0, reactivated: [], paid_no_room: [], errors: 0 };
  for (const b of rows) {
    out.checked++;
    try {
      const s = await stripe("GET", `/checkout/sessions/${encodeURIComponent(b.stripe_session_id)}`);
      if (s.payment_status !== "paid") continue;
      const r = await confirmPaidBooking(s.id, s.payment_intent);
      (r.transitioned ? out.reactivated : out.paid_no_room).push({ ref: b.id.slice(0, 8).toUpperCase(), date: b.date, service: b.service, seats: b.seats, amount_cents: b.amount_cents, email: b.email, payment_intent: s.payment_intent });
    } catch (e) { out.errors++; console.error("reconcile", b.id, e.message); }
  }
  console.log(`reconcile: ${out.checked} expirée(s) vérifiée(s), ${out.reactivated.length} réactivée(s), ${out.paid_no_room.length} payée(s) sans place, ${out.errors} erreur(s)`);
  return out;
}

export const handler = async (event) => {
  const days = Math.min(30, Math.max(1, Number(event?.queryStringParameters?.days) || 3));
  const out = await reconcileExpired(days);
  return json(200, out, { "Cache-Control": "no-store" });
};
