/**
 * The full-window canvas that seasonal weather is drawn on: keeps it sharp and
 * the right size, runs the frame loop, and stays dark under reduced motion.
 */
export interface Frame {
  w: number;
  h: number;
  /** Bottom of what is visible now; on phones it moves with the browser's bars. */
  floor: number;
  /** Milliseconds, for slow oscillations. */
  t: number;
  /** Seconds since the last frame, capped so a hidden tab causes no jump. */
  dt: number;
  /** The canvas's own text colour, read every frame so it follows the theme. */
  colour: string;
}

interface Scene {
  resize(w: number, h: number): void;
  draw(ctx: CanvasRenderingContext2D, frame: Frame): void;
}

export function runStage(canvas: HTMLCanvasElement, scene: Scene) {
  const ctx = canvas.getContext("2d")!;
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let w = 0;
  let h = 0;
  let raf = 0;
  let last = 0;

  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    scene.resize(w, h);
  };

  const tick = (t: number) => {
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    ctx.clearRect(0, 0, w, h);
    const colour = getComputedStyle(canvas).color;
    scene.draw(ctx, { w, h, floor: Math.min(h, innerHeight), t, dt, colour });
    raf = requestAnimationFrame(tick);
  };

  const update = () => {
    cancelAnimationFrame(raf);
    canvas.hidden = still.matches;
    if (still.matches) return;
    resize();
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };

  update();
  still.addEventListener("change", update);
  new ResizeObserver(() => !canvas.hidden && resize()).observe(canvas);
}

/** Hand a list of numbers from page to page for the length of a visit. */
export function carry(key: string, save: () => number[]): number[] {
  addEventListener("pagehide", () => {
    try {
      sessionStorage.setItem(key, JSON.stringify(save().map((n) => Math.round(n * 100) / 100)));
    } catch {
      /* blocked storage: each page simply starts afresh */
    }
  });
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) ?? "[]");
    return Array.isArray(saved) ? saved.map((n) => Number(n) || 0) : [];
  } catch {
    return [];
  }
}
