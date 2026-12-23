/* Cyrune · perspective laptop. Independent of the rest of the hero library. */
(() => {
  'use strict';
  if (customElements.get('cy-laptop')) return;

  const rad = Math.PI / 180;
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const displayWidth = 1440, displayHeight = 900;

  // Coordinates in millimeters, +Y up, +Z toward the front lip.
  // Keep the homogeneous coordinates for the DOM screen. The canvas faces
  // and the projected screen then share the same vanishing points.
  function camera(width, height, yaw, pitch, opening, stage) {
    const cy = Math.cos(yaw * rad), sy = Math.sin(yaw * rad);
    const cp = Math.cos(pitch * rad), sp = Math.sin(pitch * rad);
    const c = Math.cos((opening - 90) * rad), s = Math.sin((opening - 90) * rad);
    const lid = (x, y, z = 0) => [x, 10 + y * c + z * s, -103 - y * s + z * c];
    const distance = stage ? 1040 : 1280;
    let scale = 1, ox = 0, oy = 0;

    function homogeneous([x, y, z]) {
      const depth = z * cy - x * sy;
      const w = 1 - (y * sp + depth * cp) / distance;
      return [ox * w + scale * (x * cy + z * sy), oy * w - scale * (y * cp - depth * sp), w];
    }
    function project(point) {
      const [x, y, w] = homogeneous(point);
      return [x / w, y / w];
    }

    const corners = [];
    for (const x of [-160, 160]) {
      corners.push(lid(x, 211), lid(x, 0), [x, 0, 109], [x, 0, -109], [x, 11, 109]);
    }
    const bounds = corners.map(project);
    const xs = bounds.map(p => p[0]), ys = bounds.map(p => p[1]);
    const left = Math.min(...xs), right = Math.max(...xs);
    const top = Math.min(...ys), bottom = Math.max(...ys);
    const wide = clamp((width / height - 1) / .8, 0, 1);
    scale = Math.min(width * (stage ? .94 - .16 * wide : .94) / (right - left),
                     height * (stage ? .81 : .92) / (bottom - top));
    const bias = clamp(yaw / 19, -1, 1);
    ox = width * (stage ? .5 + .078 * wide * bias : .5) - scale * (left + right) / 2;
    oy = height * (stage ? .467 : .49) - scale * (top + bottom) / 2;
    const a = homogeneous(lid(-153, 201));
    const b = homogeneous(lid(153, 201));
    const d = homogeneous(lid(-153, 9.75));
    function column(p, size) {
      return [(p[0] - a[0]) / size, (p[1] - a[1]) / size, 0, (p[2] - a[2]) / size];
    }
    const matrix = [...column(b, displayWidth), ...column(d, displayHeight),
                    0, 0, 1, 0, a[0], a[1], 0, a[2]];
    return { project, lid, matrix, width, height, scale, yaw, pitch, distance };
  }

  // Rounded profiles for the machined aluminum shell, keycaps and ports.
  function round(x, y, w, h, radius, steps = 7) {
    const result = [];
    const r = Math.min(radius, w / 2, h / 2);
    for (let i = 0; i < 4; i++) {
      const cx = x + (i === 0 || i === 3 ? w - r : r);
      const cy = y + (i < 2 ? h - r : r);
      for (let k = 0; k <= steps; k++) {
        const angle = (i + k / steps) * Math.PI / 2;
        result.push([cx + r * Math.cos(angle), cy + r * Math.sin(angle)]);
      }
    }
    return result;
  }

  function paint(ctx, points, fill, stroke, lineWidth = 1) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i]);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.lineWidth = lineWidth; ctx.strokeStyle = stroke; ctx.stroke(); }
  }

  function gradient(ctx, start, end, colors) {
    const g = ctx.createLinearGradient(...start, ...end);
    colors.forEach(([offset, color]) => g.addColorStop(offset, color));
    return g;
  }

  function drawLid(ctx, view) {
    const { project, lid, scale } = view;
    const pt = (x, y, z) => project(lid(x, y, z));
    const outline = (inset, depth) =>
      round(-160 + inset, inset, 320 - inset * 2, 211 - inset * 2, 10 - inset, 12)
        .map(([x,y]) => pt(x, y, depth));
    const edge = gradient(ctx, pt(-160, 211), pt(160, 0), [
      [0, '#b7b9bd'], [.045, '#595b5f'], [.28, '#29292a'], [.5, '#868789'],
      [.65, '#404146'], [.97, '#16171a'], [1, '#676966']
    ]);
    paint(ctx, outline(.6, -4.6), '#222328', '#46484c', scale * .4);
    paint(ctx, outline(0, -1.6), edge, '#171819', scale * .3);
    paint(ctx, outline(.65, -.65), '#171819');
    paint(ctx, outline(1.2, 0), gradient(ctx, pt(-160, 200), pt(158, 10), [
      [0, '#111215'], [.38, '#050506'], [.74, '#09090b'], [1, '#171719']
    ]), '#0009', scale * .3);
    const lens = pt(0, 205.5);
    ctx.beginPath(); ctx.arc(...lens, scale * 1.2, 0, Math.PI * 2);
    ctx.fillStyle = '#11131b'; ctx.fill();
    ctx.strokeStyle = '#272931'; ctx.lineWidth = scale * .27; ctx.stroke();
    ctx.beginPath(); ctx.arc(lens[0] - scale * .22, lens[1] - scale * .3, scale * .36, 0, Math.PI * 2);
    ctx.fillStyle = '#465776'; ctx.fill();
  }

  function drawKeyboard(ctx, view) {
    const { project, scale } = view;
    const rect = (x, z, w, h, r, y = 11.1) =>
      round(x, z, w, h, r, 3).map(([a, b]) => project([a, y, b]));
    const edge = Math.max(.25, scale * .35);
    paint(ctx, rect(-131, -96, 262, 103, 5), '#16171b', '#9da1a650', edge);
    // Key widths in units, from the function row down to the spacebar.
    const rows = [
      Array(14).fill(1),
      [...Array(13).fill(1), 1.4],
      [1.4, ...Array(13).fill(1)],
      [1.7, ...Array(11).fill(1), 1.7],
      [2.2, ...Array(10).fill(1), 2.2],
      [1, 1, 1, 1.3, 5.1, 1.3, 1, 1, 1, 1]
    ];
    rows.forEach((row, index) => {
      const unit = 257 / row.reduce((sum, n) => sum + n, 0);
      let x = -128.5;
      const z = index === 0 ? -93 : -81 + (index - 1) * 17.3;
      const h = index ? 15.2 : 10.1;
      for (const n of row) {
        const w = n * unit - 1.8;
        paint(ctx, rect(x + .8, z, w, h, 2.3, 11.8), '#090a0e', '#43464c', edge);
        if (scale > 1 && n < 2) {
          paint(ctx, rect(x + w / 2, z + 4, 2.1, 1, .3, 11.9), '#a2a6ad');
        }
        x += n * unit;
      }
    });
    for (const x of [-149, 135]) {
      for (let line = 0; line < 48; line++) {
        paint(ctx, rect(x, -89 + line * 1.85, 14, .55, .27), '#111319aa');
      }
    }
    paint(ctx, rect(-62, 13, 124, 82, 5), '#26292e33', '#191b21', edge);
    paint(ctx, rect(-61.35, 13.55, 122.7, 80.9, 4.6), null, '#ffffff38', edge);
  }

  function drawDeck(ctx, view) {
    const { project, pitch, distance, scale, yaw } = view;
    const pt = (x,y,z) => project([x,y,z]);
    const ring = (pad, y) => round(-160 + pad, -109 + pad, 320 - pad * 2, 218 - pad * 2, 13 - pad, 10)
      .map(([x,z]) => pt(x,y,z));
    const edge = gradient(ctx, pt(-160, 5, 109), pt(160, 5, 109), [
      [0, '#676669'], [.018, '#909198'], [.04, '#3d3e42'], [.21, '#22242a'],
      [.66, '#393a3e'], [.92, '#24252b'], [.977, '#4b4c51'], [1, '#9a9896']
    ]);
    const upper = distance * Math.sin(pitch * rad) > 11;
    const bottom = pitch < 0;
    const underside = gradient(ctx, pt(-160, 0, 95), pt(140, 0, 70), [
      [0,'#3a3330'], [.12, '#17171c'], [.78, '#0d0d10'], [1, '#28252a']
    ]);
    const top = gradient(ctx, pt(-160,11,-92), pt(150,11,90), [
      [0, '#1b1c22'], [.23, '#3d3f45'], [.67, '#686a6e'], [1,'#393b40']
    ]);
    // Draw the far face, the convex rim and then the near face.
    const layers = [[4, .2, '#131318'], [1.3, 1.2, '#25252b'], [.2, 3, '#343337'],
                    [0, 5, edge], [0, 10.3, edge], [.7, 11, '#97989c']];
    if (!upper) layers.reverse();
    let previous;
    for (const [inset, y, color] of layers) {
      const next = ring(inset, y);
      // The silhouette between matching rings is a closed strip.
      if (previous) {
        for (let j = 0; j < next.length; j++) {
          const k = (j + 1) % next.length;
          paint(ctx, [previous[j], previous[k], next[k], next[j]], color, color, .45);
        }
      } else paint(ctx, next, upper ? underside : top);
      previous = next;
    }
    if (upper) {
      paint(ctx, ring(.7,11), top, '#e0e2e55e', scale * .37);
      drawKeyboard(ctx, view);
    }
    if (bottom) {
      paint(ctx, ring(4,.2), underside, '#171719', scale * .5);
      for (const x of [-133, 133]) for (const z of [-87, 87]) {
        const foot = (y, r) => round(x-r, z-r, r*2, r*2, r).map(([a,b])=>pt(a,y,b));
        paint(ctx, foot(0, 10), '#1b191c');
        paint(ctx, foot(-2, 9), '#08080b', '#373436', scale * .4);
      }
    }
    if (Math.abs(yaw) > 10) {
      const side = yaw > 0 ? -160 : 160;
      const port = (z, w, h) => round(z, 6.8 - h/2, w, h, 1.3)
        .map(([a,b])=>pt(side,b,a));
      for (const [z,w,h] of [[-84,16,3.6],[-60,9,3.4],[-44,9,3.4],[-25,4,4]]) {
        paint(ctx, port(z,w,h), '#060609', '#ffffff45', .35 * scale);
      }
    }
    const lip = [[-37,10.9],[-34,8],[34,8],[37,10.9]].map(([x,y]) => pt(x,y,109));
    paint(ctx, lip, '#101115aa', '#999a9b55', .25 * scale);
  }

  function drawPlinth(ctx, view, grain) {
    const {width: w, height: h, project} = view;
    const x = w * (.5 + .04 * Math.sin(view.yaw * rad) / Math.sin(19 * rad));
    const depth = Math.min(w * .06, h * .12);
    const floor = Math.max(...[-160, 160].map(a => project([a, -2, 108])[1]));
    const ridge = view.pitch < 0 ? project([0, -2, 103])[1] : floor + depth * .32;
    const left = [[0, ridge + depth], [x, ridge], [x,h], [0,h]];
    const right = [[x, ridge], [w, ridge + depth], [w,h], [x,h]];
    if (view.pitch >= 0) {
      const plane = [[0, floor], [w * .5, floor - depth * 1.45], [w, floor],
                     [w, ridge + depth], [x, ridge], [0, ridge + depth]];
      paint(ctx, plane, gradient(ctx, [0,floor-depth], [0,ridge+depth],
        [[0,'#161418'], [.52,'#282226'], [1,'#655856']]));
      paint(ctx, plane, ctx.createPattern(grain, 'repeat'));
      ctx.save();
      ctx.clip();
      const footprint = round(-158, -107, 316, 214, 13).map(([a,b]) => project([a,-3,b]));
      ctx.shadowColor = '#040204ee';
      ctx.shadowBlur = view.scale * 8;
      paint(ctx, footprint, '#070507bf');
      ctx.restore();
    }
    paint(ctx, left, gradient(ctx, [0,0], [x,h], [[0,'#15151a'],[1,'#494548']]));
    paint(ctx, right, gradient(ctx, [x,0], [w,h], [[0,'#100f11'],[1,'#302325']]));
    const texture = ctx.createPattern(grain, 'repeat');
    paint(ctx, left, texture, '#b7a7a05e', 1);
    paint(ctx, right, texture, '#100d11aa', 1);
  }

  function makeGrain() {
    const tile = document.createElement('canvas');
    tile.width = tile.height = 160;
    const ctx = tile.getContext('2d');
    const pixels = ctx.createImageData(160, 160);
    let seed = 152;
    for (let i=0; i<pixels.data.length; i+=4) {
      seed = Math.imul(1664525, seed) + 1013904223 | 0;
      const shade = seed < 0 ? 0 : 235;
      pixels.data[i] = pixels.data[i+1] = pixels.data[i+2] = shade;
      pixels.data[i+3] = (seed >>> 24) % (shade ? 24 : 72);
    }
    ctx.putImageData(pixels, 0, 0);
    return tile;
  }

  // Replaceable original screen graphic. A folded wire ribbon, drawn once.
  function artwork() {
    const curves = [];
    for (let i=0; i<=64; i++) {
      const u = i/64;
      const path = `M-60 ${235+u*730} C290 ${-260+u*1240} 500 ${990-u*1230} 834 ${326+u*560} S1340 ${940-u*950} 1510 ${180+u*290}`;
      curves.push(`<path d="${path}" opacity="${(.15+.85*Math.pow(Math.cos(u*9),2)).toFixed(2)}"/>`);
    }
    return `
      <div class="art" aria-hidden="true">
        <svg width="1440" height="900" viewBox="0 0 1440 900" fill="none">
          <defs>
            <linearGradient id="metal" x2="1" y2=".2">
              <stop stop-color="#232427"/><stop offset=".24" stop-color="#d6d3cd"/>
              <stop offset=".4" stop-color="#393c40"/><stop offset=".67" stop-color="#77777a"/>
              <stop offset=".78" stop-color="#f5eee0"/><stop offset="1" stop-color="#1c1e21"/>
            </linearGradient>
          </defs>
          <g stroke="url(#metal)" stroke-width="2.6">${curves.join('')}</g>
          <circle cx="720" cy="448" r="313" stroke="#eee" stroke-width="9" stroke-dasharray="1 10" opacity=".58"/>
          <path d="M35 86h1370M35 818h1370" stroke="#ffffff40"/>
          <g stroke="var(--cy-accent, #ff6229)" stroke-width="6" transform="translate(54 44)">
            <path d="M-19 0h38M0-19v38M-14-14l28 28M14-14l-28 28"/>
          </g>
        </svg>
        <strong></strong>
      </div>`;
  }

  const template = document.createElement('template');
  template.innerHTML = `
    <style>
      :host { display: block; position: relative; width: 100%; aspect-ratio: 1.76; isolation: isolate; }
      :host([hidden]) { display: none; }
      .scene { position: absolute; inset: 0; overflow: hidden; touch-action: pan-y pinch-zoom; outline: 0; }
      :host([stage]) .scene { background: var(--cy-stage, linear-gradient(#401508, #722806 67%, #a34c28)); }
      :host([static]) .scene { touch-action: auto; }
      .scene:focus-visible { outline: 2px solid var(--cy-focus, #327ae0); outline-offset: -3px; }
      canvas, .display { position: absolute; inset: 0 auto auto 0; pointer-events: none; }
      canvas { width: 100%; height: 100%; }
      .display {
        width: ${displayWidth}px; height: ${displayHeight}px;
        transform-origin: 0 0; overflow: hidden; border-radius: 17px 17px 3px 3px;
        will-change: transform;
        background: #08090a; backface-visibility: hidden;
      }
      .display::after {
        content: ""; position: absolute; inset: 0;
        background: linear-gradient(115deg, #ffffff0c, transparent 44%, #dce4ff08 72%, transparent);
        box-shadow: inset 0 0 28px #0008;
      }
      ::slotted(*) { display: block; width: 100%; height: 100%; object-fit: var(--cy-screen-fit, cover); }
      .art { text-align: center; }
      .art svg { position: absolute; inset: 0; }
      strong {
        position: absolute; inset: 0; display: grid; place-content: center;
        font: 790 var(--cy-screen-size, 215px)/.9 var(--cy-font, "Inter Tight", Arial, sans-serif);
        white-space: pre-line;
        letter-spacing: -.037em; color: var(--cy-screen-ink, #c5df93);
      }
    </style>
    <div part="scene" class="scene" role="group">
      <canvas aria-hidden="true"></canvas>
      <div part="screen" class="display"><slot>${artwork()}</slot></div>
      <canvas aria-hidden="true"></canvas>
    </div>`;

  class Laptop extends HTMLElement {
    static observedAttributes = ['yaw', 'pitch', 'opening', 'static', 'stage', 'label', 'screen-title', 'screen-subtitle'];
    constructor() {
      super();
      const root = this.attachShadow({mode:'open'});
      root.append(template.content.cloneNode(true));
      this.scene = root.querySelector('.scene');
      this.display = root.querySelector('.display');
      this.layers = [...root.querySelectorAll('canvas')].map(c => c.getContext('2d'));
      this.resize = new ResizeObserver(() => this.queueRender());
      this.motion = matchMedia('(prefers-reduced-motion: reduce)');
      this.touch = matchMedia('(hover: none) and (pointer: coarse)');
      this.x = this.y = this.tx = this.ty = 0;
      this.frame = 0;
      this.renderFrame = 0;
      this.scene.addEventListener('pointermove', e => {
        if (this.hasAttribute('static') || this.motion.matches || e.pointerType === 'touch' && !e.buttons) return;
        const r = this.scene.getBoundingClientRect();
        this.aim(2 * (e.clientX-r.left)/r.width-1, 1-2 * (e.clientY-r.top)/r.height);
      });
      this.scene.addEventListener('pointerleave', () => this.aim(0, 0));
      this.scene.addEventListener('pointercancel', () => this.aim(0, 0));
      this.scene.addEventListener('pointerup', e => { if(e.pointerType==='touch') this.aim(0, 0); });
      this.scene.addEventListener('blur', () => this.aim(0, 0));
      this.scene.addEventListener('keydown', e => {
        if (this.hasAttribute('static') || e.target !== this.scene) return;
        const keys = {ArrowRight:[.25,0], ArrowLeft:[-.25,0], ArrowUp:[0,.25], ArrowDown:[0,-.25]};
        if (e.key === 'Home') this.aim(0, 0);
        else if (Object.hasOwn(keys, e.key)) this.aim(this.tx+keys[e.key][0], this.ty+keys[e.key][1]);
        else return;
        e.preventDefault();
      });
    }

    connectedCallback() {
      this.resize.observe(this);
      this.motion.addEventListener('change', this.reset);
      this.reset();
    }
    disconnectedCallback() {
      this.resize.disconnect();
      this.motion.removeEventListener('change', this.reset);
      cancelAnimationFrame(this.frame);
      cancelAnimationFrame(this.renderFrame);
      this.frame = 0;
      this.renderFrame = 0;
    }
    attributeChangedCallback(name) {
      if (!this.isConnected) return;
      if (name === 'label' || name.startsWith('screen-')) this.updateLabel();
      else this.reset();
    }

    updateLabel() {
      const lines = [this.getAttribute('screen-title'), this.getAttribute('screen-subtitle')].filter(Boolean);
      this.display.querySelector('strong').textContent = lines.join('\n');
      this.scene.setAttribute('aria-label', this.getAttribute('label') || ['3D laptop', ...lines].join(' · '));
    }

    reset = () => {
      const fixed = this.hasAttribute('static');
      this.scene.tabIndex = fixed ? -1 : 0;
      this.updateLabel();
      this.scene.setAttribute('aria-description', fixed ? '' : 'Use arrow keys to rotate and Home to reset.');
      this.x = this.y = this.tx = this.ty = 0;
      this.queueRender();
    };

    queueRender() {
      if (this.frame || this.renderFrame) return;
      this.renderFrame = requestAnimationFrame(() => {
        this.renderFrame = 0;
        if (!this.frame) this.render();
      });
    }

    aim(x, y) {
      this.tx = clamp(x, -1, 1);
      this.ty = clamp(y, -1, 1);
      if (!this.frame && this.isConnected && (this.tx !== this.x || this.ty !== this.y)) {
        this.lastTime = performance.now();
        this.frame = requestAnimationFrame(this.step);
      }
    }

    step = time => {
      this.frame = 0;
      // Time-based damping keeps the response consistent on slow devices.
      const elapsed = Math.max(1, time - this.lastTime);
      this.lastTime = time;
      const decay = Math.exp(-elapsed / 75);
      const settle = this.motion.matches || (Math.abs(this.tx-this.x)+Math.abs(this.ty-this.y))*decay < .002;
      this.x = settle ? this.tx : this.tx + (this.x - this.tx) * decay;
      this.y = settle ? this.ty : this.ty + (this.y - this.ty) * decay;
      this.render();
      if (!settle) this.frame = requestAnimationFrame(this.step);
    };

    number(name, fallback, min, max) {
      const value = parseFloat(this.getAttribute(name));
      return Number.isFinite(value) ? clamp(value, min, max) : fallback;
    }

    render() {
      const width = this.clientWidth, height = this.clientHeight;
      if (!width || !height) return;
      const stage = this.hasAttribute('stage');
      const yaw = this.number('yaw', stage ? 19 : 23, -45, 45) + this.x * 13;
      const pitch = this.number('pitch', stage ? -5 : 13, -10, 30) + this.y * (stage ? 4 : 9);
      const opening = this.number('opening', stage ? 97 : 103, 90, 122);
      const view = camera(width, height, yaw, pitch, opening, stage);
      const ratio = Math.min(Math.max(1.5, window.devicePixelRatio), this.touch.matches ? 1.5 : 2.5, 3200/Math.max(width,height));
      for (const ctx of this.layers) {
        const w = Math.round(width*ratio), h = Math.round(height*ratio);
        if (ctx.canvas.width !== w || ctx.canvas.height !== h) {
          ctx.canvas.width = w;
          ctx.canvas.height = h;
        }
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        ctx.clearRect(0, 0, width+1, height+1);
      }
      const [back, front] = this.layers;
      if (stage && pitch >= 0) drawPlinth(back, view, this.grain ??= makeGrain());
      drawLid(back, view);
      this.display.style.transform = 'matrix3d(' + view.matrix.join(',') + ')';
      drawDeck(front, view);
      if (stage && pitch < 0) drawPlinth(front, view, this.grain ??= makeGrain());
    }
  }

  customElements.define('cy-laptop', Laptop);
})();
