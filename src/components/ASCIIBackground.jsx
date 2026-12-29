import { useEffect, useRef } from "react";
import { renderAscii } from "../utils/asciiConverter";

function ASCIIBackground({ visible }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let image = null;

    const getImagePath = () => {
      const width = window.innerWidth;

      if (width <= 600) {
        return "/images/winter-paris-mobile.png";
      }

      if (width <= 1024) {
        return "/images/winter-paris-tablet.png";
      }

      return "/images/winter-paris-desktop.png";
    };

    const loadImage = () => {
      const path = getImagePath();

      if (image?.src.endsWith(path)) {
        if (image.complete) renderAscii(canvas, image);
        return;
      }

      const nextImage = new Image();

      nextImage.onload = () => {
        image = nextImage;
        renderAscii(canvas, image);
      };

      nextImage.onerror = () => {
        console.error("Could not load ASCII background:", path);
      };

      nextImage.src = path;
    };

    const observer = new ResizeObserver(() => {
      if (image?.complete) renderAscii(canvas, image);
    });

    observer.observe(canvas);
    window.addEventListener("resize", loadImage);

    loadImage();

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", loadImage);
    };
  }, []);

  return (
    <main className={`ascii-scene ${visible ? "is-visible" : ""}`}>
      <canvas ref={canvasRef} className="ascii-canvas" />
    </main>
  );
}

export default ASCIIBackground;