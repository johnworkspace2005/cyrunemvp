export const cookieColors={
  paper:[250,248,243],
  ink:[8,9,11],
  lime:[205,242,43],
};

export const materialCurve=[0,.23,.48,.75,1];
export const accentCurve=[0,.71,.96,1,1];
export const accentCoverage=[0,0,.20,.66,.94,1,1,1,1,1,1];

// Keep the material shading when translating a highlight or a shadow to a brand color.
export function cookieRamp(destination,curve){
  return cookieColors.ink.map((shadow,channel)=>
    curve.map(light=>(shadow+(destination[channel]-shadow)*light)/255));
}
