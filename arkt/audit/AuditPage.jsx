/* ARKT · page de mini-audit de prospection /audit/[slug]
   Toute la page est aux couleurs d'ARKT.
   Les projets sont montrés avec les mêmes carrousels que l'accueil et les pages devis. */
import React, { useCallback, useEffect, useRef, useState } from "react";
import ARKT from "../data.js";
import { ProjectDetail, GridProjects } from "../sections-projects.jsx";
import { LangProvider } from "../lang.jsx";
import { Arrow } from "../sections-top.jsx";

export const MENTION_DEFAUT =
  "Ce mini-audit a été réalisé avec les informations dont nous disposons. Rien ne vaut un échange pour comprendre vos problématiques réelles et vos objectifs de croissance pour l'avenir.";

const SITE = "https://arkt-conseil.com";
const MAIL = ARKT.email;
const PORTRAIT = "/arkt/images/arthur-barret-portrait.jpg";
const PORTRAIT_CARRE = "/arkt/images/arthur-barret-portrait-carre.jpg";
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

const ALL_PROJECTS = [...(ARKT.featured || []), ...(ARKT.grid || [])];
const asset = (p) => (p ? (p.startsWith("/") || p.startsWith("http") ? p : `/${p}`) : null);

/* date ISO -> « 7 décembre 2026 », identique au rendu serveur et au navigateur */
function fmtDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ""));
  if (!m) return "";
  const j = Number(m[3]);
  return `${j === 1 ? "1er" : j} ${MOIS[Number(m[2]) - 1]} ${m[1]}`;
}

/* même mise en forme que les pages devis : capsule 30/70 avec rail d'images */
function getProjectForDetail(id) {
  const p = ALL_PROJECTS.find((x) => x.id === id);
  if (!p) return null;
  const slides = (p.panels || []).filter((x) => x.kind !== "intro").map((s) => ({
    ...s,
    src: s.src ? asset(s.src) : undefined,
    poster: s.poster ? asset(s.poster) : undefined,
  }));
  const firstImg = slides.find((x) => x.kind === "media" && x.src);
  return {
    id: p.id, name: p.name, year: p.year, short: p.tag,
    logo: asset(p.logo || (firstImg ? firstImg.src : null)),
    slides, body: p.claim, alwaysOpen: true,
  };
}

/* Lien de prise de rendez-vous : URL Calendly des réglages, avec le slug de l'audit en paramètre de suivi.
   Sans URL renseignée, le bouton ouvre un mail. */
export function rdvHref(audit, reglages) {
  const url = String(audit.rdv_url || reglages?.rdv_url || "").trim();
  if (/^https:\/\//.test(url)) {
    const sep = url.includes("?") ? "&" : "?";
    return `${url}${sep}utm_source=audit&utm_campaign=${encodeURIComponent(audit.slug || "")}`;
  }
  return `mailto:${MAIL}?subject=${encodeURIComponent(`Rendez-vous · mini-audit ${audit.societe}`)}`;
}

/* Calendly : chargé au clic seulement, ouverture en fenêtre sur la page.
   La fenêtre s'ouvre une fois la feuille de style chargée : sans elle, la page saute en bas. */
function useRdv(url) {
  const etat = useRef({ lance: false, prets: 0 });
  return useCallback((e) => {
    if (!/^https:\/\/calendly\.com\//.test(url)) return;
    e.preventDefault();
    const s = etat.current;
    const show = () => {
      const y = window.scrollY;
      window.Calendly.initPopupWidget({ url });
      window.scrollTo({ top: y, left: 0, behavior: "instant" });
    };
    if (window.Calendly && s.prets >= 2) { show(); return; }
    if (s.lance) return;
    s.lance = true;
    const pret = () => { if (++s.prets === 2) show(); };
    const l = document.createElement("link");
    l.rel = "stylesheet"; l.href = "https://assets.calendly.com/assets/external/widget.css";
    l.onload = pret; l.onerror = pret;
    const sc = document.createElement("script");
    sc.src = "https://assets.calendly.com/assets/external/widget.js"; sc.async = true;
    sc.onload = pret; sc.onerror = () => { window.location.href = url; };
    document.head.appendChild(l); document.head.appendChild(sc);
  }, [url]);
}

function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll(".au-reveal");
    if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("in")); return; }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }),
      { rootMargin: "0px 0px -6% 0px", threshold: 0.06 }
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);
}

