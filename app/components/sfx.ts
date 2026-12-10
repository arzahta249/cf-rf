let ctx: AudioContext | null = null;
let muted = false;

function get(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

export function setSfxMuted(m: boolean) {
  muted = m;
}

function noise(
  c: AudioContext,
  dur: number,
  from: number,
  to: number,
  vol: number,
  type: BiquadFilterType = "bandpass"
) {
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    const t = i / len;
    d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * t) ** 1.4;
  }
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = type;
  f.frequency.setValueAtTime(from, c.currentTime);
  f.frequency.exponentialRampToValueAtTime(to, c.currentTime + dur);
  f.Q.value = 0.8;
  const g = c.createGain();
  g.gain.value = vol;
  src.connect(f);
  f.connect(g);
  g.connect(c.destination);
  src.start();
}

/** suara membalik halaman */
export function sfxFlip() {
  if (muted) return;
  const c = get();
  if (!c) return;
  noise(c, 0.55, 900, 3800, 0.22);
}

/** suara membuka buku */
export function sfxOpen() {
  if (muted) return;
  const c = get();
  if (!c) return;
  noise(c, 0.7, 400, 2200, 0.2);
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = "sine";
  o.frequency.setValueAtTime(110, c.currentTime);
  o.frequency.exponentialRampToValueAtTime(55, c.currentTime + 0.25);
  g.gain.setValueAtTime(0.18, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.3);
  o.connect(g);
  g.connect(c.destination);
  o.start();
  o.stop(c.currentTime + 0.32);
}

/** denting lembut saat memilih bingkai */
export function sfxChime() {
  if (muted) return;
  const c = get();
  if (!c) return;
  [880, 1318.5, 1760].forEach((f, i) => {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = "sine";
    o.frequency.value = f;
    const t = c.currentTime + i * 0.07;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.09, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
    o.connect(g);
    g.connect(c.destination);
    o.start(t);
    o.stop(t + 1.15);
  });
}
