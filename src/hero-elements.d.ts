import type { HTMLAttributes, Ref } from 'react';

export interface Tunnel extends HTMLElement {
  seekItem(index:number,focus:number):void;
}

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'cy-laptop': HTMLAttributes<HTMLElement> & {yaw:string; pitch:string; opening:string; label:string};
      'cy-hero': HTMLAttributes<HTMLElement>;
      'cy-surface': HTMLAttributes<HTMLElement>;
      'cy-nav': HTMLAttributes<HTMLElement>;
      'cy-tunnel-gallery': HTMLAttributes<Tunnel> & {
        ref:Ref<Tunnel>; guided:string; bare:string; paused:string; bend:string;
      };
    }
  }
}
