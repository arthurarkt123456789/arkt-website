/* =====================================================================
   HALTE — animations au scroll
   Repris à l'identique de la maquette (componentDidMount) :
   - apparition progressive des blocs [data-reveal] via IntersectionObserver
   - parallaxe sur [data-parallax], l'arrière-plan du hero et le mot « HALTE »
   Respecte prefers-reduced-motion.
   ===================================================================== */
/* ---------- Scroll fluide (Lenis) + animations au scroll (GSAP) ----------
   - Scroll à inertie doux (Lenis).
   - 3 effets inspirés d'ORYZO, adaptés à HALTE :
       1) section « Réservation » épinglée + fond qui zoome,
       2) grand « HALTE » du footer rempli d'une photo qui défile,
       3) galerie du bas qui défile à l'horizontale.
   Tout se désactive si l'utilisateur préfère moins d'animations, et les
   effets lourds (pin/horizontal) restent desktop uniquement. */
(function () {
  function setup() {
    if (typeof Lenis === "undefined") return; // librairie absente : scroll natif conservé
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    var lenis = new Lenis({
      duration: 1.2,
      easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
      smoothWheel: true,
      touchMultiplier: 1.4
    });
    window.__lenis = lenis;

    var hasGSAP = (typeof gsap !== "undefined") && (typeof ScrollTrigger !== "undefined");

    if (hasGSAP) {
      // On pilote Lenis via le ticker GSAP → parfaite synchro avec ScrollTrigger
      gsap.registerPlugin(ScrollTrigger);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
      requestAnimationFrame(raf);
    }

    // Défilement fluide vers les ancres (ex. bouton « Prendre rendez-vous »)
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        var id = a.getAttribute("href");
        if (!id || id.length <= 1) return;
        // « Prestations » : on va directement à l'état FINAL de la slide épinglée
        // (tout affiché), au lieu de son début. Sur mobile (pas d'épinglage), comportement normal.
        if (id === "#prestations" && window.__prestaST) {
          e.preventDefault();
          lenis.scrollTo(window.__prestaST.end, { offset: 0 });
          return;
        }
        var target = document.querySelector(id);
        if (target) { e.preventDefault(); lenis.scrollTo(target); }
      });
    });

    if (hasGSAP) setupScrollEffects();
  }

  function setupScrollEffects() {
    /* 1) HERO — le logo « HALTE » rapetisse jusqu'à disparaître,
          révélant la section kaki en dessous. */
    var heroLogo = document.querySelector(".hero__logo");
    if (heroLogo) {
      gsap.to(heroLogo, {
        scale: 0.18, autoAlpha: 0, ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom 35%", scrub: true }
      });
    }

    /* 2) RÉSERVATION — fond FIXE. On n'anime plus son échelle : sur une image
          très floutée, le zoom au scroll faisait scintiller/trembler le fond. */
    var bookBg = document.querySelector(".s-book__bg");
    if (bookBg) bookBg.removeAttribute("data-parallax");

    /* 3b) FOOTER — grand « HALTE » rempli d'une photo qui défile dans les lettres. */
    var mark = document.querySelector(".footer__mark");
    if (mark) {
      gsap.to(mark, {
        backgroundPositionY: "100%", ease: "none",
        scrollTrigger: { trigger: ".footer", start: "top bottom", end: "bottom bottom", scrub: true }
      });
    }

    /* 3) MOODBOARD — les images arrivent une à une, de la droite, dans un
          petit encadré. La section reste figée tant qu'il en reste ; à la
          dernière, on repart vers la section suivante. (desktop uniquement) */
    var mm = gsap.matchMedia();
    mm.add("(min-width: 820px)", function () {
      var section = document.querySelector(".s-gallery");
      var track = document.querySelector(".mb-track");
      var items = gsap.utils.toArray(".mb-item");
      if (!section || !track || items.length < 2) return;

      section.classList.add("is-coverflow");

      function metrics() {
        var iw = items[0].offsetWidth;
        var gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 0;
        return { iw: iw, step: iw + gap };
      }
      // Position du ruban pour que la 1re / la dernière image soit centrée
      function startX() { var m = metrics(); return window.innerWidth / 2 - m.iw / 2; }
      function endX() { var m = metrics(); return startX() - (items.length - 1) * m.step; }

      // Rend nette l'image la plus proche du centre ; floute + réduit les autres
      function paint() {
        var center = window.innerWidth / 2;
        var step = metrics().step;
        // Lecture groupée (évite le layout thrash lecture/écriture alternée)
        var rects = items.map(function (el) { return el.getBoundingClientRect(); });
        // Écriture groupée
        items.forEach(function (el, i) {
          var r = rects[i];
          var d = Math.abs((r.left + r.width / 2) - center) / step;
          var k = Math.min(d, 2);
          el.style.filter = "blur(" + (k * 7).toFixed(2) + "px)";
          el.style.transform = "scale(" + (1 - Math.min(k, 1) * 0.12).toFixed(3) + ")";
          el.style.opacity = (1 - Math.min(k, 1) * 0.42).toFixed(3);
          el.style.zIndex = String(100 - Math.round(d * 10));
        });
      }

      gsap.fromTo(track,
        { x: startX },
        { x: endX, ease: "none",
          scrollTrigger: {
            trigger: section, start: "top top",
            end: "+=" + (items.length * 55) + "%",
            pin: true, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true,
            refreshPriority: 1, onUpdate: paint, onRefresh: paint
          }
        });
      paint();

      ScrollTrigger.refresh();
      return function () {
        section.classList.remove("is-coverflow");
        items.forEach(function (el) {
          el.style.filter = ""; el.style.transform = ""; el.style.opacity = ""; el.style.zIndex = "";
        });
        gsap.set(track, { clearProps: "x" });
      };
    });

    /* « Ce qu'est Halte » — séquence épinglée en 3 temps (desktop). */
    mm.add("(min-width: 820px)", function () {
      var section = document.querySelector(".s-presta");
      var photo = document.querySelector(".presta-photo");
      var intro = document.querySelector(".presta-intro");
      var list = document.querySelector(".presta-list");
      if (!section || !photo || !intro || !list) return;

      section.classList.add("is-anim");
      gsap.set(list, { autoAlpha: 0, x: 40 });

      var tl = gsap.timeline({
        scrollTrigger: {
          trigger: section, start: "top top", end: "+=75%",
          pin: true, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true,
          refreshPriority: 2
        }
      });
      // En un seul scroll : la photo s'estompe, le texte glisse sur le visage
      // ET les prestations apparaissent — tout en même temps.
      tl.to(photo, { autoAlpha: 0.15, ease: "none", duration: 1 }, 0)
        .to(intro, { x: function () { return -(window.innerWidth * 0.48); }, ease: "none", duration: 1 }, 0)
        .fromTo(list, { autoAlpha: 0, x: 40 }, { autoAlpha: 1, x: 0, ease: "power2.out", duration: 1 }, 0);

      window.__prestaST = tl.scrollTrigger; // repère pour le lien « Prestations » (viser l'état final)
      ScrollTrigger.refresh();
      return function () {
        window.__prestaST = null;
        section.classList.remove("is-anim");
        [photo, intro, list].forEach(function (el) { gsap.set(el, { clearProps: "all" }); });
      };
    });

    // Recalage des mesures une fois toutes les images chargées
    window.addEventListener("load", function () { ScrollTrigger.refresh(); });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setup);
  } else {
    setup();
  }
})();

