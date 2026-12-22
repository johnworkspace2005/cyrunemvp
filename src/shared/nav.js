/* <cy-nav> · standalone Web Component */
(() => {
  'use strict';
  if (customElements.get('cy-nav')) return;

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
      a, button, ::slotted(a) { color: inherit; text-decoration: none; font: inherit; letter-spacing: inherit; }
      button { background: none; border: 0; cursor: pointer; padding: 0; }
      :focus-visible, ::slotted(:focus-visible) { outline: 2px solid var(--cy-focus, #124bb4); outline-offset: 3px; }
      @media (prefers-reduced-motion: reduce) {
        *, *::before, *::after, ::slotted(*) { transition: none !important; animation: none !important; }
      }
      :host { display: block; pointer-events: none; }
      nav {
        display: flex; align-items: center; gap: 16px;
        width: max-content; padding: 6px 6px 6px 16px;
        border-radius: 8px; background: var(--cy-paper, white);
        position: relative; z-index: 1; pointer-events: auto;
      }
      .brand { display: grid; place-items: center; min-width: 43px; }
      .brand ::slotted(a) {
        position: relative;
        font-size: 18px; line-height: 18px;
        background: var(--cy-mark, #d7e3f5);
        border-inline: 1.5px solid var(--cy-mark-edge, #97b6ed);
        padding-inline: 2px;
      }
      .brand ::slotted(a)::before, .brand ::slotted(a)::after {
        position: absolute; content: ""; width: 5px; height: 5px; border-radius: 50%; background: var(--cy-mark-edge, #97b6ed);
      }
      .brand ::slotted(a)::before { left: -3px; top: -3px; }
      .brand ::slotted(a)::after { right: -3px; bottom: -3px; }
      .links { display: flex; gap: 4px; counter-reset: item; }
      .links ::slotted(a) {
        display: flex; align-items: center; gap: 5px;
        min-height: 31px; padding: 0 11px;
        border-radius: 4px;
        counter-increment: item;
        transition: background-color 140ms ease;
      }
      .links ::slotted(a)::before { content: counter(item) / ""; font-size: 8px; line-height: 10px; }
      .links ::slotted(a:hover), .links ::slotted([aria-current="page"]) { background: var(--cy-selected, #f6f6f6); }
      button { display: none; position: relative; width: 44px; height: 44px; }
      button::before, button::after {
        content: ""; position: absolute; left: 15px; width: 14px; height: 1.5px;
        background: currentColor; transition: transform 160ms ease;
      }
      button::before { top: 18px; }
      button::after { bottom: 18px; }
      :host([open]) button::before { transform: translateY(3.25px) rotate(45deg); }
      :host([open]) button::after { transform: translateY(-3.25px) rotate(-45deg); }
      @media (pointer: coarse) {
        .links ::slotted(a), .brand { min-height: 44px; }
        nav { padding-block: 1px; }
      }
      :host([compact]) nav { padding: 1px 1px 1px 14px; width: 100%; justify-content: space-between; }
      :host([compact]) button { display: block; }
      :host([compact]) .links {
        position: absolute; inset: calc(100% + 4px) 0 auto;
        padding: 6px; border-radius: 8px; gap: 0;
        flex-direction: column; background: var(--cy-paper, white);
        box-shadow: 0 12px 30px #32496f16;
      }
      :host([compact]:not([open])) .links { display: none; }
      :host([compact]) .links ::slotted(a) { min-height: 44px; }
    </style>
    <nav aria-label="Main" part="bar">
      <div class="brand"><slot name="brand"></slot></div>
      <button type="button" aria-label="Open menu" aria-controls="links" aria-expanded="false"></button>
      <div class="links" id="links"><slot></slot></div>
    </nav>`;

  customElements.define('cy-nav', class extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: 'open' }).append(template.content.cloneNode(true));
      this.setup();
    }

    setup() {
      this.toggle = this.shadowRoot.querySelector('button');
      this.toggle.addEventListener('click', () => this.setOpen(!this.hasAttribute('open')));
      this.addEventListener('keydown', event => {
        if (event.key === 'Escape' && this.hasAttribute('open')) {
          this.setOpen(false);
          this.toggle.focus();
        }
      });
      this.addEventListener('click', event => {
        if (event.target.closest('a') && this.hasAttribute('open')) {
          this.setOpen(false);
          this.toggle.focus({ preventScroll: true });
        }
      });
      this.addEventListener('focusout', () => queueMicrotask(() => {
        if (!this.matches(':focus-within')) this.setOpen(false);
      }));
      this.outside = event => {
        if (!event.composedPath().includes(this)) this.setOpen(false);
      };
      this.observer = new ResizeObserver(([entry]) => {
        const hero = this.closest('cy-hero');
        const compact = hero ? hero.clientWidth < 768 : entry.contentRect.width < 480;
        this.toggleAttribute('compact', compact);
        if (!compact) this.setOpen(false);
      });
    }
    setOpen(open) {
      this.toggleAttribute('open', open);
      this.toggle.setAttribute('aria-expanded', String(open));
      this.toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      if (open) this.ownerDocument.addEventListener('pointerdown', this.outside);
      else this.ownerDocument.removeEventListener('pointerdown', this.outside);
    }
    connectedCallback() { this.observer.observe(this); }
    disconnectedCallback() { this.observer.disconnect(); this.setOpen(false); }
  });
})();

