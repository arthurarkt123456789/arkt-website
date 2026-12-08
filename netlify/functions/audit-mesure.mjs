// Mesure de consultation des mini-audits : /audit/{slug}/
// POST /api/audit-mesure { slug, sid, t, max, parts, clics, mobile, ref, humain, fin }
//
// Une visite = un chargement de page. Son identifiant (sid) est tiré au hasard dans le navigateur
// et n'est écrit nulle part : aucun cookie, aucun stockage local chez le visiteur.
// L'adresse IP n'est pas conservée. Elle sert à deux choses, au moment de la requête :
// la ville approchée fournie par Netlify, et une empreinte de 3 caractères qui rapproche deux visites.
//
// Stockage : Netlify Blobs, une clé par visite.
// Alertes : e-mail via Resend, à l'adresse de la variable d'environnement AUDIT_NOTIFY_EMAIL.
// Sans cette variable, les visites sont enregistrées et aucun mail ne part.
// Hors production (aperçus de PR), rien n'est envoyé : le mail qui serait parti est renvoyé dans la réponse.
import { getStore } from "@netlify/blobs";
import { createHash } from "node:crypto";
import AUDITS from "./audit-data.generated.json";

export const config = { path: "/api/audit-mesure" };

const FROM = process.env.AUDIT_NOTIFY_FROM || "ARKT Conseil <noreply@arkt-conseil.com>";
const PROD_HOSTS = new Set(["arkt-conseil.com", "www.arkt-conseil.com"]);
const ROBOT = /bot|crawl|spider|preview|scan|monitor|headless|lighthouse|facebookexternalhit|slurp|curl|wget|python|okhttp|googleimageproxy|safelinks/i;

/* parties de la page, dans l'ordre de lecture */
export const PARTIES = [
  ["intro", "Titre et mot d'introduction"],
  ["projet", "Le projet annoncé"],
  ["lecture", "Notre lecture"],
  ["freins", "Les freins"],
  ["echeance", "L'échéance"],
  ["ambition", "Notre ambition"],
  ["proposition", "Notre proposition"],
  ["arkt", "Présentation du cabinet"],
  ["projets", "Projets accompagnés"],
  ["rdv", "Bandeau de rendez-vous"],
  ["signature", "Signature"],
];
const CLES = PARTIES.map(([k]) => k);
const LIBELLE = Object.fromEntries(PARTIES);
const CLICS = [
  ["rdv", "Prendre rendez-vous"],
  ["tous", "Voir tous les projets"],
  ["carrousel", "Flèches des carrousels"],
  ["contact", "Mail ou téléphone de la signature"],
];

const SEUIL_BILAN = 15;   /* secondes de lecture avant un premier bilan */
const ECART_BILAN = 60;   /* secondes de lecture en plus avant un nouveau bilan */
const QUOTA_HEURE = 12;   /* mails par audit et par heure */

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const borne = (n, min, max) => Math.min(max, Math.max(min, Math.round(Number(n) || 0)));
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

export function duree(s) {
  const m = Math.floor(s / 60), r = s % 60;
  return m ? `${m} min ${String(r).padStart(2, "0")}` : `${r} s`;
}
const quand = (iso) => new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }).format(new Date(iso)).replace(":", "h");

/* Fusionne un envoi du navigateur dans la fiche de la visite. Les compteurs ne reculent jamais. */
export function fusionner(prev, d, meta) {
  const v = prev || {
    slug: meta.slug, sid: meta.sid, debut: meta.now, duree: 0, profondeur: 0, parties: [],
    clics: {}, mobile: !!d.mobile, ville: meta.ville || "", pays: meta.pays || "", visiteur: meta.visiteur,
    ref: String(d.ref || "").replace(/[^a-z0-9.-]/gi, "").slice(0, 60), humain: false, alerte: null, bilan: null,
  };
  v.maj = meta.now;
  v.duree = Math.max(v.duree, borne(d.t, 0, 7200));
  v.profondeur = Math.max(v.profondeur, borne(d.max, 0, 100));
  const vues = new Set([...v.parties, ...(Array.isArray(d.parts) ? d.parts : []).filter((k) => CLES.includes(k))]);
  v.parties = CLES.filter((k) => vues.has(k));
  for (const [k] of CLICS) v.clics[k] = Math.max(v.clics[k] || 0, borne(d.clics?.[k], 0, 99));
  v.humain = v.humain || !!d.humain;
  return v;
}

/* Décide du mail à envoyer après cet envoi : "ouverture", "bilan" ou rien. */
export function decider(v, fin) {
  if (!v.alerte) return "ouverture";
  if (!fin || v.duree < SEUIL_BILAN) return null;
  if (!v.bilan) return "bilan";
  if (v.duree - v.bilan.duree >= ECART_BILAN) return "bilan";
  if ((v.clics.rdv || 0) > (v.bilan.rdv || 0)) return "bilan";
  return null;
}

