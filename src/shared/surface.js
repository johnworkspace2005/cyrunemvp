/* <cy-surface> · standalone Web Component */
(() => {
  'use strict';
  if (customElements.get('cy-surface')) return;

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
      :host {
        display: block;
        border-radius: var(--cy-radius, 16px);
        background: var(--cy-background,
          radial-gradient(ellipse 32% 77% at 77% 44%, #ebf2fb 0 45%, transparent 100%),
          radial-gradient(ellipse 17% 20% at 1% 38%, #b3caea 0 11%, transparent 100%),
          radial-gradient(ellipse 22% 20% at 6% 100%, #c2d5f0, transparent 100%),
          radial-gradient(ellipse 40% 44% at 9% 12%, #bbcfec 0 11%, transparent 100%),
          linear-gradient(90deg, #b6cceb, #cfdcee 34%, #dce8f8 70%, #ccdcf2));
      }
    </style>
    <slot></slot>`;

  customElements.define('cy-surface', class extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: 'open' }).append(template.content.cloneNode(true));
    }
  });
})();