/* ---------- Page d'attente + accès par code (avant ouverture) ----------
   La page d'attente (adresse, date, inscription) couvre le site tant qu'il
   n'est pas ouvert au public. Le code, sous « Accès équipe », donne accès au
   site complet pour la durée de la session (sessionStorage).
   NB : vérification côté navigateur, ce n'est pas une sécurité forte.
   À l'ouverture : supprimer le bloc #gate dans index.html. */
(function () {
  var ACCESS_CODE = "Arkt2026";
  var STORE_KEY = "halte_access_ok";

  function setupGate() {
    var gate = document.getElementById("gate");
    if (!gate) return;

    var unlocked = false;
    try { unlocked = sessionStorage.getItem(STORE_KEY) === "1"; } catch (e) {}

    if (unlocked) {
      gate.parentNode.removeChild(gate);
      return;
    }

    // Empêche le défilement du site derrière la page de code
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    var form = document.getElementById("gate-form");
    var input = document.getElementById("gate-input");
    var error = document.getElementById("gate-error");

    function unlock() {
      try { sessionStorage.setItem(STORE_KEY, "1"); } catch (e) {}
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      gate.classList.add("is-hidden");
      // Lance la séquence d'apparition du header au moment où le site se révèle
      document.documentElement.classList.add("loaded");
      // Le scroll était bloqué : on recalcule les positions des animations
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
      window.setTimeout(function () {
        if (gate.parentNode) gate.parentNode.removeChild(gate);
        if (window.ScrollTrigger) window.ScrollTrigger.refresh();
      }, 200);
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (input.value.trim() === ACCESS_CODE) {
        unlock();
      } else {
        error.hidden = false;
        input.value = "";
        input.focus();
      }
    });

    // Le champ de code est replié sous « Accès équipe » : on le cible à l'ouverture
    var access = gate.querySelector(".gate__access");
    if (access && input) {
      access.addEventListener("toggle", function () { if (access.open) input.focus(); });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setupGate);
  } else {
    setupGate();
  }
})();

