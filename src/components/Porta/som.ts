/** Rangido de dobradiça gerado em código, sem arquivo de áudio. Só carrega se a pessoa ligar o som. */
const DURACAO = 1.5;
const RESSONANCIAS = [
  { hz: 410, queda: 38, peso: 1 },
  { hz: 930, queda: 60, peso: 0.55 },
  { hz: 1720, queda: 95, peso: 0.28 },
];

/** A dobradiça prende e solta: cada soltura é um estalo que faz a madeira ressoar. */
export function sintetizarRangido(taxa: number): Float32Array<ArrayBuffer> {
  const som = new Float32Array(Math.floor(taxa * DURACAO));
  let t = 0.03;
  while (t < DURACAO - 0.12) {
    const u = t / DURACAO;
    const forca = Math.sin(Math.PI * u) ** 0.7 * (0.65 + Math.random() * 0.35);
    const tom = 1 + 0.22 * Math.sin(u * 5.2) + (Math.random() - 0.5) * 0.03;
    const inicio = Math.floor(t * taxa);
    const fim = Math.min(som.length, inicio + Math.floor(taxa * 0.09));
    for (let i = inicio; i < fim; i++) {
      const s = (i - inicio) / taxa;
      let v = 0;
      for (const r of RESSONANCIAS) v += r.peso * Math.exp(-s * r.queda) * Math.sin(6.2832 * r.hz * tom * s);
      som[i]! += v * forca;
    }
    t += 1 / (26 + 34 * Math.sin(Math.PI * u) + Math.random() * 6);
  }
  const pico = som.reduce((m, v) => Math.max(m, Math.abs(v)), 0) || 1;
  return som.map((v, i) => (v / pico) * Math.min(1, (som.length - i) / (taxa * 0.1)));
}

export function criarRangido(): { tocar: () => void; fechar: () => void } {
  const ctx = new AudioContext();
  const dados = sintetizarRangido(ctx.sampleRate);
  const buffer = ctx.createBuffer(1, dados.length, ctx.sampleRate);
  buffer.copyToChannel(dados, 0);
  return {
    tocar() {
      const fonte = ctx.createBufferSource();
      const volume = ctx.createGain();
      volume.gain.value = 0.22;
      fonte.buffer = buffer;
      fonte.connect(volume).connect(ctx.destination);
      fonte.start();
    },
    fechar: () => void ctx.close(),
  };
}
