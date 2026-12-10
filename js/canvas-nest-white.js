(() => {
  if (window.matchMedia("(max-width: 768px)").matches) return;
  if (document.getElementById("canvas-nest-white")) return;

  const canvas = document.createElement("canvas");
  canvas.id = "canvas-nest-white";
  canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:-1;opacity:.65;pointer-events:none";
  document.body.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  const particles = [];
  const pointer = { x: null, y: null, max: 20000 };
  const particleCount = 200;
  const linkRange = 6000;
  let width = 0;
  let height = 0;
  let dpr = 1;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function addPointer(x, y) {
    pointer.x = x;
    pointer.y = y;
  }

  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("pointermove", event => addPointer(event.clientX, event.clientY), { passive: true });
  window.addEventListener("pointerleave", () => {
    pointer.x = null;
    pointer.y = null;
  }, { passive: true });
  window.addEventListener("touchmove", event => {
    if (event.touches.length) addPointer(event.touches[0].clientX, event.touches[0].clientY);
  }, { passive: true });
  window.addEventListener("touchend", () => {
    pointer.x = null;
    pointer.y = null;
  }, { passive: true });

  resize();

  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: Math.random() * 2 - 1,
      vy: Math.random() * 2 - 1
    });
  }

  function drawLink(particle, point, maxDistance, followsPointer = false) {
    if (point.x === null || point.y === null) return;

    const dx = particle.x - point.x;
    const dy = particle.y - point.y;
    const distanceSquared = dx * dx + dy * dy;
    if (distanceSquared >= maxDistance) return;

    if (followsPointer && distanceSquared >= maxDistance / 2) {
      particle.x -= 0.03 * dx;
      particle.y -= 0.03 * dy;
    }

    const strength = (maxDistance - distanceSquared) / maxDistance;
    ctx.beginPath();
    ctx.lineWidth = strength / 2;
    ctx.strokeStyle = `rgba(255,255,255,${Math.min(.8, strength + .16)})`;
    ctx.moveTo(particle.x, particle.y);
    ctx.lineTo(point.x, point.y);
    ctx.stroke();
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      const particle = particles[i];
      particle.x += particle.vx;
      particle.y += particle.vy;

      if (particle.x > width || particle.x < 0) particle.vx *= -1;
      if (particle.y > height || particle.y < 0) particle.vy *= -1;

      // Explicitly color each endpoint white; the original effect left these black.
      ctx.fillStyle = "rgba(255,255,255,.9)";
      ctx.fillRect(particle.x - 1, particle.y - 1, 2, 2);

      for (let j = i + 1; j < particles.length; j++) {
        drawLink(particle, particles[j], linkRange);
      }
      drawLink(particle, pointer, pointer.max, true);
    }

    requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);
})();
