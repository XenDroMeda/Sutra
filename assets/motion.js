/* =========================================================================
   SUTRA — MOTION GRAPHICS, SCROLL ENGINE & CELEBRATION PARTICLES
   ========================================================================= */

(function (global) {
  let particles = [];
  let canvasEl = null;
  let ctx = null;
  let mouseOffset = { x: 0, y: 0 };
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function readCssRgb(varName, fallback) {
    const val = getComputedStyle(document.body).getPropertyValue(varName).trim();
    return val || fallback;
  }

  function makeParticle(burst) {
    if (!canvasEl) return null;
    const isPetal = Math.random() > 0.34;
    return {
      x: burst ? canvasEl.width * (0.2 + Math.random() * 0.6) : Math.random() * canvasEl.width,
      y: burst ? canvasEl.height * 0.52 : Math.random() * canvasEl.height,
      r: isPetal ? (Math.random() * 4.2 + 2.5) : (Math.random() * 2.1 + 0.9),
      vx: burst ? (Math.random() - 0.5) * 4.6 : (Math.random() - 0.5) * 0.3,
      vy: burst ? -(Math.random() * 4.8 + 1.4) : (isPetal ? Math.random() * 0.36 + 0.16 : -(Math.random() * 0.35 + 0.12)),
      gravity: burst ? 0.065 : 0,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * (burst ? 0.14 : 0.018),
      alpha: Math.random() * 0.54 + 0.22,
      isPetal,
      toneB: Math.random() > 0.5,
      burst
    };
  }

  function resizeCanvas() {
    if (!canvasEl || !canvasEl.parentElement) return;
    canvasEl.width = canvasEl.parentElement.offsetWidth;
    canvasEl.height = canvasEl.parentElement.offsetHeight;
  }

  function drawParticles() {
    if (!ctx || !canvasEl) return;
    ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
    const rgbA = readCssRgb('--petal-a', '124, 29, 38');
    const rgbB = readCssRgb('--petal-b', '217, 119, 6');

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vRot;

      if (p.burst) {
        p.alpha -= 0.0055;
        if (p.alpha <= 0 || p.y > canvasEl.height + 24) {
          particles.splice(i, 1);
          continue;
        }
      } else {
        if (p.y < -14) { p.y = canvasEl.height + 14; p.x = Math.random() * canvasEl.width; }
        if (p.y > canvasEl.height + 14) { p.y = -14; p.x = Math.random() * canvasEl.width; }
        if (p.x < -14) p.x = canvasEl.width + 14;
        if (p.x > canvasEl.width + 14) p.x = -14;
      }

      const px = p.x + mouseOffset.x * (p.r * 0.12);
      const py = p.y + mouseOffset.y * (p.r * 0.12);

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(p.rot);

      if (p.isPetal) {
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r * 1.45, p.r * 0.72, 0, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.toneB ? rgbB : rgbA}, ${(p.alpha * 0.62).toFixed(2)})`;
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgbB}, ${(p.alpha * 0.78).toFixed(2)})`;
        ctx.fill();
      }
      ctx.restore();
    }
    requestAnimationFrame(drawParticles);
  }

  function initWeddingCanvas(id) {
    canvasEl = document.getElementById(id);
    if (!canvasEl) return;
    ctx = canvasEl.getContext('2d');
    resizeCanvas();
    particles = [];
    for (let i = 0; i < 44; i++) {
      const pt = makeParticle(false);
      if (pt) particles.push(pt);
    }

    if (canvasEl.parentElement) {
      canvasEl.parentElement.addEventListener('mousemove', (e) => {
        const rect = canvasEl.getBoundingClientRect();
        mouseOffset.x = ((e.clientX - rect.left) / rect.width - 0.5) * 16;
        mouseOffset.y = ((e.clientY - rect.top) / rect.height - 0.5) * 16;
      });
    }
    window.addEventListener('resize', resizeCanvas);
    if (!reducedMotion) requestAnimationFrame(drawParticles);
  }

  function tossPetals() {
    if (!canvasEl) return;
    for (let i = 0; i < 40; i++) {
      const pt = makeParticle(true);
      if (pt) particles.push(pt);
    }
    if (particles.length > 140) particles.splice(0, particles.length - 140);
  }

  function updateScrollMotion() {
    const docEl = document.documentElement;
    const maxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight);
    const scrollY = window.scrollY;
    const globalPct = Math.min(100, Math.max(0, (scrollY / maxScroll) * 100));

    const topBar = document.getElementById('scroll-sutra-fill');
    if (topBar) topBar.style.width = globalPct.toFixed(2) + '%';

    if (!reducedMotion) {
      const mandala = document.getElementById('hero-mandala-wrap');
      if (mandala && scrollY < 960) {
        const deg = scrollY * 0.085;
        const sc = 1 + Math.min(0.15, scrollY * 0.00018);
        mandala.style.transform = `translate3d(0, ${(scrollY * 0.14).toFixed(1)}px, 0) rotate(${deg.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
      }
      const heroStage = document.getElementById('hero-stage-wrap');
      if (heroStage && scrollY < 960) {
        heroStage.style.transform = `translate3d(0, ${(scrollY * -0.05).toFixed(1)}px, 0)`;
      }

      // Horizontal scroll-scrubbed decorative parallax ribbons
      document.querySelectorAll('[data-parallax-x]').forEach((el) => {
        const speed = parseFloat(el.getAttribute('data-parallax-x') || '0.06');
        const rect = el.getBoundingClientRect();
        const offset = (window.innerHeight * 0.5 - rect.top) * speed;
        el.style.transform = `translate3d(${offset.toFixed(1)}px, 0, 0)`;
      });
    }

    // Self-drawing Sutra Thread & Lit Moment Cards
    const vibeSec = document.getElementById('vibe');
    const weavePath = document.getElementById('scroll-weave-path');
    const weavePctEl = document.getElementById('weave-pct');
    if (vibeSec && weavePath) {
      const rect = vibeSec.getBoundingClientRect();
      const vh = window.innerHeight;
      const raw = (vh * 0.86 - rect.top) / (rect.height * 0.72);
      const prog = Math.min(1, Math.max(0, raw));
      weavePath.style.strokeDashoffset = (900 * (1 - prog)).toFixed(1);
      if (weavePctEl) weavePctEl.textContent = Math.round(prog * 100) + '%';

      const thresholds = [0.06, 0.45, 0.82];
      thresholds.forEach((t, idx) => {
        const knot = document.getElementById(`knot-${idx}`);
        const card = document.getElementById(`moment-${idx}`);
        const active = prog >= t;
        if (knot) knot.setAttribute('fill', active ? 'var(--accent-maroon)' : 'var(--bg-card)');
        if (card) card.classList.toggle('moment-lit', active && prog < (thresholds[idx + 1] || 1.05));
      });
    }

    // Floating Scroll Chapter Indicator
    const chapterPill = document.getElementById('scroll-chapter-label');
    if (chapterPill) {
      const chapters = Array.from(document.querySelectorAll('[data-chapter]'));
      let currentLabel = chapters[0] ? chapters[0].getAttribute('data-chapter') : 'Welcome';
      for (const sec of chapters) {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= window.innerHeight * 0.42) {
          currentLabel = sec.getAttribute('data-chapter');
        }
      }
      chapterPill.textContent = currentLabel;
    }
  }

  function initScrollEngine() {
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          updateScrollMotion();
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
    updateScrollMotion();

    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add('is-visible');
      });
    }, { threshold: 0.08 });
    document.querySelectorAll('.reveal').forEach((el) => obs.observe(el));
  }

  function showToast(message) {
    let toast = document.getElementById('sutra-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'sutra-toast';
      toast.className = 'fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl surface-card text-xs font-semibold flex items-center gap-2.5 toast-enter';
      toast.style.borderColor = 'var(--accent-zari)';
      document.body.appendChild(toast);
    }
    toast.innerHTML = `<span class="w-2 h-2 rounded-full" style="background-color: var(--sem-emerald);"></span><span>${message}</span>`;
    toast.style.display = 'flex';
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => { toast.style.display = 'none'; }, 3000);
  }

  global.SutraMotion = {
    initWeddingCanvas,
    tossPetals,
    initScrollEngine,
    showToast
  };
})(window);
