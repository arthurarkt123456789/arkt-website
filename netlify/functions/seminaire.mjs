// Quiz live du séminaire La Meulerie : arkt-conseil.com/meulerieseminaire
// GET  /api/seminaire              -> état public (téléphones)
// GET  /api/seminaire?k=CLE        -> état présentateur (joueurs, réponses), déclenche la révélation auto
// POST /api/seminaire {op:"join", name}             -> { pid }
// POST /api/seminaire {op:"answer", pid, q, c}      -> { ok }
// POST /api/seminaire {op:"start"|"next"|"prev"|"reveal"|"end"|"reset", k}  (présentateur)
//
// Stockage : Netlify Blobs. Joueurs et réponses sont encodés dans le nom des clés
// (une clé par joueur, une clé par réponse) : aucune écriture concurrente sur une même clé.
import { getStore } from "@netlify/blobs";
import { createHash, randomUUID } from "node:crypto";

export const config = { path: "/api/seminaire" };

const HOST_HASH = "36275b974b52cd9a80172e5fe7320843b52b0528b12dc757922a0dff2bdcb9b1";
const TIME_LIMIT_MS = 30000;

const QUESTIONS = [
  { q: "Combien de tickets les 4 boutiques ont-elles encaissés sur l’exercice ?",
    o: ["58 000", "160 000", "107 654"], a: 2,
    f: "107 654 tickets, soit 295 clients par jour en moyenne." },
  { q: "D’où vient le Mothais-sur-Feuille ?",
    o: ["Savoie", "Poitou", "Normandie", "De la feuille"], a: 1,
    f: "Du Poitou. Un chèvre affiné sur une feuille de châtaignier, AOP depuis juin 2026." },
  { q: "Quel produit fait le plus gros chiffre d’affaires du réseau ?",
    o: ["Le grilled cheese", "La raclette de Savoie", "Le comté 20 mois"], a: 0,
    f: "Le grilled cheese, n°1 du classement." },
  { q: "Le grilled cheese Tupac est une recette signée par quel chef ?",
    o: ["Gérald Passédat", "Ludovic Turac", "Alexandre Mazzia", "Tupac Shakur"], a: 1,
    f: "Ludovic Turac, chef marseillais. Une recette signature de La Meulerie." },
  { q: "Menu baguette ou menu grilled : lequel s’est le plus vendu ?",
    o: ["Menu grilled", "Menu baguette", "Match nul"], a: 1,
    f: "10 313 menus baguette contre 7 910 menus grilled." },
  { q: "Quelle est la raclette la plus chère au kilo ?",
    o: ["Nature au lait cru", "Trois poivres", "Fumée (Brézain)", "Ail des ours"], a: 2,
    f: "La fumée (Brézain) : 34 € le kilo. Poivres et ail des ours 32 €, nature 28 €." },
  { q: "Quelle boutique fait le plus gros chiffre d’affaires ?",
    o: ["Davso", "Malmousque", "République", "Endoume"], a: 0,
    f: "Davso : 663 k€ HT sur l’exercice." },
  { q: "Combien de personnes ont demandé à ouvrir leur Meulerie cette année ?",
    o: ["120", "300", "550"], a: 2,
    f: "550 demandes. Deux contrats signés : Aix et Toulouse." },
];

const store = () => getStore({ name: "meulerie-seminaire", consistency: "strong" });
const json = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const isHost = (k) => typeof k === "string" && createHash("sha256").update(k).digest("hex") === HOST_HASH;

const freshState = () => ({ game: randomUUID().slice(0, 8), phase: "lobby", q: -1, startedAt: 0, scores: {}, reveal: null, reveals: {}, pts: {}, endedAt: 0 });
// Une partie terminée depuis plus de 15 min est remplacée par une nouvelle à la première lecture.
const STALE_END_MS = 15 * 60 * 1000;

