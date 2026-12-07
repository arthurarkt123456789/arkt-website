/* Pages /audit/{slug}/ : mini-audits de prospection, générés depuis content/audit/{slug}.json.
   Le bloc audit prend les couleurs de l'entreprise auditée. Le reste de la page garde celles d'ARKT.
   Pages sans code d'accès, jamais indexées (meta robots + en-tête Netlify), sans page d'index. */

import ARKT from '../arkt/data.js';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const LS = new RegExp('[' + String.fromCharCode(0x2028, 0x2029) + ']', 'g');
const safeJson = (o) => JSON.stringify(o).replace(/</g, '\\u003c').replace(LS, '');
const hex = (s, fallback) => (/^#[0-9a-fA-F]{6}$/.test(s || '') ? s : fallback);
const fmtDate = (s) => new Date(`${s}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

const SITE = 'https://arkt-conseil.com';
const MAIL = 'arthur@arkt-conseil.com';

export const MENTION_DEFAUT =
  "Ce mini-audit a été réalisé avec les informations dont nous disposons. Rien ne vaut un échange pour comprendre vos problématiques réelles et vos objectifs de croissance pour l'avenir.";

const allProjects = () => [...(ARKT.featured || []), ...(ARKT.grid || [])];

/* Lien de prise de rendez-vous : URL Calendly des réglages, avec le slug de l'audit en paramètre de suivi.
   Sans URL renseignée, le bouton ouvre un mail. */
function rdvHref(audit, reglages) {
  const url = (audit.rdv_url || reglages?.rdv_url || '').trim();
  if (/^https:\/\//.test(url)) {
    const u = new URL(url);
    u.searchParams.set('utm_source', 'audit');
    u.searchParams.set('utm_campaign', audit.slug);
    return u.toString();
  }
  return `mailto:${MAIL}?subject=${encodeURIComponent(`Rendez-vous · mini-audit ${audit.societe}`)}`;
}

export function auditHtml(audit, reglages = {}) {
  const c = audit.couleurs || {};
  const prim = hex(c.primaire, '#15140F');
  const ink = hex(c.texte, '#15140F');
  const fond = hex(c.fond, '#FFFFFF');
  const clair = hex(c.clair, '#F3F1EA');
  const rdv = rdvHref(audit, reglages);
  const isCalendly = /^https:\/\/calendly\.com\//.test(rdv);
  const date = fmtDate(audit.date);
  const arthur = (ARKT.team || []).find((t) => t.name === 'Arthur Barret') || {};
  const projects = allProjects();

  const constats = (audit.constats || []).map((k, i) => `
      <article class="k">
        <header class="k-head">
          <span class="k-num">${String(i + 1).padStart(2, '0')}</span>
          <span class="k-poste">${esc(k.poste)}</span>
          <h2 class="k-title">${esc(k.titre)}</h2>
        </header>
        <div class="k-body">
          <div class="k-col k-faits">
            <h3>Ce que nous avons relevé</h3>
            <ul>${(k.faits || []).map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
            ${k.capture ? `
            <figure class="k-fig">
              <img src="${esc(k.capture.src)}" alt="${esc(k.capture.alt || '')}" loading="lazy" />
              <figcaption>${esc(k.capture.legende || '')}</figcaption>
            </figure>` : ''}
          </div>
          <div class="k-col k-side">
            <div class="k-box">
              <h3>Ce que cela vous coûte</h3>
              <p>${esc(k.cout)}</p>
            </div>
            <div class="k-box k-box-do">
              <h3>Ce que nous ferions</h3>
              <p>${esc(k.action)}</p>
            </div>
          </div>
        </div>
      </article>`).join('');

  const plan = (audit.plan || []).map((p) => `
        <div class="plan-col">
          <span class="plan-when">${esc(p.periode)}</span>
          <ul>${(p.actions || []).map((a) => `<li>${esc(a)}</li>`).join('')}</ul>
        </div>`).join('');

  const refs = (audit.projets || []).map((r) => {
    const p = projects.find((x) => x.id === r.id);
    if (!p) { console.warn(`⚠ audit ${audit.slug} : projet "${r.id}" introuvable dans arkt/data.js`); return ''; }
    return `
        <li class="ref">
          <span class="ref-logo">${p.logo ? `<img src="/${esc(p.logo)}" alt="" loading="lazy" />` : ''}</span>
          <span class="ref-name"><strong>${esc(p.name)}</strong><em>${esc(r.secteur || p.tag || '')}</em></span>
          <span class="ref-phrase">${esc(r.phrase)}</span>
        </li>`;
  }).join('');

  const tous = projects.map((p) => `<li><strong>${esc(p.name)}</strong><span>${esc(p.tag || '')}</span></li>`).join('');

  /* Mot d'introduction d'Arthur : un paragraphe par ligne vide. */
  const intro = String(audit.intro || '').split(/\n\s*\n/).map((t) => t.trim()).filter(Boolean).map((t) => `<p>${esc(t)}</p>`).join('\n          ');

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Mini-audit · ${esc(audit.societe)} · ARKT</title>
  <meta name="robots" content="noindex, nofollow, noarchive" />
  <meta name="referrer" content="strict-origin-when-cross-origin" />
  <meta name="theme-color" content="#15140F" />
  <link rel="icon" type="image/png" href="/arkt/logo-mark.png" />
  <link rel="preload" href="/fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="preload" href="/fonts/big-shoulders-display-latin.woff2" as="font" type="font/woff2" crossorigin />
  <style>
    @font-face { font-family: "Inter"; src: url("/fonts/inter-latin.woff2") format("woff2"); font-weight: 100 900; font-style: normal; font-display: swap; }
    @font-face { font-family: "Big Shoulders Display"; src: url("/fonts/big-shoulders-display-latin.woff2") format("woff2"); font-weight: 100 900; font-style: normal; font-display: swap; }
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    :root {
      --ink: #15140F; --paper: #F3F1EA; --accent: #F2533F; --dim: #6E6A5F;
      --on-dark: #F3F1EA; --on-dark-dim: rgba(243,241,234,.64); --line: rgba(21,20,15,.12); --line-d: rgba(243,241,234,.16);
      --sans: "Inter", system-ui, -apple-system, "Segoe UI", sans-serif; --display: "Big Shoulders Display", "Inter", sans-serif;
      /* couleurs de l'entreprise auditée */
      --c-prim: ${prim}; --c-ink: ${ink}; --c-fond: ${fond}; --c-clair: ${clair};
      --pad: clamp(20px, 5vw, 72px); --max: 1120px;
    }
    html { -webkit-text-size-adjust: 100%; scroll-behavior: smooth; }
    body { background: var(--ink); color: var(--ink); font-family: var(--sans); font-size: 16px; line-height: 1.55; -webkit-font-smoothing: antialiased; }
    img { max-width: 100%; display: block; }
    a { color: inherit; }
    .wrap { max-width: var(--max); margin: 0 auto; padding: 0 var(--pad); }

    /* barre ARKT */
    .top { position: sticky; top: 0; z-index: 20; background: rgba(21,20,15,.94); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); border-bottom: 1px solid var(--line-d); }
    .top-in { display: flex; align-items: center; justify-content: space-between; gap: 16px; height: 62px; max-width: calc(var(--max) + 2 * var(--pad)); margin: 0 auto; padding: 0 var(--pad); }
    .top img { height: 28px; }
    .top-label { color: var(--on-dark-dim); font-size: 13.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .btn { display: inline-flex; align-items: center; gap: 10px; padding: 13px 24px; border-radius: 999px; font-weight: 600; font-size: 15px; text-decoration: none; border: 0; cursor: pointer; font-family: inherit; transition: transform .2s, opacity .2s; white-space: nowrap; }
    .btn:hover { transform: translateY(-1px); opacity: .92; }
    .btn:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
    .btn-accent { background: var(--accent); color: #fff; }
    .btn-small { padding: 9px 18px; font-size: 13px; }
    .btn-prim { background: var(--c-prim); color: #fff; }

    /* bloc audit : couleurs de l'entreprise */
    .audit { background: var(--c-fond); color: var(--c-ink); padding: clamp(48px, 9vh, 104px) 0 clamp(48px, 8vh, 96px); }
    .a-title { font-size: clamp(36px, 6.4vw, 76px); line-height: 1.02; letter-spacing: -.025em; font-weight: 700; color: var(--c-prim); max-width: 16ch; }
    .a-note { margin-top: 28px; max-width: 60ch; font-size: clamp(17px, 1.6vw, 20px); }
    .a-note p + p { margin-top: 14px; }
    .a-sign { display: flex; align-items: center; gap: 14px; margin-top: 26px; font-size: 15px; line-height: 1.35; }
    .a-sign img { width: 52px; height: 52px; border-radius: 50%; object-fit: cover; object-position: 50% 20%; flex: none; }
    .a-sign strong { display: block; font-weight: 600; }
    .a-sign em { font-style: normal; opacity: .66; }
    .a-rule { height: 3px; width: 64px; background: var(--c-prim); margin-top: 36px; }

    .k { border-top: 1px solid color-mix(in srgb, var(--c-ink) 14%, transparent); padding: clamp(32px, 5vh, 56px) 0; }
    .k:first-of-type { margin-top: clamp(40px, 6vh, 72px); }
    .k-head { display: grid; grid-template-columns: auto 1fr; column-gap: 20px; row-gap: 8px; align-items: baseline; }
    .k-num { grid-row: span 2; font-size: clamp(40px, 5vw, 64px); font-weight: 700; line-height: .9; color: var(--c-prim); font-variant-numeric: tabular-nums; letter-spacing: -.03em; }
    .k-poste { font-size: 15px; font-weight: 600; color: var(--c-prim); }
    .k-title { font-size: clamp(22px, 2.6vw, 32px); line-height: 1.15; letter-spacing: -.015em; font-weight: 700; }
    .k-body { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); gap: clamp(24px, 4vw, 56px); margin-top: 28px; }
    .k h3 { font-size: 14px; font-weight: 600; opacity: .66; margin-bottom: 10px; }
    .k-faits ul { list-style: none; display: grid; gap: 12px; }
    .k-faits li { padding-left: 20px; position: relative; }
    .k-faits li::before { content: ""; position: absolute; left: 0; top: .68em; width: 8px; height: 2px; background: var(--c-prim); }
    .k-fig { margin-top: 24px; border: 1px solid color-mix(in srgb, var(--c-ink) 14%, transparent); border-radius: 10px; overflow: hidden; background: #fff; }
    .k-fig figcaption { font-size: 12.5px; padding: 10px 14px; background: var(--c-clair); opacity: .9; }
    .k-side { display: grid; gap: 16px; align-content: start; }
    .k-box { background: var(--c-clair); border-radius: 12px; padding: 22px 24px; }
    .k-box-do { background: var(--c-prim); color: #fff; }
    .k-box-do h3 { opacity: .78; }

    .due { border-top: 1px solid color-mix(in srgb, var(--c-ink) 14%, transparent); padding: clamp(32px, 5vh, 56px) 0; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr); gap: clamp(20px, 4vw, 56px); align-items: start; }
    .due h2 { font-size: clamp(26px, 3.4vw, 44px); line-height: 1.05; letter-spacing: -.02em; color: var(--c-prim); font-weight: 700; }
    .due p { font-size: 17px; max-width: 56ch; }

    .plan { background: var(--c-clair); border-radius: 16px; padding: clamp(24px, 4vw, 44px); }
    .plan > h2 { font-size: clamp(22px, 2.6vw, 30px); letter-spacing: -.015em; font-weight: 700; }
    .plan > p { margin-top: 8px; max-width: 62ch; }
    .plan-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; margin-top: 28px; }
    .plan-col { background: var(--c-fond); border-radius: 12px; padding: 20px 22px; border-top: 3px solid var(--c-prim); }
    .plan-when { font-size: 15px; font-weight: 700; color: var(--c-prim); }
    .plan-col ul { list-style: none; margin-top: 12px; display: grid; gap: 10px; font-size: 15px; }

    .mention { margin-top: clamp(28px, 4vh, 44px); font-size: 15px; font-style: italic; max-width: 70ch; opacity: .78; }
    .a-cta { margin-top: 28px; display: flex; flex-wrap: wrap; align-items: center; gap: 14px 22px; }
    .a-cta small { font-size: 13px; opacity: .66; }

    /* blocs ARKT */
    .hello { background: var(--ink); color: var(--on-dark); padding: clamp(56px, 10vh, 112px) 0; }
    .hello-in { display: grid; grid-template-columns: minmax(0, 300px) minmax(0, 1fr); gap: clamp(28px, 5vw, 72px); align-items: center; }
    .hello-photo { border-radius: 14px; overflow: hidden; aspect-ratio: 4 / 5; background: #1F1E18; }
    .hello-photo img { width: 100%; height: 100%; object-fit: cover; }
    .eyebrow { display: flex; align-items: center; gap: 10px; font-size: 11px; letter-spacing: .22em; text-transform: uppercase; color: var(--on-dark-dim); margin-bottom: 18px; }
    .eyebrow::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: var(--accent); flex: none; }
    .display { font-family: var(--display); font-weight: 800; text-transform: uppercase; line-height: .94; letter-spacing: -.005em; }
    .hello h2 { font-size: clamp(40px, 6.4vw, 84px); }
    .hello h2 em { font-style: normal; color: var(--accent); }
    .hello p { margin-top: 20px; font-size: 17px; color: var(--on-dark-dim); max-width: 56ch; }
    .hello p strong { color: var(--on-dark); font-weight: 500; }

    .refs { background: var(--paper); color: var(--ink); padding: clamp(56px, 10vh, 112px) 0; }
    .refs .eyebrow { color: var(--dim); }
    .refs h2 { font-size: clamp(36px, 5.4vw, 68px); }
    .ref-list { list-style: none; margin-top: clamp(28px, 4vh, 44px); border-top: 1px solid var(--line); }
    .ref { display: grid; grid-template-columns: 64px minmax(0, 260px) minmax(0, 1fr); gap: 20px; align-items: center; padding: 22px 0; border-bottom: 1px solid var(--line); }
    .ref-logo { width: 64px; height: 64px; border-radius: 12px; overflow: hidden; background: #fff; display: block; }
    .ref-logo img { width: 100%; height: 100%; object-fit: cover; }
    .ref-name strong { display: block; font-family: var(--display); font-weight: 800; text-transform: uppercase; font-size: 26px; line-height: 1; }
    .ref-name em { display: block; font-style: normal; font-size: 13px; color: var(--dim); margin-top: 6px; }
    .ref-phrase { font-size: 17px; }
    .all { margin-top: 28px; }
    .all summary { list-style: none; cursor: pointer; display: inline-flex; align-items: center; gap: 10px; font-weight: 600; font-size: 15px; padding: 13px 24px; border-radius: 999px; border: 1px solid var(--ink); transition: background .2s, color .2s; }
    .all summary::-webkit-details-marker { display: none; }
    .all summary::after { content: "+"; font-size: 18px; line-height: 1; }
    .all[open] summary::after { content: "−"; }
    .all summary:hover { background: var(--ink); color: var(--paper); }
    .all summary:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
    .all-list { list-style: none; margin-top: 24px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0 28px; }
    .all-list li { padding: 12px 0; border-bottom: 1px solid var(--line); }
    .all-list strong { display: block; font-size: 15px; font-weight: 600; }
    .all-list span { display: block; font-size: 12.5px; color: var(--dim); margin-top: 2px; }
    .all-site { display: inline-block; margin-top: 20px; font-size: 14px; color: var(--dim); }

    .rdv { background: var(--accent); color: #fff; padding: clamp(56px, 10vh, 112px) 0; }
    .rdv-in { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: 28px; }
    .rdv h2 { font-size: clamp(40px, 6.4vw, 88px); max-width: 14ch; }
    .rdv p { margin-top: 16px; font-size: 18px; max-width: 46ch; }
    .btn-dark { background: var(--ink); color: var(--on-dark); padding: 18px 32px; font-size: 17px; }

    .foot { background: var(--ink); color: var(--on-dark-dim); font-size: 12.5px; padding: 28px 0; }
    .foot-in { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 10px 24px; }
    .foot a { text-decoration: none; }
    .foot a:hover { color: var(--on-dark); }

    @media (max-width: 860px) {
      .top-label { display: none; }
      .k-body, .due, .hello-in { grid-template-columns: minmax(0, 1fr); }
      .plan-grid { grid-template-columns: minmax(0, 1fr); }
      .hello-photo { max-width: 240px; }
      .ref { grid-template-columns: 56px minmax(0, 1fr); }
      .ref-logo { width: 56px; height: 56px; }
      .ref-phrase { grid-column: 1 / -1; }
      .all-list { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    @media (max-width: 480px) { .all-list { grid-template-columns: minmax(0, 1fr); } }
    @media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } .btn { transition: none; } }
    @media print { .top, .rdv .btn, .a-cta .btn { display: none; } body { background: #fff; } }
  </style>
</head>
<body>
  <header class="top">
    <div class="top-in">
      <a href="${SITE}/" aria-label="ARKT Conseil"><img src="/arkt/logo-arkt.png" alt="ARKT Conseil" /></a>
      <span class="top-label">Mini-audit ${esc(audit.societe)}</span>
      <a class="btn btn-accent btn-small" href="${esc(rdv)}" data-rdv>Prendre rendez-vous</a>
    </div>
  </header>

  <main>
    <section class="audit">
      <div class="wrap">
        <h1 class="a-title">${esc(audit.titre)}</h1>
        <div class="a-note">
          ${intro}
          <p class="a-sign">
            ${arthur.img ? `<img src="/${esc(arthur.img)}" alt="" />` : ''}
            <span><strong>Arthur Barret</strong><em>Fondateur d'ARKT · ${esc(date)}</em></span>
          </p>
        </div>
        <div class="a-rule"></div>
        ${constats}
        ${audit.echeance ? `
        <div class="due">
          <h2>${esc(audit.echeance.titre)}</h2>
          <p>${esc(audit.echeance.texte)}</p>
        </div>` : ''}
        ${plan ? `
        <div class="plan">
          <h2>Les 90 premiers jours</h2>
          <p>Ce que nous engagerions si nous prenions en charge votre direction marketing.</p>
          <div class="plan-grid">${plan}
          </div>
        </div>` : ''}
        <p class="mention">${esc(audit.mention || MENTION_DEFAUT)}</p>
        <div class="a-cta">
          <a class="btn btn-prim" href="${esc(rdv)}" data-rdv>Prendre rendez-vous</a>
          <small>Sources : ${esc(audit.site || '')}, pages LinkedIn et Facebook publiques, registre du commerce.</small>
        </div>
      </div>
    </section>

    <section class="hello">
      <div class="wrap hello-in">
        <div class="hello-photo">${arthur.img ? `<img src="/${esc(arthur.img)}" alt="Arthur Barret" loading="lazy" />` : ''}</div>
        <div>
          <p class="eyebrow">ARKT Conseil · Marseille</p>
          <h2 class="display">Bonjour, je suis Arthur, <em>fondateur d'ARKT.</em></h2>
          <p><strong>ARKT est un cabinet de conseil en stratégie de marque.</strong> Nous prenons en charge la direction marketing de PME : un cap, des prestataires coordonnés, un point de pilotage chaque mois.</p>
          <p>Avant ARKT : plus de dix ans à la tête de directions marketing et commerciales, dont Vestiaire Collective et Selency. Cofondateur de La Meulerie.</p>
        </div>
      </div>
    </section>

    <section class="refs">
      <div class="wrap">
        <p class="eyebrow">Références</p>
        <h2 class="display">J'ai déjà accompagné</h2>
        <ul class="ref-list">${refs}
        </ul>
        <details class="all">
          <summary>Voir tous les projets</summary>
          <ul class="all-list">${tous}</ul>
          <a class="all-site" href="${SITE}/#projets">Le détail de chaque projet sur arkt-conseil.com</a>
        </details>
      </div>
    </section>

    <section class="rdv" id="rdv">
      <div class="wrap rdv-in">
        <div>
          <h2 class="display">Parlons de ${esc(audit.societe)}.</h2>
          <p>Un échange pour confronter ces constats à votre réalité et à vos objectifs.</p>
        </div>
        <a class="btn btn-dark" href="${esc(rdv)}" data-rdv>Prendre rendez-vous</a>
      </div>
    </section>
  </main>

  <footer class="foot">
    <div class="wrap foot-in">
      <span>ARKT Conseil · 14 square Belsunce, 13001 Marseille · <a href="mailto:${MAIL}">${MAIL}</a></span>
      <span>Page privée, non référencée.</span>
    </div>
  </footer>
${isCalendly ? `
  <script>
  /* Calendly : chargé au clic seulement, ouverture en fenêtre sur la page.
     La fenêtre s'ouvre une fois la feuille de style chargée : sans elle, la page saute en bas. */
  (function(){
    var url=${safeJson(rdv)},state=0,prets=0;
    function show(){
      var y=window.scrollY;
      window.Calendly.initPopupWidget({url:url});
      window.scrollTo({top:y,left:0,behavior:'instant'});
    }
    function pret(){ if(++prets===2){ show(); } }
    function open(e){
      e.preventDefault();
      if(window.Calendly && prets>=2){ show(); return; }
      if(state){ return; }
      state=1;
      var l=document.createElement('link'); l.rel='stylesheet'; l.href='https://assets.calendly.com/assets/external/widget.css';
      l.onload=pret; l.onerror=pret;
      var s=document.createElement('script'); s.src='https://assets.calendly.com/assets/external/widget.js'; s.async=true;
      s.onload=pret; s.onerror=function(){ window.location.href=url; };
      document.head.appendChild(l); document.head.appendChild(s);
    }
    document.querySelectorAll('[data-rdv]').forEach(function(a){ a.addEventListener('click',open); });
  })();
  </script>` : ''}
</body>
</html>`;
}