/* ---------- Inscription « Me prévenir » (page d'attente + section réservation) ----------
   Envoi vers Netlify Forms (formulaire « ouverture ») sans quitter la page.
   Prérequis côté Netlify : Forms > Enable form detection, puis un redéploiement. */
(function () {
  var forms = document.querySelectorAll("form[data-notify]");
  if (!forms.length) return;

  var OK = "C’est noté. Nous vous écrivons dès l’ouverture des rendez-vous.";
  var KO = "L’inscription n’a pas abouti. Réessayez dans un instant.";

  Array.prototype.forEach.call(forms, function (form) {
    var msg = form.querySelector("[data-notify-msg]");
    var btn = form.querySelector("button[type=submit]");

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (form.classList.contains("is-sending")) return;
      form.classList.add("is-sending");
      if (btn) btn.disabled = true;

      var body = new URLSearchParams(new FormData(form)).toString();
      fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body
      }).then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        form.classList.add("is-done");
        if (msg) { msg.textContent = OK; msg.hidden = false; }
      }).catch(function () {
        if (btn) btn.disabled = false;
        if (msg) { msg.textContent = KO; msg.hidden = false; }
      }).then(function () {
        form.classList.remove("is-sending");
      });
    });
  });
})();

(function () {
  function init() {
    var root = document.body;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var motion = true && !reduce; // prop "motion" de la maquette : true par défaut

    // ---- Apparition au scroll ----
    var reveals = Array.prototype.slice.call(root.querySelectorAll("[data-reveal]"));
    reveals.forEach(function (el, i) {
      if (!motion) return;
      el.style.opacity = "0";
      el.style.transform = "translateY(26px)";
      el.style.transition =
        "opacity 1.1s cubic-bezier(.2,.7,.2,1) " + ((i % 4) * 0.08).toFixed(2) +
        "s, transform 1.1s cubic-bezier(.2,.7,.2,1) " + ((i % 4) * 0.08).toFixed(2) + "s";
    });
    if (motion && "IntersectionObserver" in window) {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (e) {
            if (e.isIntersecting) {
              e.target.style.opacity = "1";
              e.target.style.transform = "none";
              io.unobserve(e.target);
            }
          });
        },
        { rootMargin: "0px 0px -12% 0px", threshold: 0.08 }
      );
      reveals.forEach(function (el) { io.observe(el); });
    }

    // La parallaxe et le mouvement du logo sont désormais gérés par GSAP
    // (bloc « Lenis + GSAP » en haut du fichier) : un seul moteur de scroll,
    // pour une navigation fluide sans saccade.
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

/* ---------- Animations « classe + IntersectionObserver » (chargement + scroll) ----------
   Esprit lent/feutré. États initiaux masqués via la classe html.anim (posée avant
   rendu par le <head>). Se désactive si prefers-reduced-motion. Repli sûr : sans
   ces classes (JS absent/échoué), tout reste en état final visible. */
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;

  function ready() {
    root.classList.add("anim");

    // 5) Témoignages : découpe chaque citation en mots (fondu décalé)
    var quotes = document.querySelectorAll(".quote__text");
    Array.prototype.forEach.call(quotes, function (p, qi) {
      var tokens = p.textContent.split(/(\s+)/);
      p.textContent = "";
      var wi = 0;
      tokens.forEach(function (tok) {
        if (tok === "") return;
        if (/^\s+$/.test(tok)) { p.appendChild(document.createTextNode(tok)); return; }
        var s = document.createElement("span");
        s.className = "w";
        s.textContent = tok;
        s.style.transitionDelay = (qi * 300 + wi * 40) + "ms"; // 300ms entre citations, 40ms entre mots
        p.appendChild(s);
        wi++;
      });
    });

    // 2/3/5) Déclenchement au scroll : IntersectionObserver (seuil 0.15, une seule fois)
    var targets = document.querySelectorAll("[data-anim]");
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
        });
      }, { threshold: 0.15 });
      Array.prototype.forEach.call(targets, function (el) { io.observe(el); });
    } else {
      Array.prototype.forEach.call(targets, function (el) { el.classList.add("in"); });
    }

    // 1) Header : déclenche la séquence de chargement (fondu + dé-flou).
    //    Si l'écran de code est présent, on attend son déverrouillage (voir unlock()).
    var gate = document.getElementById("gate");
    if (!gate) {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { root.classList.add("loaded"); });
      });
    }

    root.classList.add("anim-ready"); // neutralise le filet de sécurité du <head>
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", ready);
  } else {
    ready();
  }
})();

