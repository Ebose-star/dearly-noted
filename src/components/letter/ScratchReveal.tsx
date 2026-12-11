import { useEffect, useRef, useState } from "react";

export function ScratchReveal({ message }: { message: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const paint = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.scale(dpr, dpr);
      const styles = getComputedStyle(canvas);
      const coat = styles.getPropertyValue("--scratch-coat").trim();
      const deep = styles.getPropertyValue("--scratch-coat-deep").trim();
      const gradient = ctx.createLinearGradient(0, 0, rect.width, rect.height);
      gradient.addColorStop(0, coat);
      gradient.addColorStop(0.5, deep);
      gradient.addColorStop(1, coat);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, rect.width, rect.height);
      // speckle
      ctx.globalAlpha = 0.18;
      ctx.fillStyle = styles.getPropertyValue("--cream").trim();
      for (let i = 0; i < 160; i++) {
        const x = (i * 97.3) % rect.width;
        const y = (i * 53.7) % rect.height;
        ctx.fillRect(x, y, 1.4, 1.4);
      }
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = styles.getPropertyValue("--ink").trim();
      ctx.font = `italic 500 17px ${styles.getPropertyValue("--font-display") || "serif"}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("✦  scratch to reveal  ✦", rect.width / 2, rect.height / 2);
      ctx.globalAlpha = 1;
    };
    paint();
    // Repaint once web fonts settle so the label uses the right face.
    void document.fonts?.ready.then(() => {
      if (!drawing.current && !last.current) paint();
    });
  }, []);

  const point = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const scratch = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ctx = e.currentTarget.getContext("2d");
    if (!ctx) return;
    const p = point(e);
    const from = last.current ?? p;
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineWidth = 30;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(p.x + 0.01, p.y + 0.01);
    ctx.stroke();
    last.current = p;
  };

  const checkCleared = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let clear = 0;
    let total = 0;
    for (let i = 3; i < data.length; i += 4 * 24) {
      total++;
      if ((data[i] ?? 255) < 40) clear++;
    }
    if (total > 0 && clear / total > 0.45) setRevealed(true);
  };

  return (
    <div className="mt-8">
      <p className="ink-soft text-center font-display text-base italic leading-8">
        A little secret, just for you
      </p>
      <div className="secret-box relative min-h-24 overflow-hidden">
        <p className="whitespace-pre-wrap break-words px-4 py-4 text-center">{message}</p>
        <canvas
          ref={canvasRef}
          className="scratch-canvas"
          style={{ opacity: revealed ? 0 : 1, pointerEvents: revealed ? "none" : "auto" }}
          aria-hidden="true"
          onPointerDown={(e) => {
            drawing.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            scratch(e);
          }}
          onPointerMove={(e) => {
            if (drawing.current) scratch(e);
          }}
          onPointerUp={() => {
            drawing.current = false;
            last.current = null;
            checkCleared();
          }}
          onPointerCancel={() => {
            drawing.current = false;
            last.current = null;
          }}
        />
      </div>
      {!revealed && (
        <button
          type="button"
          onClick={() => setRevealed(true)}
          className="ink-soft mx-auto block font-display text-sm italic leading-8 underline-offset-4 hover:underline"
        >
          or reveal it for me
        </button>
      )}
    </div>
  );
}
