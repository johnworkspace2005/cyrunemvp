// Text-only adaptation of the supplied React Bits PromptBar.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import './PromptBar.css';

const VERTEX = `#version 300 es
out vec2 uv;
void main(){
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  uv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 uv;
uniform float time;
uniform float power;
uniform vec3 accent;
out vec4 fragColor;

float grain(vec2 p) {
  return fract(52.982 * fract(dot(p, vec2(0.06711,0.00584))));
}

void main(){
  float t = time * 0.75;
  float x = uv.x;
  float y = uv.y;
  float edge = pow(abs(x * 2.0 - 1.0), 3.0);
  float z = y / (0.27 + edge * 0.5 + power * 0.10);
  float flute = fract(uv.x * 64.0 + y * (2.9 * x - 1.45)) - 0.5;
  float lens = flute / sqrt(0.35 - flute * flute);
  float a = x * 7.0 + 1.25 * sin(x * 3.2 + t) + 0.15 * lens;
  float v = z * 2.3 - a - 0.95 * sin(1.7 * a - t - z) + sin(t) * 2.2;
  float f = 0.5 + 0.5 * cos(v * 2.0);
  float shine = pow(f, 7.0) * (0.4 + 0.3 * cos(a + 1.6 * t));
  float light = 0.23 + f * 0.72 + shine + 0.085 * lens;
  light *= exp(-z * 1.72) * (1.4 + power * 0.84);
  float bloom = smoothstep(0.64, 2.1, light);
  vec3 c = mix(accent * vec3(0.58,0.32,0.9), accent, smoothstep(0.0,0.6,light));
  c = mix(c, vec3(0.88,0.82,1.0), bloom);
  float alpha = (1.0 - exp(-light * 1.35)) * (1.0 - smoothstep(0.18, 0.79, y));
  alpha *= 1.0 - 0.56 * smoothstep(0.055, 0.25, y);
  alpha += (grain(gl_FragCoord.xy)-0.5) * 0.12 * smoothstep(0.0,0.18,alpha);
  fragColor = vec4(c, clamp(alpha,0.0,1.0));
}`;
export default function PromptBar({ inputRef, value, onChange, onSend, sparkBoost = 1.8 }) {
  const lightRef = useRef(null);
  const charge = useRef(0);
  const [reduce, setReduce] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduce(query.matches);
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  useLayoutEffect(() => {
    const el = inputRef.current;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 5 * 22) + 'px';
  }, [inputRef, value]);

  useEffect(() => {
    const canvas = lightRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl2', { premultipliedAlpha: false, antialias: false, depth: false });
    if (!gl) return;
    const still = reduce || sparkBoost <= 0;
    let frame = 0;
    let last = 0;
    let t = 0;
    let energy = 0;
    let visible = false;
    let program = null;
    let time = null;
    let power = null;
    charge.current = still ? 0 : 1;

    const draw = now => {
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      charge.current *= Math.exp(-3.2 * dt);
      energy += (charge.current - energy) * (1 - Math.exp(-12 * dt));
      t += dt * (0.52 + energy * 0.82);
      gl.uniform1f(time, t);
      gl.uniform1f(power, energy);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!still) frame = requestAnimationFrame(draw);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible && program) draw(performance.now());
    };
    const init = () => {
      const next = gl.createProgram();
      if (!next) return;
      const attach = (type, source) => {
        const shader = gl.createShader(type);
        if (!shader) return;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(next, shader);
        gl.deleteShader(shader);
      };
      attach(gl.VERTEX_SHADER, VERTEX);
      attach(gl.FRAGMENT_SHADER, FRAGMENT);
      gl.linkProgram(next);
      if (!gl.getProgramParameter(next, gl.LINK_STATUS)) {
        gl.deleteProgram(next);
        return;
      }
      program = next;
      gl.useProgram(program);
      canvas.dataset.active = 'true';
      time = gl.getUniformLocation(program, 'time');
      power = gl.getUniformLocation(program, 'power');
      const rgb = getComputedStyle(canvas).color.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      const [r, g, b] = rgb ? rgb.slice(1).map(Number) : [144, 91, 255];
      gl.uniform3f(gl.getUniformLocation(program, 'accent'), r / 255, g / 255, b / 255);
      sync();
    };
    const lost = event => {
      event.preventDefault();
      delete canvas.dataset.active;
      cancelAnimationFrame(frame);
      program = null;
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(canvas);
    canvas.addEventListener('webglcontextlost', lost);
    canvas.addEventListener('webglcontextrestored', init);
    init();
    return () => {
      observer.disconnect();
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', init);
      cancelAnimationFrame(frame);
      gl.useProgram(null);
      gl.deleteProgram(program);
    };
  }, [reduce, sparkBoost]);

  return (
    <form className="prompt-bar__field"
      onSubmit={event => {
        event.preventDefault();
        if (value.trim()) onSend(value.trim());
      }}>
      <canvas ref={lightRef} width={896} height={200} className="prompt-bar__light" aria-hidden="true" />
      <textarea ref={inputRef} rows={1} className="prompt-bar__input"
        placeholder="Ask CYRUNE anything…" aria-label="Your question" enterKeyHint="send"
        autoComplete="off" value={value} maxLength={600}
        onChange={event => {
          if (!reduce) charge.current = Math.min(1, charge.current + 0.38 * sparkBoost);
          onChange(event.target.value);
        }}
        onKeyDown={event => {
          if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault();
            event.currentTarget.form.requestSubmit();
          }
        }}
      />
      <button type="submit" className="prompt-bar__send" aria-label="Send message" disabled={!value.trim()}>
        <Send size={19} aria-hidden="true" />
      </button>
    </form>
  );
}
