import { agents } from '@/data/agents';
import type { Tunnel } from '@/hero-elements';
import '../../shared/tunnel-gallery/tunnel.js';

export default function GalleryStage({attach}:{attach:(node:Tunnel|null)=>void}){
  return <cy-tunnel-gallery className="cyrune-gallery" ref={attach} inert aria-hidden="true" guided="" bare="" paused="" bend="0.34">
    {agents.map(a=><img key={a.name} src={a.image} alt={a.name}/>)}
  </cy-tunnel-gallery>;
}
