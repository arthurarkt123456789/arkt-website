// Demandes de visite et offres : arkt-conseil.com/labourdette
// POST /api/labourdette { motif, nom, email, tel, montant, message, langue, site }
// Envoi par Resend (RESEND_API_KEY). "site" est un champ piège, invisible pour les visiteurs.
export const config = { path: "/api/labourdette" };

const DEST = "arthur@arkt-conseil.com";
const FROM = "Labourdette <noreply@arkt-conseil.com>";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const net = (s, max) => String(s ?? "").replace(/[\u0000-\u0008\u000b-\u001f]/g, " ").trim().slice(0, max);
const rep = (status, body) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

export default async (req) => {
  if (req.method !== "POST") return rep(405, { ok: false });
  let d;
  try { d = await req.json(); } catch { return rep(400, { ok: false }); }
  if (!d || typeof d !== "object") return rep(400, { ok: false });
  if (d.site) return rep(200, { ok: true });

  const nom = net(d.nom, 120).replace(/\s+/g, " "), email = net(d.email, 200), tel = net(d.tel, 40), message = net(d.message, 4000);
  const offre = d.motif === "offre";
  const montant = offre ? String(d.montant ?? "").replace(/\D/g, "").slice(0, 10) : "";
  if (!nom || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) || (offre && !montant)) return rep(422, { ok: false });

  const cle = process.env.RESEND_API_KEY;
  if (!cle) { console.error("RESEND_API_KEY manquante"); return rep(503, { ok: false }); }

  const euros = montant ? `${Number(montant).toLocaleString("fr-FR")} €` : "";
  const sujet = offre ? `Labourdette : offre à ${euros}, ${nom}` : `Labourdette : demande de visite, ${nom}`;
  const lignes = [["Demande", offre ? "Offre" : "Visite"], ["Montant", euros], ["Nom", nom], ["E-mail", email], ["Téléphone", tel], ["Langue", d.langue === "en" ? "anglais" : "français"], ["Message", message]].filter(([, v]) => v);
  const html = `<div style="font-family:sans-serif;max-width:600px;line-height:1.5">${lignes.map(([k, v]) => `<p style="margin:0 0 12px"><strong>${k}</strong><br>${esc(v).replace(/\n/g, "<br>")}</p>`).join("")}</div>`;
  const text = lignes.map(([k, v]) => `${k} : ${v}`).join("\n");

  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${cle}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [DEST], reply_to: email, subject: sujet, html, text }),
    });
    if (!r.ok) { console.error("Resend", r.status, (await r.text()).slice(0, 300)); return rep(502, { ok: false }); }
  } catch (e) { console.error("Resend", e?.message); return rep(502, { ok: false }); }
  return rep(200, { ok: true });
};
