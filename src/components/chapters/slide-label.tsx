import type { ReactNode } from 'react';

// Kokonut UI Slide Text Button by @kokonut-labs (MIT, see Kokonut-LICENSE.txt).
// The parent anchor owns navigation and the accessible label in this Vite app.
export function SlideLabel({children}:{children:ReactNode}){
  return <span className="roll-window">
    <span className="roll-grid">
      <span>{children}</span>
      <span aria-hidden="true">{children}</span>
    </span>
  </span>;
}
