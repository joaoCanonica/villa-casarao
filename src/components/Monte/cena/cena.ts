import * as T from 'three';
import { dataPorExtenso, type Estado } from '../estado';
import { criarCamera, type Vista } from './camera';
import { criarBancos, criarCapela } from './capela';
import { criarCobertura } from './cobertura';
import { criarFlores } from './flores';
import { criarGanso } from './ganso';
import { criarCeu, criarLuz } from './luz';
import type { Contexto, Texturas } from './oficina';
import type { Fontes } from '../letreiro';
import { criarPlaca } from './placa';
import { criarTerreno } from './terreno';
import { criarVegetacao } from './vegetacao';

type Opcoes = {
  canvas: HTMLCanvasElement;
  texturas: Texturas;
  fontes: Fontes;
  estado: Estado;
  parado: boolean;
  /** Espera a página ficar livre entre um pedaço e outro da montagem. */
  respiro: () => Promise<void>;
  aoPerder: () => void;
};
export type Cena = Awaited<ReturnType<typeof criarCena>>;

/** Nitidez: até 2, sem passar de um total de pixels que placa simples dá conta. */
const DPR_MAX = 2;
const PIXELS = { celular: 1_300_000, computador: 2_600_000 };
const DPR_MIN = 0.9;
/** Com a página rolando no celular, o vento espera: a rolagem tem prioridade. */
const ROLANDO_MS = 180;
/** Sem ninguém mexer, o vento para e a cena deixa de ser redesenhada. */
const ACORDADA_MS = 20_000;
const GANSO_MS = 45_000;

