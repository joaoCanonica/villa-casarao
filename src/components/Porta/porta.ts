import { avisar } from '../../lib/avisar';
import { aberturaPelaRolagem, calcularCena, ENTREABERTA, ESPIA, limitar, PARADA, suave } from './cena';
import { criarTela, type Tela } from './tela';

/** Sem ninguém mexer, a folhagem para e a tela deixa de ser redesenhada. */
const ACORDADA_MS = 40_000;

export async function iniciarPorta(secao: HTMLElement): Promise<void> {
  const el = <T extends HTMLElement>(nome: string) => secao.querySelector<T>(`.${nome}`)!;
  const quadro = el('quadro');
  const canvas = el<HTMLCanvasElement>('tela');
  const chamada = el('chamada');
  const dentro = el('dentro');
  const clarao = el('clarao');
  const entrar = el<HTMLAnchorElement>('entrar');
  const atravessar = el<HTMLAnchorElement>('atravessar');
  const botaoSom = el<HTMLButtonElement>('som');
  const fotoFechada = secao.querySelector<HTMLImageElement>('.palco > picture img')!;

  /** Sem WebGL: porta aberta e parada, em uma tela só. */
  const parar = () => {
    delete secao.dataset.viva;
    secao.dataset.parada = '';
    const modelo = secao.querySelector<HTMLTemplateElement>('.modelo');
    modelo?.replaceWith(modelo.content);
  };
  // Quem clica antes de a porta ficar pronta não perde o clique: ele é refeito logo depois.
  let cedo: HTMLElement | null = null;
  const guardar = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    cedo = e.currentTarget as HTMLElement;
  };
  for (const b of [entrar, botaoSom] as HTMLElement[]) b.addEventListener('click', guardar);
  const soltar = () => {
    for (const b of [entrar, botaoSom] as HTMLElement[]) b.removeEventListener('click', guardar);
    cedo?.click();
  };

  let tela: Tela;
  try {
    const [esquerda, direita] = secao.querySelectorAll<HTMLImageElement>('.folha');
    tela = await criarTela(canvas, { fechada: fotoFechada, esquerda: esquerda!, direita: direita! });
  } catch (erro) {
    console.warn('Porta sem WebGL, fica a foto.', erro);
    parar();
    return soltar();
  }

  let temAberta = false;
  let topo = 0;
  let curso = 1;
  let largura = 0;
  let altura = 0;
  let ab = 0;
  /** Andar suave: a roda do mouse rola aos saltos, a câmera não. */
  let p = 0;
  let tempo = 0;
  let vida = 0;
  let acordadaAte = 0;
  let morta = false;
  let lentos = 0;
  /** Nem na resolução mínima deu conta: sem vento e sem poeira, só a porta. */
  let fraca = false;
  const olhar: [number, number] = [0, 0];
  const olharAlvo: [number, number] = [0, 0];
  let clicou = false;
  let espiando = false;
  let visivel = true;
  let pedido = 0;
  let antes = 0;
  let rangido: { tocar: () => void; fechar: () => void } | null = null;
  let rangeu = false;
  /** A viagem acabou e o foco vai para o próximo botão, assim que ele aparecer. */
  let focarDentro = false;

  const progresso = () => limitar((scrollY - topo) / curso);
  const alvo = (p: number) => Math.max(clicou ? 1 : espiando ? ESPIA : ENTREABERTA, aberturaPelaRolagem(p));

  const op = (e: HTMLElement, v: number) => (e.style.opacity = v.toFixed(3));
  const desenhar = () => {
    const c = calcularCena(ab, p, largura, altura);
    // Sem a foto aberta carregada, as folhas continuam em cena.
    if (!temAberta) Object.assign(c, { fotoAberta: 0, folhas: 1 });
    tela.desenhar({ cena: c, largura, altura, ab, tempo, vida, olhar });
    op(chamada, c.chamada);
    chamada.style.visibility = c.chamada > 0 ? 'visible' : 'hidden';
    op(dentro, c.dentro);
    dentro.style.visibility = c.dentro > 0.05 ? 'visible' : 'hidden';
    op(clarao, c.clarao);
  };

  const passo = (agora: number) => {
    pedido = 0;
    if (!visivel || morta) {
      antes = 0;
      return;
    }
    const intervalo = antes ? agora - antes : 16;
    // Abaixo de 1,2 o corte é outro: em economia de energia o celular trava em 30 quadros.
    lentos = intervalo > (tela.dpr > 1.2 ? 24 : 40) ? lentos + 1 : Math.max(0, lentos - 1);
    if (lentos > 8) {
      lentos = 0;
      if (tela.aliviar()) tela.medir(largura, altura);
      else fraca = true;
    }
    const dt = Math.min(0.05, antes ? (agora - antes) / 1000 : 0.016);
    antes = agora;
    const rolagem = progresso();
    p = Math.abs(rolagem - p) < 0.0002 ? rolagem : p + (rolagem - p) * (1 - Math.exp(-dt * 13));

    const destino = alvo(p);
    const falta = destino - ab;
    // Porta pesada: sozinha ela tem velocidade própria. Na rolagem, acompanha o dedo.
    const limite = p > 0.3 || (p > 0.01 && !clicou) ? 4 : 0.5;
    ab = Math.abs(falta) < 0.0006 ? destino : ab + limitar(falta * (1 - Math.exp(-dt * 4.7)), -limite * dt, limite * dt);

    if (ab > ENTREABERTA + 0.1 && !rangeu && destino > ESPIA) {
      rangeu = true;
      rangido?.tocar();
      avisar({ tipo: 'porta_aberta' });
    } else if (ab < ENTREABERTA + 0.03) rangeu = false;

    const acordada = !fraca && agora < acordadaAte;
    vida += (+acordada - vida) * (1 - Math.exp(-dt * 1.6));
    if (!acordada && vida < 0.01) vida = 0;
    tempo += dt;
    for (const i of [0, 1] as const) olhar[i] += (olharAlvo[i] - olhar[i]) * (1 - Math.exp(-dt * 4));

    desenhar();
    if (focarDentro && dentro.style.visibility === 'visible') {
      focarDentro = false;
      // Se a pessoa já foi para outro lugar, o foco fica com ela.
      if (document.activeElement === entrar || document.activeElement === document.body) atravessar.focus({ preventScroll: true });
    }
    if (ab !== destino || p !== rolagem || vida > 0 || acordada) pedir();
    else antes = 0;
  };
  const pedir = () => {
    if (!pedido) pedido = requestAnimationFrame(passo);
  };
  const acordar = () => {
    acordadaAte = performance.now() + ACORDADA_MS;
    pedir();
  };

  const medir = () => {
    largura = quadro.clientWidth;
    altura = quadro.clientHeight;
    topo = secao.offsetTop;
    curso = Math.max(1, secao.offsetHeight - altura);
    tela.medir(largura, altura);
    // Mudar o tamanho apaga a tela: desenha já, para não piscar.
    desenhar();
    pedir();
  };

  /** Rolagem conduzida, só depois de um clique. Qualquer gesto da pessoa interrompe. */
  let cancelar = () => {};
  const viajar = (destino: number, ms: number, aoChegar: () => void) => {
    cancelar();
    const origem = scrollY;
    const inicio = performance.now();
    let id = 0;
    const gestos = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
    cancelar = () => {
      cancelAnimationFrame(id);
      for (const g of gestos) removeEventListener(g, cancelar);
    };
    for (const g of gestos) addEventListener(g, cancelar, { passive: true });
    const andar = () => {
      const t = limitar((performance.now() - inicio) / ms);
      scrollTo({ top: origem + (destino - origem) * suave(t), behavior: 'instant' });
      if (t < 1) id = requestAnimationFrame(andar);
      else {
        cancelar();
        aoChegar();
      }
    };
    id = requestAnimationFrame(andar);
  };

  entrar.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    clicou = true;
    pedir();
    viajar(Math.max(scrollY, topo + curso * PARADA), 2300, () => {
      focarDentro = true;
      pedir();
    });
  });
  atravessar.addEventListener('click', (e) => {
    const proxima = document.querySelector<HTMLElement>(atravessar.hash);
    if (!proxima || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    viajar(topo + secao.offsetHeight, 2600, () => {
      proxima.tabIndex = -1;
      proxima.focus({ preventScroll: true });
    });
  });
  entrar.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'mouse') return;
    espiando = true;
    pedir();
  });
  entrar.addEventListener('pointerleave', () => {
    espiando = false;
    pedir();
  });

  botaoSom.addEventListener('click', async () => {
    if (rangido) {
      rangido.fechar();
      rangido = null;
    } else rangido = (await import('./som')).criarRangido();
    botaoSom.textContent = rangido ? 'Desligar o som' : 'Ligar o som';
  });

  // Com o mouse, a paisagem anda um pouco menos que a parede: dá profundidade.
  quadro.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    olharAlvo[0] = (e.clientX / largura - 0.5) * 22;
    olharAlvo[1] = (e.clientY / altura - 0.5) * 9;
    acordar();
  });

  // A foto aberta só começa a baixar depois do que aparece primeiro.
  const buscarAberta = async () => {
    const modelo = secao.querySelector<HTMLTemplateElement>('.modelo')!;
    const figura = modelo.content.firstElementChild!.cloneNode(true) as HTMLElement;
    modelo.replaceWith(figura);
    const img = figura.querySelector('img')!;
    try {
      await tela.carregarAberta(img);
      temAberta = true;
      pedir();
      // Virar o aparelho troca o recorte das fotos.
      img.addEventListener('load', () => void tela.carregarAberta(img).then(pedir, () => {}));
    } catch {
      figura.remove(); // Sem a foto, a cena termina com as folhas abertas a 83 graus.
    }
  };
  fotoFechada.addEventListener('load', () => void tela.carregarFechada().then(pedir, () => {}));

  new IntersectionObserver(([e]) => {
    visivel = e!.isIntersecting;
    if (visivel) acordar();
  }).observe(quadro);
  addEventListener('scroll', () => visivel && acordar(), { passive: true });
  canvas.addEventListener('webglcontextlost', () => {
    morta = true;
    parar();
  });

  // Quem recarrega no meio da página encontra a porta como deixou, sem animação.
  topo = secao.offsetTop;
  curso = Math.max(1, secao.offsetHeight - quadro.clientHeight);
  p = progresso();
  if (p > 0.01) ab = alvo(p);
  rangeu = ab > ENTREABERTA + 0.1;
  medir();
  secao.dataset.viva = '';
  new ResizeObserver(medir).observe(quadro);
  acordar();
  soltar();
  if (document.readyState === 'complete') void buscarAberta();
  else addEventListener('load', () => void buscarAberta(), { once: true });
}
