# ASCII artwork and cursor motion

Implementation context exported October 17, 2026 from Edwin's portfolio.

## What is on the site

The Ferrari is a photograph converted into thousands of SVG text characters. It stays still until the mouse approaches: nearby characters gently move away from the cursor, then return to their original positions. The current effect has no rotation, continuous animation, 3D model, WebGL, or animation library.

The visual direction was inspired by ascii-magic.com. The conversion and interaction are implemented locally rather than embedded from that site.

## How the Ferrari becomes ASCII

Generator: `design/generate-ascii-car.cjs`

1. Read `public/backgrounds/daytona-sp3.jpg` using the existing `sharp` dependency.
2. Sample it into a 240-column by 66-row RGB grid.
3. Use a hand-traced polygon in the original 1280 by 631 image coordinates to exclude the surrounding scenery. A point-in-polygon check decides which sample cells belong to the car.
4. Calculate each cell's brightness: `luminance = 0.2126*r + 0.7152*g + 0.0722*b`.
5. Map brightness to `.:-=+*#%@`. Darker cells use denser characters. The exact index is `min(8, floor((1 - luminance / 285) * 9))`.
6. Place each character in its own SVG `<text>` element, spaced 6 units horizontally and 11 vertically. Use bold Courier New, falling back to monospace.
7. Group characters by quantized color and save a 1440 by 726 SVG viewBox to `public/backgrounds/daytona-sp3-ascii.svg`. The masked car contains 7,524 characters.

The generator retains color shading, including red bodywork. The displayed black-and-white appearance comes from CSS `filter: grayscale(1)`. Character spacing compensates for the tall shape of monospace glyphs.

Regenerate with:

```sh
node design/generate-ascii-car.cjs
```

The original photograph is credited to Prova MO, cropped by GaryJAllen, under CC BY-SA 4.0. Source and license are preserved in the generated SVG metadata and `src/data/background.ts`:
https://commons.wikimedia.org/wiki/File:Ferrari_Daytona_SP3_front_side_at_CF_2022_(cropped).jpg

## How cursor motion works

Component: `src/components/interactive-ascii-car.tsx`

The component first displays the static SVG as a CSS background. On devices with a fine, hover-capable pointer, it fetches that same local SVG, parses it with `DOMParser`, and inserts an inline copy. Inline SVG exposes every text character so JavaScript can change its transform. Once ready, CSS hides the background copy.

Each character stores its original center and current displacement:

```ts
{ element, x, y, dx: 0, dy: 0 }
```

A passive window-level `pointermove` listener converts browser coordinates into SVG coordinates using the SVG bounding rectangle and viewBox width. This keeps the effect consistent as the car scales on different screens.

- Influence radius: 80 screen pixels.
- Maximum displacement strength: 19 screen pixels.
- Direction: radially away from the pointer.
- Falloff: squared, so the effect fades smoothly at the edge.

For a character inside the radius:

```ts
const distance = Math.hypot(x - pointer.x, y - pointer.y);
const push = (1 - distance / radius) ** 2 * strength;
const targetX = (x - pointer.x) / Math.max(1, distance) * push;
const targetY = (y - pointer.y) / Math.max(1, distance) * push;
```

Outside the radius, both target displacements are zero. Characters ease toward their targets on `requestAnimationFrame`:

```ts
const easing = 1 - Math.exp(-delta / 75);
dx += (targetX - dx) * easing;
dy += (targetY - dy) * easing;
element.setAttribute('transform', `translate(${dx} ${dy})`);
```

`delta` is elapsed milliseconds, capped at 32. The 75 ms easing constant controls how quickly glyphs follow the target. This is exponential smoothing, not a physics spring. Once displacement error falls below 0.025 SVG units, the glyph snaps to its target. Returning characters have their transforms removed when they reach home.

Only nearby or returning characters receive DOM updates. While the pointer is active, the animation checks all glyphs for proximity, but transforms only the active set. The animation loop stops once all active characters settle and restarts on the next pointer movement.

## Interaction and accessibility

- The background has `pointer-events: none`, so foreground links and buttons remain clickable.
- Listening on `window` lets the artwork react beneath portfolio cards, including the photography card and the area below Spotify.
- The cross-origin Spotify iframe owns its pointer events; the parent page cannot track the mouse inside it. Entering an iframe clears the effect.
- Pointer exit, window blur, or scrolling returns characters home.
- Resize, visibility changes, and pointer/motion preference changes reset displacement.
- Touch input and reduced-motion preferences keep the artwork static.
- If SVG fetching or parsing fails, the static background remains visible.
- Unmounting aborts loading, cancels animation, removes listeners, and removes the inline SVG.
- The artwork is decorative and hidden from assistive technology.

## How the camera ASCII differs

`design/generate-ascii-camera.cjs` starts with an original code-drawn SVG of an X100VI-inspired camera and mounted Godox iT30Pro-inspired flash, rather than a photograph. It rasterizes that drawing with `sharp`, samples a 144 by 70 grid, skips nearly white cells, and maps brightness to ASCII density and three gray shades.

The output is `public/illustrations/x100vi-ascii.svg`, with an 864 by 700 viewBox. The FUJIFILM marking is a separate text overlay. This illustration is static and does not use the car's cursor interaction.

```sh
node design/generate-ascii-camera.cjs
```

## Files to carry into another project

- `design/generate-ascii-car.cjs`: photo-to-ASCII conversion.
- `public/backgrounds/daytona-sp3.jpg`: source photograph, with its attribution/license obligations.
- `public/backgrounds/daytona-sp3-ascii.svg`: generated static artwork.
- `src/components/interactive-ascii-car.tsx`: cursor displacement and lifecycle handling.
- `src/components/car-background.tsx`: decorative background wrapper and track-line SVG.
- `src/data/background.ts`: asset paths and source/license metadata.
- `src/app/globals.css`: `.car-viewport`, `.car-backdrop`, inline SVG sizing, responsive positioning, grayscale, and reduced-motion styling. Later rules override earlier ones; carry over the final computed design rather than every historical override.
- `design/generate-ascii-camera.cjs`: separate static camera illustration generator.

## Brief for recreating the effect

Build a static ASCII image from an isolated subject using a brightness-to-character ramp and one SVG text element per sample. Keep the silhouette recognizable. Add local cursor repulsion with an 80px radius, 19px maximum strength, squared distance falloff, and time-based exponential smoothing. Return glyphs to their original positions when the cursor leaves. Stop requesting animation frames when settled. Track pointer movement passively without blocking foreground controls. Provide a static fallback and disable motion for touch and reduced-motion users. Keep the final artwork monochrome and avoid rotating the entire flat image.