/* typographie française : espaces insécables avant : ; ? ! % € », après «, et dans les nombres */
const NB = "\u00a0", FINE = "\u202f";
const typo = (t) => String(t ?? "")
  .replace(/(\d) (?=\d{3}(?!\d))/g, `$1${FINE}`)
  .replace(/ ([:;?!»%€])/g, `${NB}$1`)
  .replace(/(\d) (M€|k€|ans?\b|pages\b|pharmaciens\b)/g, `$1${NB}$2`)
  .replace(/« /g, `«${NB}`);
/* Mesure de consultation : durée de lecture active, parties atteintes, clics.
   Aucun cookie, aucun identifiant conservé chez le visiteur : la visite porte un numéro tiré au hasard,
   gardé en mémoire le temps de la page. Les envois partent vers /api/audit-mesure.
   Ouvrir la page avec ?moi exclut ce navigateur des mesures (réglage local, pour l'équipe ARKT). */
function useMesure(slug) {
  useEffect(() => {
    try {
      if (new URLSearchParams(window.location.search).has("moi")) window.localStorage.setItem("arkt_interne", "1");
      if (window.localStorage.getItem("arkt_interne") === "1") return undefined;
    } catch (e) { /* stockage indisponible : la mesure continue */ }
    if (navigator.webdriver) return undefined;

    const sid = Array.from({ length: 12 }, () => "abcdefghijklmnopqrstuvwxyz0123456789"[Math.floor(Math.random() * 36)]).join("");
    const etat = { t: 0, max: 0, parts: new Set(["intro"]), clics: {}, humain: false };
    let activite = Date.now(), commence = false, dernier = 0, finEnvoyee = -1;

    /* une partie est atteinte dès que son haut passe les trois quarts de l'écran, même en défilement rapide */
    const reperes = [...document.querySelectorAll("[data-m-part]")];
    const voir = () => {
      const seuil = window.innerHeight * 0.75;
      reperes.forEach((el) => { if (el.getBoundingClientRect().top < seuil) etat.parts.add(el.getAttribute("data-m-part")); });
    };

    const envoyer = (fin) => {
      if (!commence) return;
      if (fin && finEnvoyee === etat.t) return; /* fermeture : visibilitychange et pagehide arrivent ensemble */
      if (fin) finEnvoyee = etat.t;
      dernier = etat.t;
      voir();
      const corps = JSON.stringify({
        slug, sid, t: etat.t, max: etat.max, parts: [...etat.parts], clics: etat.clics,
        mobile: window.innerWidth < 860, humain: etat.humain, fin: !!fin,
        ref: (document.referrer.match(/^https?:\/\/([^/]+)/) || [])[1] || "",
      });
      const ok = navigator.sendBeacon && navigator.sendBeacon("/api/audit-mesure", new Blob([corps], { type: "application/json" }));
      if (!ok) fetch("/api/audit-mesure", { method: "POST", body: corps, keepalive: true, headers: { "content-type": "application/json" } }).catch(() => {});
    };

    /* une seconde compte si l'onglet est visible et si le visiteur a bougé dans la dernière minute */
    const horloge = setInterval(() => {
      if (document.visibilityState !== "visible" || Date.now() - activite > 60000) return;
      etat.t += 1;
      if (!commence && etat.t >= (etat.humain ? 3 : 8)) { commence = true; envoyer(false); }
      else if (commence && etat.t - dernier >= 15) envoyer(false);
    }, 1000);

    const bouge = () => { activite = Date.now(); etat.humain = true; };
    const defile = () => {
      bouge();
      voir();
      const h = document.documentElement.scrollHeight;
      etat.max = Math.max(etat.max, Math.min(100, Math.round(((window.scrollY + window.innerHeight) / h) * 100)));
    };
    const clic = (e) => {
      bouge();
      const cible = e.target.closest && (e.target.closest("[data-m]") || e.target.closest(".pcarr"));
      if (!cible) return;
      const k = cible.getAttribute("data-m") || "carrousel";
      etat.clics[k] = (etat.clics[k] || 0) + 1;
      if (k === "rdv") { commence = true; envoyer(false); }
    };
    const cache = () => { if (document.visibilityState === "hidden") envoyer(true); };
    const quitte = () => envoyer(true);

    window.addEventListener("scroll", defile, { passive: true });
    window.addEventListener("pointerdown", bouge, { passive: true });
    window.addEventListener("keydown", bouge);
    document.addEventListener("click", clic, true);
    document.addEventListener("visibilitychange", cache);
    window.addEventListener("pagehide", quitte);
    return () => {
      clearInterval(horloge);
      window.removeEventListener("scroll", defile);
      window.removeEventListener("pointerdown", bouge);
      window.removeEventListener("keydown", bouge);
      document.removeEventListener("click", clic, true);
      document.removeEventListener("visibilitychange", cache);
      window.removeEventListener("pagehide", quitte);
    };
  }, [slug]);
}