export async function criarCena({ canvas, texturas, fontes, estado, parado, respiro, aoPerder }: Opcoes) {
  const celular = innerWidth < 900;
  const render = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  render.shadowMap.enabled = true;
  render.shadowMap.type = T.PCFShadowMap;
  render.shadowMap.autoUpdate = false;
  render.toneMapping = T.ACESFilmicToneMapping;
  // Conta também os desenhos da sombra.
  render.info.autoReset = false;

  const cena = new T.Scene();
  const lente = new T.PerspectiveCamera(42, 1, 0.1, 1600);
  const camera = criarCamera('altar');
  const tempo = { value: 3 };
  const brisa = { value: 0 };

  const carregadas = Object.fromEntries(
    await Promise.all(
      Object.entries(texturas).map(async ([nome, url]) => {
        const t = await new T.TextureLoader().loadAsync(url);
        t.colorSpace = T.SRGBColorSpace;
        t.wrapS = t.wrapT = T.RepeatWrapping;
        t.anisotropy = 8;
        return [nome, t] as const;
      }),
    ),
  ) as Record<keyof Texturas, T.Texture>;
  const cx: Contexto = {
    cena, celular, tempo, brisa,
    textura(nome, rx = 1, ry = 1) {
      const t = carregadas[nome];
      t.repeat.set(rx, ry);
      return t;
    },
  };

  const ceu = criarCeu(cena);
  const terreno = criarTerreno(cx, ceu);
  await respiro();
  criarVegetacao(cx);
  await respiro();
  const { lampada } = criarCapela(cx);
  const bancos = criarBancos(cx);
  await respiro();
  const cobertura = criarCobertura(cx);
  await respiro();
  const flores = criarFlores(cx);
  await respiro();
  const placa = criarPlaca(cx, fontes);
  const ganso = criarGanso(cx);
  const luz = criarLuz(cx, render, ceu, { terreno, cobertura, lampadaCapela: lampada });

  let e = estado;
  let largura = 2;
  let altura = 2;
  /** Resolução em movimento. Cai sozinha se o aparelho engasgar. */
  let dpr = DPR_MAX;
  let teto = 1;
  let nitida = false;
  let rolou = 0;
  let sombraVelha = false;
  let quadros = 0;
  let sujo = true;
  let visivel = false;
  let pedido = 0;
  let antes = 0;
  let acordadaAte = 0;
  let lentos = 0;
  /** Aparelho que não dá conta nem na resolução mínima: a cena fica parada, mas inteira. */
  let fraco = false;

  const aplicar = () => {
    flores.aplicar(e, parado);
    cobertura.tecidos.visible = e.tecido;
    cobertura.lampadas.visible = e.luzes;
    bancos.sentar(e.gente);
    placa.raiz.visible = camera.vista !== 'altar';
    sombraVelha = true;
    sujo = true;
  };
  const escrever = () => {
    placa.escrever(e.a, e.b, dataPorExtenso(e.dia));
    sujo = true;
  };
  const enquadrar = () => {
    lente.aspect = largura / altura;
    lente.fov = lente.aspect < 1 ? 56 : 42;
    // No computador o painel ocupa a esquerda: o centro da cena vai para a direita.
    if (innerWidth >= 900) lente.setViewOffset(largura, altura, -largura * 0.13, 0, largura, altura);
    else lente.clearViewOffset();
    lente.updateProjectionMatrix();
  };
  const medir = () => {
    const caixa = canvas.parentElement!.getBoundingClientRect();
    largura = Math.max(2, caixa.width);
    altura = Math.max(2, caixa.height);
    teto = Math.min(devicePixelRatio, DPR_MAX, Math.sqrt((celular ? PIXELS.celular : PIXELS.computador) / (largura * altura)));
    dpr = Math.min(dpr, teto);
    render.setPixelRatio(nitida ? teto : dpr);
    render.setSize(largura, altura, false);
    enquadrar();
    sujo = true;
  };
  const desenhar = () => {
    lente.position.copy(camera.pos);
    lente.lookAt(camera.olhar);
    // A sombra é um segundo desenho da cena inteira: com a câmera andando, espera ela chegar.
    if (sombraVelha && !andando) {
      render.shadowMap.needsUpdate = true;
      sombraVelha = false;
    }
    render.info.reset();
    render.render(cena, lente);
    sujo = false;
  };

  const passo = (agora: number) => {
    pedido = 0;
    if (!visivel || document.hidden) {
      antes = 0;
      return;
    }
    const anima = !parado && !fraco;
    const acordada = agora < acordadaAte;
    const rolando = celular && agora - rolou < ROLANDO_MS;
    const ambiente = anima && !rolando && (acordada || e.chuva || ganso.andando || brisa.value > 0);
    const intervalo = antes ? agora - antes : 16;
    // Só vento e chuva: 30 quadros por segundo bastam.
    if (!movendo && !sujo && ambiente && antes && intervalo < 30) return pedir();
    const dt = Math.min(0.05, intervalo / 1000);
    antes = agora;

    if (ambiente) {
      tempo.value += dt;
      const f = acordada ? 1 : 0;
      brisa.value += (f - brisa.value) * (1 - Math.exp(-dt * 1.4));
      if (!f && brisa.value < 0.01) brisa.value = 0;
      ganso.passo(dt);
    }
    const andou = camera.passo(dt, parado);
    const mudouLuz = luz.passo(dt, e, parado);
    // Com a luz mudando, a sombra acompanha de quatro em quatro quadros.
    quadros++;
    if (mudouLuz) sombraVelha = quadros % 4 === 0 || sombraVelha;
    else if (mudavaLuz) sombraVelha = true;
    mudavaLuz = mudouLuz;
    andando = andou && !mudouLuz;
    movendo = andou || mudouLuz;
    if ((movendo || ambiente) && nitida) {
      nitida = false;
      if (dpr < teto) medir();
    }
    if (movendo || sujo || ambiente) desenhar();

    // Celular que engasga perde resolução antes de perder fluidez.
    if (movendo && intervalo < 1000) {
      // Em economia de energia o celular trava em 30 quadros: abaixo de 1,2 só desce se for lentidão mesmo.
      lentos = intervalo > (dpr > 1.2 ? 24 : 40) ? lentos + 1 : Math.max(0, lentos - 1);
      if (lentos > 9) {
        lentos = 0;
        if (dpr > DPR_MIN) {
          dpr = Math.max(DPR_MIN, dpr * 0.82);
          medir();
        } else if (intervalo > 90) {
          fraco = true;
          brisa.value = 0;
          ganso.recolher();
          sujo = true;
        }
      }
    }
    if (movendo || sujo || ambiente || (rolando && anima)) pedir();
    else {
      antes = 0;
      // Parou: um último quadro na resolução cheia.
      if (!nitida && dpr < teto && !fraco) {
        nitida = true;
        medir();
        pedir();
      }
    }
  };
  let movendo = true;
  let andando = false;
  let mudavaLuz = false;
  const pedir = () => {
    if (!pedido) pedido = requestAnimationFrame(passo);
  };
  const acordar = () => {
    acordadaAte = performance.now() + ACORDADA_MS;
    pedir();
  };

  aplicar();
  escrever();
  medir();
  camera.passo(0, true);
  luz.passo(0, e, true);
  await render.compileAsync(cena, lente);
  // Mandar tudo de uma vez para a placa de vídeo trava a página. Vai uma peça por vez, com pausa entre elas.
  const pecas = cena.children.filter((o) => o.visible && !(o instanceof T.Light));
  for (const o of pecas) o.visible = false;
  render.setSize(16, 16, false);
  for (const o of pecas) {
    o.visible = true;
    render.shadowMap.needsUpdate = false;
    render.render(cena, lente);
    o.visible = false;
    await respiro();
  }
  for (const o of pecas) o.visible = true;
  aplicar();
  medir();
  desenhar();

  new ResizeObserver(() => {
    medir();
    pedir();
  }).observe(canvas.parentElement!);
  let proximoGanso = 0;
  const chamarGanso = (espera: number) => {
    clearTimeout(proximoGanso);
    if (parado) return;
    proximoGanso = window.setTimeout(() => {
      if (visivel && !fraco && !document.hidden) {
        ganso.sair(camera.vista);
        pedir();
      }
      chamarGanso(GANSO_MS);
    }, espera);
  };
  new IntersectionObserver(([i]) => {
    const entrou = i!.isIntersecting && !visivel;
    visivel = i!.isIntersecting;
    if (entrou) {
      acordar();
      chamarGanso(9000);
    } else if (!visivel) clearTimeout(proximoGanso);
  }).observe(canvas);
  document.addEventListener('visibilitychange', pedir);
  canvas.addEventListener('webglcontextlost', () => {
    visivel = false;
    clearTimeout(proximoGanso);
    aoPerder();
  });

  return {
    atualizar(novo: Estado) {
      const texto = novo.a !== e.a || novo.b !== e.b || novo.dia !== e.dia;
      e = novo;
      aplicar();
      if (texto) escrever();
      acordar();
    },
    ver(vista: Vista) {
      if (vista === camera.vista) return;
      camera.ir(vista);
      ganso.recolher();
      movendo = true;
      aplicar();
      acordar();
    },
    girar(x: number, y: number) {
      camera.girar(x, y);
      sujo = true;
      acordar();
    },
    get giro() {
      return camera.giro;
    },
    acordar,
    /** A página rolou. No computador isso acorda o vento; no celular, segura. */
    rolar() {
      rolou = performance.now();
      if (!celular) acordar();
    },
    /** Foto da cena vista do corredor, para o convite. */
    fotografar(w: number, h: number): HTMLCanvasElement {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const foto = criarCamera('convidados');
      foto.passo(0, true);
      const placaVisivel = placa.raiz.visible;
      placa.raiz.visible = false;
      luz.passo(0, e, true);
      render.shadowMap.needsUpdate = true;
      render.setPixelRatio(1);
      render.setSize(w, h, false);
      lente.clearViewOffset();
      lente.aspect = w / h;
      lente.fov = 58;
      lente.updateProjectionMatrix();
      lente.position.copy(foto.pos);
      lente.lookAt(foto.olhar);
      render.render(cena, lente);
      c.getContext('2d')!.drawImage(canvas, 0, 0, w, h);
      placa.raiz.visible = placaVisivel;
      medir();
      desenhar();
      pedir();
      return c;
    },
    /** Só para conferência no desenvolvimento. */
    medidas: () => ({ desenhos: render.info.render.calls, triangulos: render.info.render.triangles, dpr, fraco }),
    ganso: (segundos: number) => {
      ganso.recolher();
      ganso.sair(camera.vista);
      ganso.passo(segundos);
      sujo = true;
      pedir();
    },
  };
}
