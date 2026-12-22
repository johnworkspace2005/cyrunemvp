import type { CSSProperties } from 'react';
import { agents } from '@/data/agents';
import './crt-intro.css';

// Offset rows put Milo at the optical centre of the camera push.
const rows = [
  [null, null, null, null, null],
  [null, 1, 3, null],
  [null, 0, 2, 4, null],
  [null, null, null, null],
] as const;

export function CrtIntro({onFinish}:{onFinish:()=>void}) {
  return <div className="crt-room" aria-hidden="true"
    onAnimationEnd={event=>{
      if(event.animationName==='crt-flight')onFinish();
    }}>
    <div className="crt-wall">
      {rows.map((row,y)=><div key={y} className="crt-row">
        {row.map((id,x)=>{
          const agent=id===null?null:agents[id];

          return <div className="crt-unit" key={x} style={{
            '--boot':(.12+(id??0)*.14)+'s'
          } as CSSProperties}>
            <div className={'crt-glass'+(id===2?' crt-centre':'')}>
              {agent ? <div className="crt-feed">
                <img src={agent.image} alt="" draggable={false}/>
                <strong>{agent.name}</strong>
              </div> : (x+y)%2 ? <div className="crt-bars"/> :
                <svg viewBox="0 0 240 120" className="crt-wave">
                  <path d="M0 60H40L47 47L57 74L69 31L82 90L98 12L113 108L128 23L142 89L156 36L168 77L180 47L190 60H240"/>
                </svg>}
            </div>
            <div className="crt-console"><i/><i/><i/><b/></div>
          </div>;
        })}
      </div>)}
    </div>
  </div>;
}

