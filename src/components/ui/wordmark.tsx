// CYRUNE 01 — Orbit. Inherit the light or dark foreground from each placement.
export function OrbitLogo() {
  return <svg className="orbit-logo" viewBox="0 0 200 200" fill="currentColor" aria-hidden="true">
    <path d="M170 54a81 81 0 1 0 0 92l-33-22a41 41 0 1 1 0-48Z" transform="translate(-2)"/>
    <circle cx="148" cy="100" r="20" fill="var(--lime)"/>
  </svg>;
}

export function Wordmark() {
  return <svg viewBox="0 0 246 32" fill="none" stroke="currentColor" strokeWidth="4.5">
      <path d="M33 5H17a11 11 0 0 0 0 22h16 M42 4l15 14L72 4 M57 17v12 M84 29V5h20a7 7 0 0 1 0 14H86 M100 19l12 10 M124 3v14q0 10 14 10t14-10V3 M167 29V5h2l25 22h2V3 M241 5h-29v22h29 M213 16h24"/>
    </svg>;
}
