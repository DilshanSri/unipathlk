// Falling snow. To stop it, remove the snow.js line from index.html.
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const FLAKES = 80; // more = heavier snow

  const canvas = document.createElement("canvas");
  canvas.style.cssText =
    "position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:9999";
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");

  function resize() {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
  }
  addEventListener("resize", resize);
  resize();

  const flakes = Array.from({ length: FLAKES }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: 1.5 + Math.random() * 3,
    speed: 0.4 + Math.random(),
    swing: Math.random() * Math.PI * 2,
  }));

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#fff";
    ctx.shadowColor = "#5b9bd5"; // blue edge so it shows on light areas
    ctx.shadowBlur = 4;
    for (const f of flakes) {
      f.y += f.speed;
      f.swing += 0.01;
      f.x += Math.sin(f.swing) * 0.4;
      if (f.y > canvas.height + 5) {
        f.y = -5;
        f.x = Math.random() * canvas.width;
      }
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(draw);
  }
  draw();
})();
