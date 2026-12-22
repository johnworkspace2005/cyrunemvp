import './evening-scene.css';

export function EveningScene(){
  return <div className="evening-scene">
    <div className="evening-sun" aria-hidden="true"/>
    <img className="evening-nila" src="/assets/nila-evening.webp"
      width={1254} height={1254} loading="lazy" decoding="async"
      alt="Nila working on a laptop from a cloud at sunset."/>
    <svg className="evening-stars" viewBox="0 0 600 600" aria-hidden="true">
      <defs>
        <path id="evening-glint" d="M0 -23C2 -6 4 -3 17 0C4 3 2 6 0 23C-2 6 -4 3 -17 0C-4 -3 -2 -6 0 -23Z"/>
      </defs>
      <g transform="translate(75 134) rotate(10)"><use href="#evening-glint"/></g>
      <g transform="translate(50 166) scale(.42)"><use href="#evening-glint"/></g>
      <g transform="translate(486 102) scale(.62)"><use href="#evening-glint"/></g>
      <g transform="translate(574 267) rotate(13) scale(.91)"><use href="#evening-glint"/></g>
      <g transform="translate(545 236) scale(.4)"><use href="#evening-glint"/></g>
    </svg>
  </div>
}
