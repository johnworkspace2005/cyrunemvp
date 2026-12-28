'use client';

import { useEffect, useRef } from 'react';
import './FaultyTerminal.css';

const CLICK_SECONDS = { glitch: 0.7, degauss: 1.6 };
const GLYPHS = { blocks: 0, dots: 1, characters: 2 };
const CLICKS = { none: 0, glitch: 1, degauss: 2 };
const clamp = (value,min,max) => Math.min(max,Math.max(min,value));

export default function FaultyTerminal({
  scale = 1,
  gridMul = [2, 1],
  digitSize = 1.5,
  timeScale = 0.3,
  pause = false,
  scanlineIntensity = 0.3,
  glitchAmount = 1,
  flickerAmount = 1,
  noiseAmp = 1,
  chromaticAberration = 0,
  dither = 0,
  curvature = 0.2,
  tint = '#ffffff',
  mouseReact = true,
  mouseStrength = 0.2,
  pageLoadAnimation = true,
  brightness = 1,
  glyphs = 'blocks',
  glow = 0.5,
  persistence = 0.5,
  scramble = 0.5,
  mouseGlow = 0.6,
  vignette = 0.25,
  clickEffect = 'glitch',
  variation,
  lightMode = false,
  dpr,
  className = '',
  style = undefined,
  ...rest
}) {
  const containerRef = useRef(null);
  const workerRef = useRef(null);
  const settings = {
    scale: Math.max(0.05, scale),
    gridX: Math.max(0.1, (gridMul?.[0] ?? 2) * 15),
    gridY: Math.max(0.1, (gridMul?.[1] ?? 1) * 15),
    digitSize,
    timeScale,
    pause,
    scanlineIntensity,
    glitchAmount,
    flickerAmount,
    noiseAmp,
    chromaticAberration,
    dither: typeof dither === 'boolean' ? (dither ? 1 : 0) : dither,
    curvature,
    tint,
    mouseReact,
    mouseStrength,
    pageLoadAnimation,
    brightness,
    glyphs: GLYPHS[glyphs] ?? 0,
    glow: clamp(glow, 0, 3),
    persistence: clamp(persistence, 0, 1),
    scramble: clamp(scramble, 0, 1),
    mouseGlow: clamp(mouseGlow, 0, 1),
    vignette: clamp(vignette, 0, 1),
    clickEffect: CLICKS[clickEffect] ?? 0,
    clickSeconds: CLICK_SECONDS[clickEffect] ?? 1,
    variation,
    lightMode,
    dpr
  };
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  useEffect(() => {
    const container=containerRef.current;
    if(!container || !HTMLCanvasElement.prototype.transferControlToOffscreen || typeof Worker!=='function')return;
    const canvas=document.createElement('canvas');
    canvas.className='faulty-terminal-canvas';
    canvas.setAttribute('aria-hidden','true');
    const surface=canvas.transferControlToOffscreen();
    const worker=new Worker(new URL('./faulty-terminal-worker.js',import.meta.url),{type:'module'});
    workerRef.current=worker;
    container.append(canvas);

    const dimensions=()=>({width:container.clientWidth,height:container.clientHeight,dpr:window.devicePixelRatio});
    const sendResize=()=>worker.postMessage({type:'resize',...dimensions()});
    const visibility=()=>worker.postMessage({type:'visibility',visible:!document.hidden});
    const sendPointer=(event,down=false)=>{
      const rect=container.getBoundingClientRect();
      if(!rect.width || !rect.height)return;
      const x=(event.clientX-rect.left)/rect.width;
      const y=1-(event.clientY-rect.top)/rect.height;
      worker.postMessage({type:'pointer',x,y,inside:x>=0&&x<=1&&y>=0&&y<=1,down});
    };
    const move=event=>sendPointer(event);
    const click=event=>sendPointer(event,true);
    const leave=()=>worker.postMessage({type:'pointer',inside:false});
    const observer=new ResizeObserver(sendResize);
    const release=()=>{
      delete container.dataset.rendering;
      observer.disconnect();
      document.removeEventListener('visibilitychange',visibility);
      document.documentElement.removeEventListener('pointerleave',leave);
      window.removeEventListener('pointermove',move);
      window.removeEventListener('pointerdown',click);
      worker.terminate();
      if(workerRef.current===worker)workerRef.current=null;
      canvas.remove();
    };
    worker.onmessage=({data})=>{
      if(data==='ready')container.dataset.rendering='webgl';
      else if(data==='fallback')release();
    };
    worker.onerror=release;
    worker.postMessage({
      type:'init',canvas:surface,settings:settingsRef.current,...dimensions(),
      reduce:matchMedia('(prefers-reduced-motion: reduce)').matches,initialVisible:!document.hidden
    },[surface]);
    observer.observe(container);
    document.addEventListener('visibilitychange',visibility);
    document.documentElement.addEventListener('pointerleave',leave);
    window.addEventListener('pointermove',move,{passive:true});
    window.addEventListener('pointerdown',click,{passive:true});
    return release;
  }, []);

  useEffect(() => {
    workerRef.current?.postMessage({type:'settings',settings:settingsRef.current});
  });

  return <div ref={containerRef} className={`faulty-terminal-container${className ? ` ${className}` : ''}`}
    style={style} {...rest}/>;
}
