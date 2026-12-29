import { useEffect, useRef } from "react";

function Snowfall() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!canvas || !ctx) return;

    let width = 0;
    let height = 0;
    let animationFrame;

    const flakes = [];

    const createFlake = (initial = false) => {
      const roll = Math.random();
      const layer = roll < 0.65 ? "soft" : roll < 0.9 ? "mid" : "near";

      const radius =
        layer === "soft"
          ? Math.random() * 1.15 + 0.45
          : layer === "mid"
            ? Math.random() * 1.7 + 0.9
            : Math.random() * 2.3 + 1.5;

      const speed =
        layer === "soft"
          ? Math.random() * 0.45 + 0.2
          : layer === "mid"
            ? Math.random() * 0.72 + 0.35
            : Math.random() * 1.05 + 0.55;

      const opacity =
        layer === "soft"
          ? Math.random() * 0.38 + 0.14
          : layer === "mid"
            ? Math.random() * 0.52 + 0.28
            : Math.random() * 0.65 + 0.35;

      return {
        x: Math.random() * width,
        y: initial ? Math.random() * height : -12,
        radius,
        speed,
        drift: Math.random() * 0.5 - 0.25,
        opacity,
        phase: Math.random() * Math.PI * 2,
        glow: layer === "near" || (layer === "mid" && Math.random() > 0.35),
      };
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      width = window.innerWidth;
      height = window.innerHeight;

      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));

      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // More flakes across both mobile and desktop
      const count = Math.min(450, Math.max(120, Math.floor((width * height) / 2600)));

      flakes.length = 0;

      for (let i = 0; i < count; i++) {
        flakes.push(createFlake(true));
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const flake = flakes[i];

        flake.y += flake.speed;
        flake.phase += 0.008;
        flake.x += flake.drift + Math.sin(flake.phase) * 0.28;

        if (flake.y > height + 12) {
          flakes[i] = createFlake(false);
          continue;
        }

        if (flake.x < -12) flake.x = width + 12;
        if (flake.x > width + 12) flake.x = -12;

        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);

        ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.95, flake.opacity + 0.35)})`;

        if (flake.glow) {
          ctx.shadowColor = "rgba(210, 225, 255, 0.75)";
          ctx.shadowBlur = 11;
        } else {
          ctx.shadowBlur = 0;
        }

        ctx.fill();
      }

      ctx.shadowBlur = 0;
      animationFrame = requestAnimationFrame(draw);
    };

    resize();
    draw();

    window.addEventListener("resize", resize, { passive: true });

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="snowfall-canvas" />;
}

export default Snowfall;