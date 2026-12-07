/**
 * Алтлаг оч, лааны гэрлийн ширхэг болон цасны хөдөлгөөн (snow.js)
 */
(function () {
  const canvas = document.getElementById("snowCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  let width = 0;
  let height = 0;
  let particles = [];
  let sparkles = [];

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createParticles() {
    const count = Math.min(82, Math.max(40, Math.floor(width / 16)));
    particles = [];
    for (let i = 0; i < count; i++) {
      const isGoldSpark = Math.random() < 0.48;
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: isGoldSpark ? 1 + Math.random() * 2.2 : 1.1 + Math.random() * 2.4,
        vy: isGoldSpark ? 0.25 + Math.random() * 0.55 : 0.45 + Math.random() * 0.85,
        vx: (Math.random() - 0.5) * 0.4,
        phase: Math.random() * Math.PI * 2,
        twinkle: Math.random() * Math.PI * 2,
        alpha: 0.25 + Math.random() * 0.62,
        gold: isGoldSpark
      });
    }
  }

  // Дугтуй нээгдэх үед алтан оч цацрах эффект
  window.triggerGoldBurst = function () {
    const cx = width / 2;
    const cy = height / 2;
    for (let i = 0; i < 54; i++) {
      const angle = (Math.PI * 2 * i) / 54 + Math.random() * 0.25;
      const speed = 2.2 + Math.random() * 5.4;
      sparkles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.3,
        r: 1.8 + Math.random() * 2.8,
        life: 1,
        decay: 0.014 + Math.random() * 0.012
      });
    }
  };

  function tick() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.phase += 0.013;
      p.twinkle += 0.035;
      p.y += p.vy;
      p.x += p.vx + Math.sin(p.phase) * 0.28;

      if (p.y > height + 10) {
        p.y = -10;
        p.x = Math.random() * width;
      }
      if (p.x > width + 10) p.x = -10;
      if (p.x < -10) p.x = width + 10;

      const glowAlpha = p.gold
        ? p.alpha * (0.65 + 0.35 * Math.sin(p.twinkle))
        : p.alpha * 0.78;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.gold
        ? "rgba(243, 229, 171, " + glowAlpha.toFixed(3) + ")"
        : "rgba(255, 248, 238, " + glowAlpha.toFixed(3) + ")";
      ctx.fill();
    }

    for (let i = sparkles.length - 1; i >= 0; i--) {
      const s = sparkles[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.07;
      s.vx *= 0.985;
      s.life -= s.decay;

      if (s.life <= 0) {
        sparkles.splice(i, 1);
        continue;
      }

      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r * s.life, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(243, 229, 171, " + s.life.toFixed(3) + ")";
      ctx.fill();
    }

    requestAnimationFrame(tick);
  }

  resize();
  createParticles();
  window.addEventListener("resize", function () {
    resize();
    createParticles();
  });
  requestAnimationFrame(tick);
})();
