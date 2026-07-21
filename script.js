/* =========================================================
   Sales Magic with Meg — interactions
   ========================================================= */
(() => {
  "use strict";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- Year ---- */
  const yr = document.getElementById("year");
  if (yr) yr.textContent = new Date().getFullYear();

  /* ---- Sticky nav + scroll progress ---- */
  const nav = document.getElementById("nav");
  const bar = document.querySelector(".scroll-progress span");
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle("is-stuck", y > 40);
    if (bar) {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---- Mobile menu ---- */
  const toggle = document.getElementById("navToggle");
  const menu = document.getElementById("mobileMenu");
  const setMenu = (open) => {
    toggle.classList.toggle("is-open", open);
    menu.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-hidden", String(!open));
    document.body.style.overflow = open ? "hidden" : "";
  };
  toggle.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));

  /* ---- Reveal on scroll ---- */
  const reveals = document.querySelectorAll(".reveal");
  if (reduce) {
    reveals.forEach((el) => el.classList.add("is-in"));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  }

  /* ---- Card cursor glow ---- */
  document.querySelectorAll(".card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

  /* ---- Signup form ---- */
  const form = document.getElementById("signupForm");
  const note = document.getElementById("signupNote");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = form.email.value.trim();
      const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!valid) {
        note.textContent = "Please enter a valid email address.";
        note.className = "signup__note err";
        form.email.focus();
        return;
      }
      note.textContent = "✦ Thanks for submitting! Magic is on its way.";
      note.className = "signup__note ok";
      form.reset();
    });
  }

  /* ---- Starfield canvas ---- */
  const canvas = document.getElementById("starfield");
  if (canvas && !reduce) {
    const ctx = canvas.getContext("2d");
    let w, h, stars, dpr;
    const COUNT = 130;
    const rand = (a, b) => a + Math.random() * (b - a);

    const init = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.width = innerWidth * dpr;
      h = canvas.height = innerHeight * dpr;
      canvas.style.width = innerWidth + "px";
      canvas.style.height = innerHeight + "px";
      stars = Array.from({ length: COUNT }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: rand(0.4, 1.6) * dpr,
        a: Math.random(),
        tw: rand(0.004, 0.02),
        dir: Math.random() > 0.5 ? 1 : -1,
      }));
    };

    const palette = ["255,255,255", "167,116,255", "255,207,107", "95,224,230"];
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        s.a += s.tw * s.dir;
        if (s.a > 1) { s.a = 1; s.dir = -1; }
        else if (s.a < 0.1) { s.a = 0.1; s.dir = 1; }
        const c = palette[(s.r * 10 | 0) % palette.length];
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${c},${s.a})`;
        ctx.shadowBlur = 6 * dpr;
        ctx.shadowColor = `rgba(${c},${s.a * 0.6})`;
        ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    };

    let raf;
    init();
    draw();
    let t;
    window.addEventListener("resize", () => {
      clearTimeout(t);
      t = setTimeout(init, 200);
    });
  }
})();
