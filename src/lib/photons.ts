/**
 * The double slit, one photon at a time. Each dot is a single detection whose
 * place is drawn at random with the two-source intensity as its probability
 * (the Born rule). No dot shows a pattern; enough of them do. They come slowly
 * at first, so each can be seen to arrive, then faster until the fringes stand.
 */
import { carry } from "@/lib/stage";

const FULL = 4200; // dots once the plate is exposed
const FLASH = 0.9; // seconds an arrival stays lit
const PHASE_WAVELENGTH = 22; // px; as in the everyday ripples
const DOT = 0.95; // px radius

/** Detections after s seconds of watching. */
const arrivals = (s: number) => Math.min(FULL, Math.floor(3 * s + 3.2 * s * s));

export function photonPlate(k = (2 * Math.PI) / PHASE_WAVELENGTH) {
  const layer = document.createElement("canvas");
  const lctx = layer.getContext("2d")!;
  let w = 0;
  let h = 0;
  let ink = "";
  let dots: [x: number, y: number][] = [];
  let lit: { x: number; y: number; age: number }[] = [];
  // The exposure carries on from page to page; only its length is remembered.
  let watched = Math.max(0, carry("photon-plate", () => [watched])[0] ?? 0);

  const detect = (): [number, number] => {
    const half = Math.min(w * 0.3, 96) / 2; // the slits sit on the bottom edge
    for (;;) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const edge = Math.hypot((x - w / 2) / (w / 2), (y - h) / h);
      const r1 = Math.hypot(x - w / 2 + half, y - h);
      const r2 = Math.hypot(x - w / 2 - half, y - h);
      const a1 = 1 / (1 + r1 / 140);
      const a2 = 1 / (1 + r2 / 140);
      const intensity = a1 * a1 + a2 * a2 + 2 * a1 * a2 * Math.cos(k * (r1 - r2));
      // The plate itself fades towards its rim; 4 bounds the intensity.
      if (Math.random() * 4 < intensity * (1 - edge)) return [x, y];
    }
  };

  const mark = (c: CanvasRenderingContext2D, x: number, y: number, r: number) => {
    c.beginPath();
    c.arc(x, y, r, 0, 2 * Math.PI);
    c.fill();
  };

  const repaint = () => {
    lctx.clearRect(0, 0, w, h);
    lctx.fillStyle = ink;
    for (const [x, y] of dots) mark(lctx, x, y, DOT);
  };

  return {
    get count() {
      return dots.length;
    },
    /** Nothing left to animate. */
    get done() {
      return dots.length >= FULL && lit.length === 0;
    },
    resize(width: number, height: number, dpr: number) {
      w = width;
      h = height;
      layer.width = Math.round(w * dpr);
      layer.height = Math.round(h * dpr);
      lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // A plate of another size is a new sample of the same length.
      dots = w && h ? Array.from({ length: arrivals(watched) }, detect) : [];
      lit = [];
      repaint();
    },
    /** Draw onto a context in CSS pixels, `dt` seconds after the last frame. */
    draw(ctx: CanvasRenderingContext2D, dt: number, colour: string, flash: string, still: boolean) {
      watched = still ? Infinity : watched + dt;
      if (colour !== ink) {
        ink = colour;
        repaint();
      }
      lctx.fillStyle = ink;
      for (let n = arrivals(watched) - dots.length; n > 0; n--) {
        const [x, y] = detect();
        dots.push([x, y]);
        mark(lctx, x, y, DOT);
        if (!still) lit.push({ x, y, age: 0 });
      }
      ctx.drawImage(layer, 0, 0, w, h);
      ctx.fillStyle = flash;
      for (const p of lit) {
        p.age += dt;
        const fade = Math.max(0, 1 - p.age / FLASH);
        ctx.globalAlpha = fade;
        mark(ctx, p.x, p.y, DOT + 1.6 * fade);
      }
      ctx.globalAlpha = 1;
      lit = lit.filter((p) => p.age < FLASH);
    },
  };
}