async function getState(s) {
  let st = await s.get("state", { type: "json" });
  const stale = st && st.phase === "end" && (!st.endedAt || Date.now() - st.endedAt > STALE_END_MS);
  if (!st || stale) { st = freshState(); await s.setJSON("state", st); }
  st.reveals ||= {}; st.pts ||= {};
  return st;
}

async function listPlayers(s, game) {
  const { blobs } = await s.list({ prefix: `p/${game}/` });
  return blobs.map((b) => {
    const [pid, name] = b.key.slice(`p/${game}/`.length).split("__");
    return { pid, name: decodeURIComponent(name || "") };
  });
}

async function listAnswers(s, game, q) {
  const { blobs } = await s.list({ prefix: `a/${game}/${q}/` });
  const seen = new Map();
  for (const b of blobs) {
    const [pid, c, ms] = b.key.slice(`a/${game}/${q}/`.length).split("__");
    const rec = { pid, c: Number(c), ms: Number(ms) };
    if (!seen.has(pid) || seen.get(pid).ms > rec.ms) seen.set(pid, rec);
  }
  return [...seen.values()];
}

function publicQuestion(st) {
  if (st.q < 0 || st.q >= QUESTIONS.length) return null;
  const { q, o } = QUESTIONS[st.q];
  return { index: st.q, total: QUESTIONS.length, text: q, options: o };
}

function leaderboard(st) {
  return Object.entries(st.scores)
    .map(([pid, v]) => ({ pid, name: v.name, total: v.total }))
    .sort((a, b) => b.total - a.total);
}

// Points calculés par question puis totalisés : révéler deux fois la même question ne compte pas double.
async function doReveal(s, st) {
  const Q = QUESTIONS[st.q];
  const players = await listPlayers(s, st.game);
  const answers = await listAnswers(s, st.game, st.q);
  const dist = Q.o.map(() => 0);
  const names = Object.fromEntries(players.map((p) => [p.pid, p.name]));
  const pts = {};
  for (const a of answers) {
    if (a.c >= 0 && a.c < dist.length) dist[a.c]++;
    if (a.c === Q.a) pts[a.pid] = 500 + Math.round(500 * Math.max(0, 1 - a.ms / TIME_LIMIT_MS));
  }
  st.pts[st.q] = pts;
  const scores = {};
  for (const p of players) scores[p.pid] = { name: p.name, total: 0, last: 0 };
  for (const [q, byPid] of Object.entries(st.pts)) {
    for (const [pid, v] of Object.entries(byPid)) {
      const sc = scores[pid] || (scores[pid] = { name: names[pid] || st.scores[pid]?.name || "?", total: 0, last: 0 });
      sc.total += v;
      if (Number(q) === st.q) sc.last = v;
    }
  }
  st.scores = scores;
  st.phase = "reveal";
  st.reveal = { correct: Q.a, dist, fact: Q.f, answered: answers.length };
  st.reveals[st.q] = st.reveal;
  await s.setJSON("state", st);
  return st;
}

async function clearAnswers(s, game, q) {
  const { blobs } = await s.list({ prefix: `a/${game}/${q}/` });
  await Promise.all(blobs.map((b) => s.delete(b.key)));
}