export function composer(type, v, audit, rang, site) {
  const societe = audit.societe || v.slug;
  const lien = `${site}/audit/${v.slug}/`;
  const lieu = [v.ville, v.pays].filter(Boolean).join(", ") || "inconnu";
  const derniere = v.parties.length ? LIBELLE[v.parties[v.parties.length - 1]] : LIBELLE.intro;
  const clics = CLICS.filter(([k]) => v.clics[k]).map(([k, l]) => `${l} : ${v.clics[k]}`);
  const lignes = type === "ouverture"
    ? [
        ["Heure", quand(v.debut)],
        ["Lieu approché", `${lieu} (d'après l'adresse IP)`],
        ["Appareil", v.mobile ? "mobile" : "ordinateur"],
        ["Provenance", v.ref || "lien direct"],
        ["Visite", `n° ${rang} de cette page · visiteur ${v.visiteur}`],
      ]
    : [
        ["Lecture active", duree(v.duree)],
        ["Dernière partie atteinte", `${derniere} (${v.profondeur} % de la page)`],
        ["Parties vues", v.parties.map((k) => LIBELLE[k]).join(", ") || LIBELLE.intro],
        ["Clics", clics.join(" · ") || "aucun"],
        ["Début", quand(v.debut)],
        ["Lieu approché", `${lieu} (d'après l'adresse IP)`],
        ["Appareil", v.mobile ? "mobile" : "ordinateur"],
        ["Visite", `n° ${rang} de cette page · visiteur ${v.visiteur}`],
      ];
  const titre = type === "ouverture" ? `L'audit ${societe} vient d'être ouvert` : `Audit ${societe} : visite de ${duree(v.duree)}`;
  const subject = type === "ouverture" ? `[ARKT] Audit ${societe} : ouverture` : `[ARKT] Audit ${societe} : visite de ${duree(v.duree)}${v.clics.rdv ? ", clic sur Prendre rendez-vous" : ""}`;
  const html = `
<div style="font-family:sans-serif;max-width:620px;margin:0 auto;color:#15140F">
  <h2 style="margin:0 0 4px">${esc(titre)}</h2>
  <p style="margin:0 0 18px;color:#666"><a href="${lien}?moi">${lien}</a></p>
  <table style="width:100%;border-collapse:collapse;font-size:14px">
    ${lignes.map(([a, b]) => `<tr><td style="padding:8px 12px 8px 0;border-bottom:1px solid #eee;color:#666;white-space:nowrap;vertical-align:top">${esc(a)}</td><td style="padding:8px 0;border-bottom:1px solid #eee">${esc(b)}</td></tr>`).join("")}
  </table>
  <p style="font-size:12px;color:#888;margin-top:20px">${v.humain ? "Le visiteur a fait défiler ou touché la page." : "Aucune interaction relevée à ce stade : la page est restée ouverte sans défilement."}</p>
</div>`;
  return { subject, html };
}

/* Cœur de la fonction, sans dépendance à Netlify : le stockage et l'envoi sont injectés. */
export async function traiter(d, meta, store, envoyer) {
  const audit = AUDITS[meta.slug];
  const prefixe = `${meta.test ? "test/" : ""}${meta.slug}/`;
  const cle = `${prefixe}${meta.sid}`;
  const v = fusionner(await store.get(cle, { type: "json" }), d, meta);
  const type = decider(v, !!d.fin);
  let mail = null, envoye = false;

  if (type) {
    const { blobs } = await store.list({ prefix: prefixe });
    const rang = blobs.some((b) => b.key === cle) ? blobs.length : blobs.length + 1;
    mail = composer(type, v, audit, rang, meta.site);
    /* la fiche est marquée avant l'envoi : deux requêtes simultanées ne produisent qu'un mail */
    if (type === "ouverture") v.alerte = meta.now;
    else v.bilan = { at: meta.now, duree: v.duree, rdv: v.clics.rdv || 0 };
  }
  await store.setJSON(cle, v);

  if (mail && !meta.test) {
    const creneau = `quota/${meta.slug}/${meta.now.slice(0, 13)}`;
    const deja = Number(await store.get(creneau, { type: "text" })) || 0;
    if (deja < QUOTA_HEURE) {
      await store.set(creneau, String(deja + 1));
      envoye = await envoyer(mail);
    }
  }
  return { ok: true, type, envoye, ...(meta.test && mail ? { test: true, mail } : {}) };
}

export default async (req, context) => {
  if (req.method !== "POST") return new Response("Method Not Allowed", { status: 405 });

  let d;
  try { d = JSON.parse((await req.text()).slice(0, 4000)); } catch { return new Response("Bad Request", { status: 400 }); }

  const slug = String(d.slug || ""), sid = String(d.sid || "");
  if (!AUDITS[slug] || !/^[a-z0-9]{8,24}$/.test(sid)) return json(404, { ok: false });

  const ua = req.headers.get("user-agent") || "";
  if (ROBOT.test(ua)) return json(200, { ok: true, ignore: "robot" });

  const url = new URL(req.url);
  const ip = context?.ip || req.headers.get("x-nf-client-connection-ip") || "";
  const meta = {
    slug, sid,
    now: new Date().toISOString(),
    site: url.origin,
    test: !PROD_HOSTS.has(url.hostname),
    ville: context?.geo?.city || "",
    pays: context?.geo?.country?.name || "",
    visiteur: createHash("sha256").update(`${ip}|${ua}|${slug}`).digest("hex").slice(0, 3),
  };

  const envoyer = async ({ subject, html }) => {
    const apiKey = process.env.RESEND_API_KEY;
    const dest = process.env.AUDIT_NOTIFY_EMAIL;
    if (!apiKey || !dest) { console.error("audit-mesure : RESEND_API_KEY ou AUDIT_NOTIFY_EMAIL manquante, aucun mail envoyé"); return false; }
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to: dest.split(",").map((s) => s.trim()).filter(Boolean), subject, html }),
    });
    if (!res.ok) console.error("Resend error (audit-mesure)", res.status, await res.text());
    return res.ok;
  };

  try {
    const store = getStore({ name: "audit-mesure", consistency: "strong" });
    return json(200, await traiter(d, meta, store, envoyer));
  } catch (e) {
    console.error("audit-mesure", e);
    return json(500, { ok: false });
  }
};
