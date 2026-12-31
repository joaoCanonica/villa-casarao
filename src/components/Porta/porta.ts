import { avisar } from '../../lib/avisar';
import { aberturaPelaRolagem, calcularCena, ESPIA, limitar, PARADA, suave } from './cena';
import { criarPoeira } from './poeira';

export function iniciarPorta(secao: HTMLElement): void {
  const el = <T extends HTMLElement>(nome: string) => secao.querySelector<T>(`.${nome}`)!;
  const quadro = el('quadro');
  const palco = el('palco');
  const folhas = el('folhas');
  const [esquerda, direita] = [el('folha.e'), el('folha.d')];
  const sombrasFolha = secao.querySelectorAll<HTMLElement>('.folha .escura');
  const interior = secao.querySelectorAll<HTMLElement>('.interior');
  const fresta = el('fresta');
  const chamada = el('chamada');
  const dentro = el('dentro');
  const clarao = el('clarao');
  const entrar = el<HTMLAnchorElement>('entrar');
  const atravessar = el<HTMLAnchorElement>('atravessar');
  const botaoSom = el<HTMLButtonElement>('som');
  const soprar = criarPoeira(el<HTMLCanvasElement>('poeira'));

  let aberta: HTMLElement | null = null;
  let topo = 0;
  let curso = 1;
  let largura = 0;
  let altura = 0;
  let ab = 0;
  let clicou = false;
  let espiando = false;
  let visivel = true;
  let pedido = 0;
  let antes = 0;
  let desenhado = '';
  let rangido: { tocar: () => void; fechar: () => void } | null = null;
  let rangeu = false;
  /** A viagem acabou e o foco vai para o próximo botão, assim que ele aparecer. */
  let focarDentro = false;

  const progresso = () => limitar((scrollY - topo) / curso);
  const alvo = (p: number) => Math.max(clicou ? 1 : espiando ? ESPIA : 0, aberturaPelaRolagem(p));

  const desenhar = (p: number) => {
    const chave = `${ab.toFixed(4)} ${p.toFixed(5)} ${largura} ${altura} ${aberta !== null}`;
    if (chave === desenhado) return;
    desenhado = chave;
    const c = calcularCena(ab, p, largura, altura);
    const op = (e: HTMLElement, v: number) => (e.style.opacity = v.toFixed(3));
    palco.style.transform = `translate(${c.camera.x}px,${c.camera.y}px) scale(${c.camera.escala})`;
    esquerda.style.transform = `rotateY(${-c.angulo}deg)`;
    direita.style.transform = `rotateY(${c.angulo}deg)`;
    for (const s of sombrasFolha) op(s, c.sombraFolha);
    for (const s of interior) op(s, c.sombraInterior);
    op(fresta, c.fresta);
    fresta.style.transform = `scaleX(${1 + ab * 26})`;
    if (aberta) op(aberta, c.fotoAberta);
    // Sem a foto aberta carregada, as folhas continuam em cena.
    op(folhas, aberta ? c.folhas : 1);
    op(chamada, c.chamada);
    chamada.style.visibility = c.chamada > 0 ? 'visible' : 'hidden';
    op(dentro, c.dentro);
    dentro.style.visibility = c.dentro > 0.05 ? 'visible' : 'hidden';
    op(clarao, c.clarao);
  };

  const passo = (agora: number) => {
    pedido = 0;
    const dt = Math.min(0.05, antes ? (agora - antes) / 1000 : 0.016);
    const p = progresso();
    const destino = alvo(p);
    const falta = destino - ab;
    // Porta pesada: no clique ela tem velocidade própria. Na rolagem, acompanha o dedo.
    const limite = p > 0.3 || !clicou ? 4 : 0.62;
    const anda = limitar(falta * (1 - Math.exp(-dt * 4.7)), -limite * dt, limite * dt);
    ab = Math.abs(falta) < 0.0006 ? destino : ab + anda;

    if (ab > 0.16 && !rangeu && destino > ESPIA) {
      rangeu = true;
      rangido?.tocar();
      avisar({ tipo: 'porta_aberta' });
    } else if (ab < 0.05) rangeu = false;

    desenhar(p);
    if (focarDentro && dentro.style.visibility === 'visible') {
      focarDentro = false;
      // Se a pessoa já foi para outro lugar, o foco fica com ela.
      if (document.activeElement === entrar || document.activeElement === document.body) atravessar.focus({ preventScroll: true });
    }
    const temPoeira = visivel && ab < 0.95;
    if (temPoeira) soprar(dt, agora / 1000, ab, anda / dt);
    if (ab !== destino || temPoeira) {
      antes = agora;
      pedir();
    } else antes = 0;
  };
  const pedir = () => {
    if (!pedido) pedido = requestAnimationFrame(passo);
  };

  const medir = () => {
    largura = quadro.clientWidth;
    altura = quadro.clientHeight;
    topo = secao.offsetTop;
    curso = Math.max(1, secao.offsetHeight - altura);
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

  // A foto aberta só começa a baixar depois da porta fechada, que é o que aparece primeiro.
  const buscarAberta = async () => {
    const modelo = secao.querySelector<HTMLTemplateElement>('.modelo')!;
    const figura = modelo.content.firstElementChild!.cloneNode(true) as HTMLElement;
    figura.style.opacity = '0';
    modelo.replaceWith(figura);
    try {
      await figura.querySelector('img')!.decode();
      aberta = figura;
      pedir();
    } catch {
      figura.remove(); // Sem a foto, a cena termina com as folhas abertas a 83 graus.
    }
  };
  if (document.readyState === 'complete') void buscarAberta();
  else addEventListener('load', () => void buscarAberta(), { once: true });

  new IntersectionObserver(([e]) => {
    visivel = e!.isIntersecting;
    if (visivel) pedir();
  }).observe(quadro);
  new ResizeObserver(medir).observe(quadro);
  addEventListener('scroll', pedir, { passive: true });

  medir();
  // Quem recarrega no meio da página encontra a porta como deixou, sem animação.
  ab = alvo(progresso());
  rangeu = ab > 0.16;
  desenhar(progresso());
}