/* ---------- Menu déroulant du hero (mobile) ---------- */
(function () {
  var menu = document.querySelector(".hero__menu");
  if (!menu) return;
  var btn = menu.querySelector(".hero__nav-toggle");
  var nav = menu.querySelector(".hero__nav");
  if (!btn || !nav) return;

  function setOpen(open) {
    menu.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  }
  btn.addEventListener("click", function (e) {
    e.stopPropagation();
    setOpen(!menu.classList.contains("is-open"));
  });
  // Ferme le menu après avoir choisi une section
  Array.prototype.forEach.call(nav.querySelectorAll("a"), function (a) {
    a.addEventListener("click", function () { setOpen(false); });
  });
  // Ferme si on clique en dehors
  document.addEventListener("click", function (e) {
    if (menu.classList.contains("is-open") && !menu.contains(e.target)) setOpen(false);
  });
})();

/* ---------- Bouton RDV fixe : masqué sur la section « Offrez-vous une parenthèse » ---------- */
(function () {
  var fab = document.querySelector(".book-fab");
  var book = document.getElementById("reserver");
  if (!fab || !book) return;
  if (!("IntersectionObserver" in window)) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { fab.classList.toggle("is-hidden", e.isIntersecting); });
  }, { threshold: 0.5 });
  io.observe(book);
})();

/* ---------- Réserve la place du bouton RDV (pour garder FR · EN visible à sa gauche) ---------- */
(function () {
  var fab = document.querySelector(".book-fab");
  if (!fab) return;
  function setW() {
    document.documentElement.style.setProperty("--fab-w", Math.ceil(fab.getBoundingClientRect().width) + "px");
  }
  setW();
  window.addEventListener("load", setW);
  window.addEventListener("resize", setW);
})();

/* ---------- Vidéo hero — défilement cyclique avec fondu ---------- */
(function () {
  var videos = Array.from(document.querySelectorAll('.hero__video'));
  if (!videos.length) return;

  var current = 0;
  var transitioning = false;
  var FADE = 0.2;     // secondes — doit correspondre à la transition CSS
  var MAX_S = 2.5;    // durée max par clip en secondes

  function goTo(next) {
    if (transitioning || next === current) return;
    transitioning = true;

    // La vidéo sortante reste visible (opacity:1) pendant que la suivante se superpose
    videos[current].classList.add('is-leaving');
    videos[current].classList.remove('is-active');

    var leaving = current;
    current = next;

    videos[next].preload = 'auto';
    videos[next].currentTime = 0;
    videos[next].play().catch(function () {});
    videos[next].classList.add('is-active');

    setTimeout(function () {
      videos[leaving].classList.remove('is-leaving');
      videos[leaving].pause();
      transitioning = false;
    }, FADE * 1000);
  }

  videos.forEach(function (v, i) {
    v.addEventListener('timeupdate', function () {
      if (i !== current || transitioning || !v.duration) return;
      var cutAt = Math.min(v.duration, MAX_S) - FADE - 0.05;
      if (v.currentTime >= cutAt) goTo((i + 1) % videos.length);
    });
    v.addEventListener('ended', function () {
      if (i === current && !transitioning) goTo((i + 1) % videos.length);
    });
  });

  videos[0].classList.add('is-active');
  videos[0].play().catch(function () {});
})();

/* ---------- Concerns slider — drag to scroll ---------- */
(function () {
  var wrap = document.getElementById('concerns-track-wrap');
  if (!wrap) return;
  var down = false, startX = 0, scrollLeft = 0;

  wrap.addEventListener('mousedown', function (e) {
    down = true; startX = e.pageX - wrap.offsetLeft; scrollLeft = wrap.scrollLeft;
  });
  document.addEventListener('mouseup', function () { down = false; });
  wrap.addEventListener('mouseleave', function () { down = false; });
  wrap.addEventListener('mousemove', function (e) {
    if (!down) return;
    e.preventDefault();
    wrap.scrollLeft = scrollLeft - (e.pageX - wrap.offsetLeft - startX) * 1.4;
  });
})();
