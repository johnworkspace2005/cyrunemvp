import { accentCoverage, accentCurve, cookieColors, cookieRamp, materialCurve } from '@/data/cookie-colors';

const [paperRed,paperGreen,paperBlue]=cookieRamp(cookieColors.paper,materialCurve);
const [limeRed,limeGreen,limeBlue]=cookieRamp(cookieColors.lime,accentCurve);

// Use the same palette for still and animated renders without replacing their frames.
export function CookiePalette(){
  return <svg aria-hidden="true" className="cookie-color-definitions" width="0" height="0">
    <defs><filter id="cyrune-cookie-palette" x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0 1" result="opaque"/>
      <feColorMatrix in="opaque" type="saturate" values="0" result="luminance"/>
      <feComponentTransfer in="luminance" result="paperMaterial">
        <feFuncR type="table" tableValues={paperRed.join(' ')}/>
        <feFuncG type="table" tableValues={paperGreen.join(' ')}/>
        <feFuncB type="table" tableValues={paperBlue.join(' ')}/>
      </feComponentTransfer>
      <feComponentTransfer in="luminance" result="limeMaterial">
        <feFuncR type="table" tableValues={limeRed.join(' ')}/>
        <feFuncG type="table" tableValues={limeGreen.join(' ')}/>
        <feFuncB type="table" tableValues={limeBlue.join(' ')}/>
      </feComponentTransfer>
      <feColorMatrix in="opaque" type="matrix" values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1" result="red"/>
      <feColorMatrix in="opaque" type="matrix" values="0 1 0 0 0  0 1 0 0 0  0 1 0 0 0  0 0 0 0 1" result="green"/>
      <feColorMatrix in="opaque" type="matrix" values="0 0 1 0 0  0 0 1 0 0  0 0 1 0 0  0 0 0 0 1" result="blue"/>
      <feBlend in="red" in2="green" mode="lighten" result="high"/>
      <feBlend in="high" in2="blue" mode="lighten" result="max"/>
      <feBlend in="red" in2="green" mode="darken" result="low"/>
      <feBlend in="low" in2="blue" mode="darken" result="min"/>
      <feBlend in="max" in2="min" mode="difference" result="chroma"/>
      {/* Limit the lime finish to the colored details in the original render. */}
      <feComponentTransfer in="chroma" result="accentChroma">
        <feFuncR type="table" tableValues={accentCoverage.join(' ')}/>
      </feComponentTransfer>
      <feColorMatrix in="accentChroma" type="matrix"
        values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0" result="accentMask"/>
      <feComposite in="limeMaterial" in2="accentMask" operator="in" result="limeDetails"/>
      <feBlend in="limeDetails" in2="paperMaterial" mode="normal"/>
      <feComposite in2="SourceAlpha" operator="in"/>
    </filter></defs>
  </svg>;
}
