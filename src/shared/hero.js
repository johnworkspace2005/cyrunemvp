/* <cy-hero> · standalone Web Component */
(() => {
  'use strict';
  if (customElements.get('cy-hero')) return;

  const template = document.createElement('template');
  template.innerHTML = `
    <style>
      :host {
        display: inline-block;
        color: var(--cy-ink, #101010);
        font: 450 14px/1.15 var(--cy-font, "Inter Tight", "Helvetica Neue", Arial, sans-serif);
        letter-spacing: -.02em;
      }
      :host([hidden]) { display: none !important; }
      *, *::before, *::after { box-sizing: border-box; }
      .canvas {
        display: block;
        border-radius: var(--cy-radius, 16px);
        background: var(--cy-background,
          radial-gradient(ellipse 32% 77% at 77% 44%, #ebf2fb 0 45%, transparent 100%),
          radial-gradient(ellipse 17% 20% at 1% 38%, #b3caea 0 11%, transparent 100%),
          radial-gradient(ellipse 22% 20% at 6% 100%, #c2d5f0, transparent 100%),
          radial-gradient(ellipse 40% 44% at 9% 12%, #bbcfec 0 11%, transparent 100%),
          linear-gradient(90deg, #b6cceb, #cfdcee 34%, #dce8f8 70%, #ccdcf2));
      }
      :host { display: block; container: cyrune / inline-size; }
      .frame {
        --edge: var(--cy-edge, 20px);
        --tile: var(--cy-tile, clamp(50px, min(2.083cqw + 30px, 7.83svh), 70px));
        --clearance: 68px;
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        padding: var(--edge);
        background: var(--cy-paper, white);
        isolation: isolate;
      }
      .frame > * { grid-area: 1/1; }
      .canvas {
        position: relative;
        min-height: max(620px, var(--cy-height, 100svh) - 2 * var(--edge));
        overflow: clip;
      }
      .nav { position: absolute; inset: 12px 12px auto; z-index: 4; pointer-events: none; }
      .nav ::slotted(:not(cy-nav)) { pointer-events: auto; }
      .actions, .foot { position: relative; z-index: 2; }
      .actions { justify-self: end; align-self: start; display: flex; align-items: center; gap: 12px; margin: 14px 12px; }
      .foot { align-self: end; margin: 0 22px 22px; }
      ::slotted([slot="identity"]) {
        position: absolute;
        left: 50%;
        top: 54.7%;
        transform: translate(-50%, -50%);
        z-index: 1;
      }
      ::slotted(cy-project) {
        position: absolute;
        left: var(--cy-x, var(--x, 50%));
        top: min(var(--cy-y, var(--y, 50%)), calc(100% - var(--tile) / 2 - var(--clearance)));
        transform: translate(-50%, calc(var(--tile) / -2));
        --cy-icon-size: var(--tile);
      }
      ::slotted([position="upper-left"])   { --x: 8.37%;  --y: 29.33%; --px: 14%; --py: 23%; }
      ::slotted([position="middle-left"])  { --x: 23.02%; --y: 55.98%; --px: 50%; --py: 19%; }
      ::slotted([position="lower-left"])   { --x: 12.67%; --y: 86.22%; --px: 14%; --py: 87%; }
      ::slotted([position="upper-right"])  { --x: 73.66%; --y: 24.66%; --px: 86%; --py: 24%; }
      ::slotted([position="middle-right"]) { --x: 91.52%; --y: 46.58%; --px: 50%; --py: 84%; }
      ::slotted([position="lower-right"])  { --x: 86.60%; --y: 85.25%; --px: 86%; --py: 88%; }

      @media (pointer: coarse) {
        /* The touch footer is 30px taller than the mouse version. */
        .frame { --clearance: 98px; }
      }
      @container cyrune (width < 960px) {
        ::slotted([slot="clock"]) { display: none; }
        .frame > .foot { grid-area: auto; margin: 0; }
        .foot ::slotted(*) { margin: 20px 12px 4px; }
        ::slotted([slot="identity"]) { top: 56.7%; }
        ::slotted(cy-project) { top: var(--cy-y, var(--y, 50%)); font-size: 12px; }
      }
      @container cyrune (width < 768px) {
        .frame { --edge: var(--cy-edge, 16px); --tile: var(--cy-tile, 52px); }
        .canvas { min-height: max(760px, var(--cy-height, 100svh) - 2 * var(--edge)); }
        .frame > .actions {
          grid-area: auto;
          justify-self: center;
          flex-wrap: wrap;
          justify-content: center;
          margin: 0;
        }
        .actions ::slotted([slot="status"]), .actions ::slotted([slot="contact"]) { margin-top: 16px; }
        ::slotted([slot="identity"]) { top: 56.5%; }
        ::slotted(cy-project) {
          left: var(--cy-phone-x, var(--px, 50%));
          top: var(--cy-phone-y, var(--py, 50%));
        }
      }
    </style>
    <div class="frame" part="frame">
      <div class="canvas" part="canvas">
        <div class="nav"><slot name="nav"></slot></div>
        <slot name="identity"></slot>
        <slot></slot>
      </div>
      <div class="actions" part="actions">
        <slot name="clock"></slot><slot name="status"></slot><slot name="contact"></slot>
      </div>
      <div class="foot"><slot name="footer"></slot></div>
    </div>`;

  customElements.define('cy-hero', class extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: 'open' }).append(template.content.cloneNode(true));
    }
  });
})();