export default async (req) => {
  const s = store();
  const url = new URL(req.url);

  if (req.method === "GET") {
    let st = await getState(s);
    const base = {
      game: st.game, phase: st.phase, q: st.q, startedAt: st.startedAt, now: Date.now(),
      timeLimit: TIME_LIMIT_MS, question: publicQuestion(st), reveal: st.reveal,
      scores: st.phase === "reveal" || st.phase === "end" ? st.scores : undefined,
      leaderboard: st.phase === "end" || st.phase === "reveal" ? leaderboard(st).slice(0, 10) : undefined,
      totalQuestions: QUESTIONS.length,
    };
    if (!isHost(url.searchParams.get("k"))) return json(200, base);

    const players = await listPlayers(s, st.game);
    let answered = 0;
    if (st.phase === "question") {
      answered = (await listAnswers(s, st.game, st.q)).length;
      const timeUp = Date.now() - st.startedAt > TIME_LIMIT_MS + 1500;
      if ((players.length > 0 && answered >= players.length) || timeUp) {
        st = await doReveal(s, st);
        return json(200, { ...base, phase: st.phase, reveal: st.reveal, scores: st.scores, leaderboard: leaderboard(st).slice(0, 10), players, answered });
      }
    }
    return json(200, { ...base, players, answered, fullLeaderboard: leaderboard(st) });
  }

  if (req.method !== "POST") return json(405, { error: "Method Not Allowed" });
  let body;
  try { body = await req.json(); } catch { return json(400, { error: "JSON invalide" }); }
  const st = await getState(s);

  if (body.op === "join") {
    const name = String(body.name || "").trim().replace(/\s+/g, " ").slice(0, 24);
    if (!name) return json(400, { error: "Prénom manquant" });
    const pid = randomUUID().slice(0, 8);
    await s.set(`p/${st.game}/${pid}__${encodeURIComponent(name)}`, "1");
    return json(200, { pid, game: st.game, name });
  }

  if (body.op === "answer") {
    const pid = String(body.pid || "").replace(/[^a-z0-9-]/gi, "").slice(0, 12);
    const q = Number(body.q), c = Number(body.c);
    if (!pid || st.phase !== "question" || q !== st.q) return json(409, { error: "Trop tard" });
    if (!Number.isInteger(c) || c < 0 || c >= QUESTIONS[q].o.length) return json(400, { error: "Réponse invalide" });
    const ms = Date.now() - st.startedAt;
    if (ms > TIME_LIMIT_MS + 1000) return json(409, { error: "Temps écoulé" });
    const { blobs } = await s.list({ prefix: `a/${st.game}/${q}/${pid}__` });
    if (blobs.length) return json(200, { ok: true, already: true });
    await s.set(`a/${st.game}/${q}/${pid}__${c}__${ms}`, "1");
    return json(200, { ok: true });
  }

  if (!isHost(body.k)) return json(403, { error: "Accès présentateur requis" });

  if (body.op === "reset") { const n = freshState(); await s.setJSON("state", n); return json(200, n); }
  if (body.op === "reveal" && st.phase === "question") return json(200, await doReveal(s, st));
  if (body.op === "start" || body.op === "next") {
    if (st.phase === "question") return json(200, await doReveal(s, st));
    if (st.phase === "end") return json(200, st);
    if (st.q + 1 >= QUESTIONS.length) { st.phase = "end"; st.endedAt = Date.now(); await s.setJSON("state", st); return json(200, st); }
    st.q += 1;
    if (st.reveals[st.q]) { st.phase = "reveal"; st.reveal = st.reveals[st.q]; await s.setJSON("state", st); return json(200, st); }
    await clearAnswers(s, st.game, st.q);
    st.phase = "question"; st.startedAt = Date.now(); st.reveal = null;
    await s.setJSON("state", st);
    return json(200, st);
  }
  // Retour arrière : réaffiche la correction de la question précédente, sans rien recompter.
  if (body.op === "prev") {
    if (st.phase === "end") { st.phase = "reveal"; st.reveal = st.reveals[st.q]; st.endedAt = 0; await s.setJSON("state", st); return json(200, st); }
    if (st.phase === "question") delete st.pts[st.q];
    if (st.q <= 0) return json(200, { ...st, atStart: true });
    st.q -= 1; st.phase = "reveal"; st.reveal = st.reveals[st.q] || null;
    if (!st.reveal) return json(200, await doReveal(s, st));
    await s.setJSON("state", st);
    return json(200, st);
  }
  if (body.op === "end") { st.phase = "end"; st.endedAt = Date.now(); await s.setJSON("state", st); return json(200, st); }
  return json(400, { error: "Opération inconnue" });
};
