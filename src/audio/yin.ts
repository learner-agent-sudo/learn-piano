// YIN pitch detection (de Cheveigné & Kawahara, 2002). Monophonic only.

export interface PitchResult {
  freq: number;
  /** 0..1, higher is more confident (1 - YIN aperiodicity). */
  clarity: number;
}

export interface YinOptions {
  sampleRate: number;
  threshold?: number;
  minFreq?: number;
  maxFreq?: number;
}

export function detectPitch(buf: Float32Array, opts: YinOptions): PitchResult | null {
  const { sampleRate, threshold = 0.15, minFreq = 50, maxFreq = 2000 } = opts;
  const minTau = Math.max(2, Math.floor(sampleRate / maxFreq));
  const maxTau = Math.min(Math.floor(buf.length / 2), Math.ceil(sampleRate / minFreq));
  if (maxTau <= minTau + 2) return null;
  const w = buf.length - maxTau;

  // Difference function and cumulative mean normalised difference.
  const d = new Float32Array(maxTau + 1);
  for (let tau = 1; tau <= maxTau; tau++) {
    let sum = 0;
    for (let i = 0; i < w; i++) {
      const diff = buf[i] - buf[i + tau];
      sum += diff * diff;
    }
    d[tau] = sum;
  }
  const cmnd = new Float32Array(maxTau + 1);
  cmnd[0] = 1;
  let running = 0;
  for (let tau = 1; tau <= maxTau; tau++) {
    running += d[tau];
    cmnd[tau] = running > 0 ? (d[tau] * tau) / running : 1;
  }

  // First dip below the threshold, then walk to its local minimum.
  let tau = -1;
  for (let t = minTau; t <= maxTau; t++) {
    if (cmnd[t] < threshold) {
      while (t + 1 <= maxTau && cmnd[t + 1] < cmnd[t]) t++;
      tau = t;
      break;
    }
  }
  if (tau < 0) return null;

  // Parabolic interpolation for sub-sample accuracy.
  let better = tau;
  if (tau > 1 && tau < maxTau) {
    const a = cmnd[tau - 1], b = cmnd[tau], c = cmnd[tau + 1];
    const denom = a + c - 2 * b;
    if (denom !== 0) better = tau + (a - c) / (2 * denom);
  }
  return { freq: sampleRate / better, clarity: Math.max(0, 1 - cmnd[tau]) };
}

export function rms(buf: Float32Array): number {
  let s = 0;
  for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
  return Math.sqrt(s / buf.length);
}
