"use client";

import { useEffect, useRef } from "react";
import { paintSunset, type Grid, type Layout } from "./sunset-scene";

// Dot pitch and size in CSS pixels, cursor reach and push, and how fast scene time runs.
const PITCH = 6.7, SIZE = .9, RADIUS = 45, STRENGTH = 7, SPEED = 1.3;

export function SunsetBackground() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = host.current;
    const view = container?.querySelector<HTMLCanvasElement>(".scene-dots");
    const glow = container?.querySelector<HTMLCanvasElement>(".scene-glow");
    const ctx = view?.getContext("2d"), glowCtx = glow?.getContext("2d");
    if (!container || !view || !glow || !ctx || !glowCtx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const hover = window.matchMedia("(any-hover: hover) and (any-pointer: fine)");
    const inks = new Map<number, string>();
    let grid: Grid | null = null, dx = new Float32Array(0), dy = new Float32Array(0);
    let cell = 1, scale = 1, pointer: { x: number; y: number } | null = null;
    let frame = 0, last = 0, clock = 4, onScreen = true;

    // Places the sun over the gap between the two columns, so its path on the water runs down
    // between the cards, and seats the fisherman just above the cards, clear of the intro text.
    // On a phone, where everything stacks, he sits in the space left above the music player.
    function arrange(band: DOMRect): Layout {
      const home = container!.closest(".desk-home"), unit = band.height;
      const work = home?.querySelector(".desk-project-area")?.getBoundingClientRect();
      const side = home?.querySelector(".desk-personal-area")?.getBoundingClientRect();
      if (work && side && side.left > work.right) {
        const sunX = ((work.right + side.left) / 2 - band.left) / unit, seatY = (work.top - band.top - 27) / unit;
        if (work.width >= 560) return { sunX, seatX: (work.left + Math.max(400, work.width * .6) - band.left) / unit, seatY, facing: 1, scale: 1.3 };
        return { sunX, seatX: (side.left + side.width * .58 - band.left) / unit, seatY, facing: -1, scale: 1.3 };
      }
      const aspect = band.width / unit, music = home?.querySelector(".desk-right-top")?.getBoundingClientRect();
      const seatY = music ? Math.max(.4, Math.min(.75, (music.top - band.top - 22) / unit)) : .535;
      return { sunX: aspect * .7, seatX: aspect * .2, seatY, facing: 1, scale: Math.max(.7, Math.min(1.3, aspect * 1.3)) };
    }

    function build() {
      const band = container!.getBoundingClientRect();
      if (!band.width || !band.height) return;
      scale = Math.min(1.5, window.devicePixelRatio || 1);
      const cols = Math.max(56, Math.min(300, Math.round(band.width / PITCH)));
      view!.width = Math.round(band.width * scale); view!.height = Math.round(band.height * scale);
      glow!.width = Math.ceil(view!.width / 4); glow!.height = Math.ceil(view!.height / 4);
      cell = view!.width / cols;
      const rows = Math.ceil(view!.height / cell);
      grid = { cols, rows, aspect: cols / rows, cells: new Uint8ClampedArray(cols * rows * 4), mask: null, layout: arrange(band) };
      dx = new Float32Array(cols * rows); dy = new Float32Array(cols * rows);
      paintSunset(grid, clock); draw(33);
      container!.dataset.ready = "true";
    }

    function draw(dt: number) {
      if (!grid) return;
      const { cols, rows, cells: c } = grid, half = cell / 2 * SIZE * 1.25;
      const easing = 1 - Math.exp(-dt / 75), reach = RADIUS * scale, force = STRENGTH * scale;
      ctx!.clearRect(0, 0, view!.width, view!.height);
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const n = y * cols + x, i = n * 4, r = c[i], g = c[i + 1], b = c[i + 2];
        const homeX = (x + .5) * cell, homeY = (y + .5) * cell;
        let targetX = 0, targetY = 0;
        if (pointer) {
          const px = homeX - pointer.x, py = homeY - pointer.y, distance = Math.hypot(px, py);
          if (distance < reach) {
            const push = (1 - distance / reach) ** 2 * force;
            targetX = px / Math.max(1, distance) * push; targetY = py / Math.max(1, distance) * push;
          }
        }
        dx[n] += (targetX - dx[n]) * easing; dy[n] += (targetY - dy[n]) * easing;
        // Halftone: brighter cells get bigger dots.
        const radius = half * Math.sqrt((.2126 * r + .7152 * g + .0722 * b) / 255);
        if (radius < .35) continue;
        const key = (r >> 3) << 10 | (g >> 3) << 5 | (b >> 3);
        let ink = inks.get(key);
        if (!ink) inks.set(key, ink = `rgb(${r & 248},${g & 248},${b & 248})`);
        ctx!.fillStyle = ink;
        ctx!.beginPath(); ctx!.arc(homeX + dx[n], homeY + dy[n], radius, 0, 6.2832); ctx!.fill();
      }
      glowCtx!.clearRect(0, 0, glow!.width, glow!.height);
      glowCtx!.drawImage(view!, 0, 0, glow!.width, glow!.height);
    }

    function tick(time: number) {
      frame = requestAnimationFrame(tick);
      if (!grid || !onScreen || document.hidden) { last = 0; return; }
      const dt = last ? time - last : 33;
      if (dt < 30) return;
      last = time;
      clock += Math.min(dt, 100) / 1000 * SPEED;
      paintSunset(grid, clock); draw(Math.min(dt, 64));
    }
    function move(event: PointerEvent) {
      if (still.matches || !hover.matches || event.pointerType === "touch") return;
      const bounds = view!.getBoundingClientRect();
      pointer = { x: (event.clientX - bounds.left) * scale, y: (event.clientY - bounds.top) * scale };
    }
    function leave() { pointer = null; }
    function restart() {
      cancelAnimationFrame(frame); frame = 0; last = 0; pointer = null;
      build();
      // With reduced motion the scene is a single still frame.
      if (!still.matches) frame = requestAnimationFrame(tick);
    }

    const resize = new ResizeObserver(build);
    const watch = new IntersectionObserver(entries => { onScreen = entries[0].isIntersecting; });
    resize.observe(container); watch.observe(container);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("blur", leave);
    document.documentElement.addEventListener("pointerleave", leave);
    still.addEventListener("change", restart);
    restart();
    return () => {
      cancelAnimationFrame(frame); resize.disconnect(); watch.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("blur", leave);
      document.documentElement.removeEventListener("pointerleave", leave);
      still.removeEventListener("change", restart);
    };
  }, []);

  return <div className="scene-stage">
    <div ref={host} className="scene-band" aria-hidden="true"><canvas className="scene-dots" /><canvas className="scene-glow" /></div>
  </div>;
}