const paras = (t) => String(t || "").split(/\n\s*\n/).map((x) => typo(x.trim())).filter(Boolean);

function Partie({ n, titre, cle, children, className = "" }) {
  return (
    <section className={`au-part au-reveal ${className}`} data-m-part={cle}>
      <header className="au-part-head">
        <span className="au-part-n" aria-hidden="true">{n}</span>
        <h2 className="au-part-title">{titre}</h2>
      </header>
      {children}
    </section>
  );
}

export default function AuditPage({ audit, reglages = {} }) {
  const a = audit;
  const rdv = rdvHref(a, reglages);
  const ouvrirRdv = useRdv(rdv);
  const [tous, setTous] = useState(false);
  useReveal();
  useMesure(a.slug);

  const projets = (a.projets || []).map((p) => getProjectForDetail(typeof p === "string" ? p : p.id)).filter(Boolean).slice(0, 3);
  const equipe = (ARKT.team || []).map((m) => (m.name === "Arthur Barret" ? { ...m, img: PORTRAIT_CARRE } : { ...m, img: asset(m.img) }));
  const total = ALL_PROJECTS.length;
  /* signature de fin de page : coordonnées lues dans content/audit/_reglages.json */
  const sig = { nom: "Arthur Barret", role: "Fondateur d'ARKT", email: MAIL, ...(reglages.signature || {}) };
  const telHref = sig.telephone ? "tel:" + String(sig.telephone).replace(/[^\d+]/g, "").replace(/^0/, "+33") : null;
  let n = 0;

  const lienRdv = (className) => (
    <a className={className} href={rdv} onClick={ouvrirRdv} data-m="rdv">
      <span>Prendre rendez-vous</span>
      <span className="au-btn-arr" aria-hidden="true"><Arrow size={14} /></span>
    </a>
  );
  /* pastilles de logos dans le bouton « Voir tous les projets » */
  const logos = (ARKT.clients || []).slice(0, 5).map((c) => asset(c.logo));

  return (
    <div className="au">
      <header className="au-top">
        <div className="au-top-in">
          <a href={`${SITE}/`} className="au-brand" aria-label="ARKT Conseil"><img src="/arkt/logo-arkt.png" alt="ARKT Conseil" /></a>
          <span className="au-top-label">Mini-audit {a.societe}</span>
          {lienRdv("au-btn au-btn-accent au-btn-small")}
        </div>
      </header>

      <main>
        {/* ---------- AUDIT ---------- */}
        <section className="au-audit">
          <div className="au-wrap">
            <h1 className="au-title">{typo(a.titre)}</h1>
            <div className="au-note">
              {paras(a.intro).map((t, i) => <p key={i}>{t}</p>)}
              <p className="au-sign">
                <img src={PORTRAIT_CARRE} alt="" />
                <span><strong>Arthur Barret</strong><em>Fondateur d'ARKT · {fmtDate(a.date)}</em></span>
              </p>
            </div>

            {a.projet && (
              <Partie n={++n} cle="projet" titre={typo(a.projet.titre)}>
                {a.projet.texte && <p className="au-lead">{typo(a.projet.texte)}</p>}
                {a.projet.ambition && <p className="au-cap">{typo(a.projet.ambition)}</p>}
                <div className="au-cards au-cards-4">
                  {(a.projet.leviers || []).map((l) => (
                    <article key={l.titre} className="au-card">
                      <h3>{typo(l.titre)}</h3>
                      <p>{typo(l.texte)}</p>
                    </article>
                  ))}
                </div>
                {a.projet.constante && (
                  <div className="au-const">
                    <h3>{typo(a.projet.constante.titre)}</h3>
                    <p>{typo(a.projet.constante.texte)}</p>
                  </div>
                )}
                {a.projet.source && <p className="au-src">{typo(a.projet.source)}</p>}
              </Partie>
            )}

            {a.lecture && (
              <Partie n={++n} cle="lecture" titre={typo(a.lecture.titre)}>
                <p className="au-these">{typo(a.lecture.these)}</p>
                {a.lecture.actifs?.length > 0 && (
                  <>
                    <h3 className="au-sub">{typo(a.lecture.actifs_titre || "Ce sur quoi construire")}</h3>
                    <div className="au-cards au-cards-4 au-cards-line">
                      {a.lecture.actifs.map((x) => (
                        <article key={x.titre} className="au-card">
                          <h3>{typo(x.titre)}</h3>
                          <p>{typo(x.texte)}</p>
                        </article>
                      ))}
                    </div>
                  </>
                )}
              </Partie>
            )}

            {a.freins?.length > 0 && (
              <Partie n={++n} cle="freins" titre={typo(a.freins_titre || "Les freins")}>
                {a.freins.map((f, i) => (
                  <article key={f.titre} className="au-frein">
                    <header className="au-frein-head">
                      <span className="au-frein-poste">Frein {i + 1} · {f.poste}</span>
                      <h3 className="au-frein-title">{typo(f.titre)}</h3>
                    </header>
                    <div className="au-frein-body">
                      <div className="au-frein-faits">
                        <h4>Ce que nous observons</h4>
                        <ul>{(f.faits || []).map((t) => <li key={t}>{typo(t)}</li>)}</ul>
                        {f.capture && (
                          <figure className="au-fig">
                            <img src={f.capture.src} alt={f.capture.alt || ""} loading="lazy" />
                            <figcaption>{typo(f.capture.legende)}</figcaption>
                          </figure>
                        )}
                      </div>
                      <div className="au-frein-side">
                        <div className="au-box">
                          <h4>Ce que cela freine</h4>
                          <p>{typo(f.freine)}</p>
                        </div>
                        <div className="au-box au-box-q">
                          <h4>La question à trancher</h4>
                          <p>{typo(f.question)}</p>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </Partie>
            )}
          </div>

          {/* ---------- l'échéance : pièce centrale ---------- */}
          {a.echeance && (
            <div className="au-wrap">
              <section className="au-cent au-reveal" data-m-part="echeance">
                <div className="au-cent-years" aria-hidden="true">
                  <span>{a.echeance.de}</span>
                  <i><b>{typo(a.echeance.duree)}</b></i>
                  <span>{a.echeance.a}</span>
                </div>
                <div className="au-cent-main">
                  <div>
                    <h2 className="au-cent-title">{typo(a.echeance.titre)}</h2>
                    {a.echeance.chapeau && <p className="au-cent-chapeau">{typo(a.echeance.chapeau)}</p>}
                  </div>
                  <div className="au-cent-text">{paras(a.echeance.texte).map((t, i) => <p key={i}>{t}</p>)}</div>
                </div>
                {a.echeance.portees?.length > 0 && (
                  <>
                    <h3 className="au-cent-sub">{typo(a.echeance.portees_titre)}</h3>
                    <div className="au-cent-cards">
                      {a.echeance.portees.map((p) => (
                        <article key={p.titre}>
                          <h4>{typo(p.titre)}</h4>
                          <p>{typo(p.texte)}</p>
                        </article>
                      ))}
                    </div>
                  </>
                )}
                {a.echeance.jalons?.length > 0 && (
                  <ol className="au-jalons">
                    {a.echeance.jalons.map((j) => <li key={j.an}><strong>{j.an}</strong><span>{typo(j.texte)}</span></li>)}
                  </ol>
                )}
              </section>
            </div>
          )}

          <div className="au-wrap">
            {a.ambition && (
              <Partie n={++n} cle="ambition" titre={typo(a.ambition.titre)} className="au-part-noline">
                <p className="au-these">{typo(a.ambition.texte)}</p>
              </Partie>
            )}

            {/* la proposition : direction marketing externalisée, en titre de partie */}
            {a.proposition && (
              <Partie n={++n} cle="proposition" titre={typo(a.proposition.titre)}>
                {a.proposition.texte && <p className="au-cap au-cap-wide">{typo(a.proposition.texte)}</p>}
                {a.proposition.inclus?.length > 0 && (
                  <>
                    <h3 className="au-sub">{typo(a.proposition.inclus_titre || "Ce que cela comprend")}</h3>
                    <ul className="au-inclus">
                      {a.proposition.inclus.map((t) => <li key={t}>{typo(t)}</li>)}
                    </ul>
                  </>
                )}
                {a.proposition.phases?.length > 0 && (
                  <>
                    <h3 className="au-sub">{typo(a.proposition.phases_titre || "Les étapes")}</h3>
                    <div className="au-phases">
                      {a.proposition.phases.map((p, i) => (
                        <article key={p.offre} className="au-phase">
                          <div className="au-phase-top">
                            <span className="au-phase-n">{i + 1}</span>
                            <span className="au-phase-when">{typo(p.quand)}</span>
                          </div>
                          <h4 className="au-phase-offre">{p.offre}</h4>
                          <p className="au-phase-title">{typo(p.titre)}</p>
                          <ul>{(p.actions || []).map((t) => <li key={t}>{typo(t)}</li>)}</ul>
                        </article>
                      ))}
                    </div>
                  </>
                )}
              </Partie>
            )}

            {a.aparte && <p className="au-aparte">{typo(a.aparte)}</p>}
            <p className="au-mention">{typo(a.mention || MENTION_DEFAUT)}</p>
            <div className="au-cta">
              {lienRdv("au-btn au-btn-prim")}
              {a.sources && <small>Sources{NB}: {typo(a.sources)}</small>}
            </div>
          </div>
        </section>

        {/* ---------- ARKT ---------- */}
        <section className="au-hello" data-m-part="arkt">
          <div className="au-wrap">
            <div className="au-hello-in">
              <div className="au-hello-photo au-reveal"><img src={PORTRAIT} alt="Arthur Barret" loading="lazy" /></div>
              <div className="au-reveal">
                <h2 className="au-display">Bonjour, je suis Arthur, <em>fondateur d'ARKT.</em></h2>
                <p className="au-hello-tag">Conseil en stratégie de marque. Direction marketing externalisée.</p>
                <p><strong>ARKT est un cabinet de conseil en stratégie de marque, à Marseille.</strong> Nous clarifions le positionnement des entreprises qui changent de dimension. Puis nous devenons leur direction marketing externalisée{NB}: un cap, des prestataires coordonnés, un point de pilotage chaque mois.</p>
                <p>Avant ARKT : plus de dix ans à la tête de directions marketing et commerciales, dont Vestiaire Collective et Selency. Cofondateur de La Meulerie.</p>
              </div>
            </div>
            <div className="au-team au-reveal">
              <h3 className="au-team-title">Une équipe de {equipe.length} personnes</h3>
              <ul className="au-team-list">
                {equipe.map((m) => (
                  <li key={m.name}>
                    <img src={m.img} alt="" loading="lazy" />
                    <span><strong>{m.name}</strong><em>{m.role}</em></span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="au-refs" data-m-part="projets">
          <div className="au-wrap">
            <div className="au-refs-head au-reveal">
              <h2 className="au-display">Nous avons accompagné</h2>
            </div>
            <div className="au-refs-stack">
              {projets.map((proj) => (
                <div key={proj.id} className="au-ref-full au-reveal">
                  <ProjectDetail proj={proj} onClose={() => {}} />
                </div>
              ))}
            </div>
            <div className="au-all">
              <button type="button" className={"au-all-btn" + (tous ? " open" : "")} aria-expanded={tous} onClick={() => setTous((v) => !v)} data-m="tous">
                <span className="au-all-logos" aria-hidden="true">
                  {logos.map((src) => <img key={src} src={src} alt="" loading="lazy" />)}
                </span>
                <span className="au-all-label">Voir tous les projets</span>
                <span className="au-all-count">{total}</span>
                <span className="au-all-plus" aria-hidden="true"><i /><i /></span>
              </button>
              {tous && (
                <div className="au-all-grid">
                  <LangProvider><GridProjects /></LangProvider>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="au-rdv" data-m-part="rdv">
          <div className="au-wrap au-rdv-in">
            <div>
              <h2 className="au-display">Parlons de {a.societe}.</h2>
              <p>Trente minutes pour confronter cette lecture à votre réalité et à vos objectifs.</p>
            </div>
            {lienRdv("au-btn au-btn-dark")}
          </div>
        </section>
      </main>

      <footer className="au-foot">
        <div className="au-wrap">
          <div className="au-signature" data-m-part="signature">
            <img className="au-signature-photo" src={PORTRAIT_CARRE} alt={sig.nom} loading="lazy" />
            <div className="au-signature-who">
              <strong className="au-display">{sig.nom}</strong>
              <span>{sig.role}</span>
            </div>
            <ul className="au-signature-contact">
              {sig.email && (
                <li>
                  <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5.5h14v9H3z M3.5 6l6.5 5 6.5-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" /></svg>
                  <a href={`mailto:${sig.email}`} data-m="contact">{sig.email}</a>
                </li>
              )}
              {sig.telephone && (
                <li>
                  <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6.2 3.2l2 3.3-1.6 1.6c.9 1.9 2.4 3.4 4.3 4.3l1.6-1.6 3.3 2-.6 2.6c-.1.5-.6.9-1.1.8C8.4 15.6 4.4 11.600 3.800 5.900c0-.5.3-1 .8-1.100z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /></svg>
                  <a href={telHref} data-m="contact">{sig.telephone}</a>
                </li>
              )}
              {sig.adresse && (
                <li>
                  <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 17.500s5.500-4.700 5.500-8.800a5.500 5.500 0 10-11 0c0 4.100 5.500 8.800 5.500 8.800z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /><circle cx="10" cy="8.600" r="1.900" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
                  <span>{sig.adresse}</span>
                </li>
              )}
            </ul>
            <a href={`${SITE}/`} className="au-signature-logo" aria-label="ARKT Conseil"><img src="/arkt/logo-arkt.png" alt="ARKT Conseil" loading="lazy" /></a>
          </div>
          <div className="au-foot-in">
            <span>ARKT Conseil · Conseil en stratégie de marque · Direction marketing externalisée</span>
            <span>Page privée, non référencée. Sa consultation est mesurée, sans cookie.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
