import { avisar } from '../../lib/avisar';
import { escolhasDe, type Evento } from '../../lib/funil';
import { linkParaNumero } from '../../lib/mensagem';
import type { Cena } from './cena/cena';
import type { Vista } from './cena/camera';
import type { Texturas } from './cena/oficina';
import { dataPorExtenso, escreverEstado, lerEstado, type Limites } from './estado';

export function iniciarMonte(secao: HTMLElement): void {
  const el = <T extends HTMLElement>(s: string) => secao.querySelector<T>(s)!;
  const form = el<HTMLFormElement>('form');
  const lona = el('.lona');
  const olhar = el('.olhar');
  const canvas = el<HTMLCanvasElement>('canvas');
  const foto = el<HTMLImageElement>('.foto img');
  const vistas = [...secao.querySelectorAll<HTMLButtonElement>('.vistas button')];
  const enviar = el<HTMLAnchorElement>('.enviar');
  const baixar = el<HTMLButtonElement>('.baixar');
  const copiar = el<HTMLButtonElement>('.copiar');
  const aviso = el('.aviso');
  const dia = form.elements.namedItem('d') as HTMLInputElement;
  const gente = form.elements.namedItem('g') as HTMLInputElement;
  const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const agora = new Date();
  const hoje = [agora.getFullYear(), agora.getMonth() + 1, agora.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
  const limites: Limites = { min: +gente.min, max: +gente.max, hoje };
  dia.min = hoje;

  let cena: Cena | null = null;
  let vista: Vista = 'altar';
  let mexeu = false;

  const lerForm = () => lerEstado(new URLSearchParams([...new FormData(form)].map(([k, v]) => [k, String(v)])), limites);
  let estado = lerEstado(new URLSearchParams(location.search), limites);

  // A URL manda no formulário na chegada. Depois é o contrário.
  for (const campo of form.elements)
    if (campo instanceof HTMLInputElement && campo.type !== 'hidden') {
      const p = escreverEstado(estado);
      if (campo.type === 'radio' || campo.type === 'checkbox') campo.checked = p.getAll(campo.name).includes(campo.value);
      else campo.value = p.get(campo.name) ?? '';
    }

  const endereco = () => `${location.origin}${location.pathname}?${escreverEstado(estado)}#${secao.id}`;
  const mostrar = () => {
    el('output').textContent = String(estado.gente);
    el('.chuva').hidden = !estado.chuva;
    el('.passou').hidden = !dia.value || estado.dia !== '';
    enviar.href = linkParaNumero(secao.dataset.numero!, {
      tipo: 'montador',
      montagem: { ...estado, data: dataPorExtenso(estado.dia) },
      link: endereco(),
    });
  };

  const ver = (v: Vista) => {
    vista = v;
    for (const b of vistas) b.setAttribute('aria-pressed', String(b.value === v));
    cena?.ver(v);
  };

  /** Conta a opção quando ela para de mudar. Do nome, só que foi preenchido; da data, só o mês. */
  const esperas = new Map<string, number>();
  const contarMudanca = (campo: HTMLInputElement) => {
    if (!iniciado) avisar({ tipo: 'montador_iniciado' });
    iniciado = true;
    const nomes = campo.name === 'a' || campo.name === 'b';
    clearTimeout(esperas.get(nomes ? 'nomes' : campo.name));
    esperas.set(
      nomes ? 'nomes' : campo.name,
      window.setTimeout(() => {
        const { mes, hora, flor, caminho, gente } = escolhasDe(estado);
        const mudou: Record<string, Omit<Extract<Evento, { tipo: 'montador_mudou' }>, 'tipo'> | false | undefined> = {
          a: estado.a !== '' && estado.b !== '' && { opcao: 'nomes' },
          d: mes && { opcao: 'mes', mes },
          h: { opcao: 'hora', hora: hora! },
          f: { opcao: 'flor', flor: flor! },
          c: { opcao: 'caminho', caminho: caminho! },
          g: { opcao: 'gente', gente: gente! },
          x: campo.checked && { opcao: campo.value as 'arco' | 'tecido' | 'luzes' | 'chuva' },
        };
        const m = mudou[nomes ? 'a' : campo.name];
        if (m) avisar({ tipo: 'montador_mudou', ...m });
      }, 1200),
    );
  };
  let iniciado = false;
  enviar.addEventListener('click', () => avisar({ tipo: 'whatsapp', origem: 'montador', ...escolhasDe(estado) }));

  let espera = 0;
  let esperaUrl = 0;
  form.addEventListener('input', (ev) => {
    const campo = ev.target as HTMLInputElement;
    const { arco: tinhaArco } = estado;
    mexeu = true;
    aviso.textContent = '';
    estado = lerForm();
    mostrar();
    contarMudanca(campo);
    clearTimeout(esperaUrl);
    esperaUrl = window.setTimeout(() => history.replaceState(history.state, '', endereco()), 300);

    clearTimeout(espera);
    if (campo.name === 'a' || campo.name === 'b' || campo.name === 'd') {
      espera = window.setTimeout(() => {
        cena?.atualizar(estado);
        if (estado.a && estado.b) ver('nomes');
      }, 420);
      return;
    }
    cena?.atualizar(estado);
    if (campo.name === 'c' || (estado.arco && !tinhaArco)) ver('convidados');
  });
  // O endereço passa a levar as escolhas, e "/#visita" sem elas recarregaria a página e apagaria tudo. "#visita" só rola.
  for (const a of document.querySelectorAll<HTMLAnchorElement>(`a[href^="${location.pathname}#"]`)) a.setAttribute('href', a.hash);
  form.addEventListener('submit', (ev) => ev.preventDefault());
  // "Ver a cena com chuva", nas dúvidas: liga a chuva aqui mesmo, sem recarregar e sem perder o que o casal já escolheu.
  document.addEventListener('click', (ev) => {
    const link = ev.target instanceof Element && ev.target.closest('a[href*="x=chuva"]');
    if (!link || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
    ev.preventDefault();
    const chuva = el<HTMLInputElement>('input[name=x][value=chuva]');
    irPara('enfeites');
    secao.scrollIntoView();
    if (!chuva.checked) chuva.click();
    chuva.focus({ preventScroll: true });
    ver('convidados');
  });
  // No celular, uma escolha por vez, com a cena sempre à vista. No computador o CSS mostra todas.
  const passos = [...secao.querySelectorAll<HTMLButtonElement>('.passos button')];
  const irPara = (nome: string) => {
    for (const b of passos) b.setAttribute('aria-pressed', String(b.value === nome));
    for (const e of secao.querySelectorAll<HTMLElement>('.etapa')) e.classList.toggle('atual', e.dataset.etapa === nome);
    passos.find((b) => b.value === nome)?.scrollIntoView({ block: 'nearest', inline: 'center' });
  };
  for (const b of passos) b.addEventListener('click', () => irPara(b.value));
  for (const b of vistas)
    b.addEventListener('click', () => {
      mexeu = true;
      ver(b.value as Vista);
    });

  // Olhar em volta: arrastar, ou setas com o foco na cena.
  let arraste: { x: number; y: number; gx: number; gy: number } | null = null;
  canvas.addEventListener('pointerdown', (ev) => {
    if (!cena) return;
    mexeu = true;
    arraste = { x: ev.clientX, y: ev.clientY, gx: cena.giro[0], gy: cena.giro[1] };
    canvas.setPointerCapture(ev.pointerId);
  });
  canvas.addEventListener('pointermove', (ev) => {
    if (!arraste) return;
    // No toque, o eixo vertical continua sendo a rolagem da página.
    const y = ev.pointerType === 'mouse' ? arraste.gy + (ev.clientY - arraste.y) * 0.0016 : arraste.gy;
    cena?.girar(arraste.gx + (ev.clientX - arraste.x) * 0.0028, y);
  });
  for (const nome of ['pointerup', 'pointercancel'] as const) canvas.addEventListener(nome, () => (arraste = null));
  const SETAS: Record<string, [number, number]> = { ArrowLeft: [0.12, 0], ArrowRight: [-0.12, 0], ArrowUp: [0, 0.06], ArrowDown: [0, -0.06] };
  olhar.addEventListener('keydown', (ev) => {
    const seta = SETAS[ev.key];
    if (!seta || !cena || ev.target !== olhar) return;
    ev.preventDefault();
    mexeu = true;
    cena.girar(cena.giro[0] + seta[0], cena.giro[1] + seta[1]);
  });

  const familia = (nome: string) => getComputedStyle(secao).getPropertyValue(nome).trim();
  const fontes = { titulo: familia('--fonte-titulo'), texto: familia('--fonte-texto') };

  const celular = matchMedia('(pointer: coarse)').matches && 'canShare' in navigator;
  if (celular) baixar.textContent = 'Compartilhar a imagem';
  baixar.addEventListener('click', async () => {
    baixar.disabled = true;
    aviso.textContent = '';
    try {
      const { criarConvite, FOTO } = await import('./convite');
      if (!cena) await foto.decode();
      const arquivo = await criarConvite(cena ? cena.fotografar(FOTO.w, FOTO.h) : foto, estado, fontes, {
        fundo: familia('--cal'), tinta: familia('--tinta'), apoio: familia('--apoio'),
      });
      if (celular && navigator.canShare({ files: [arquivo] })) {
        try {
          await navigator.share({ files: [arquivo] });
          avisar({ tipo: 'convite_baixado', forma: 'compartilhar' });
          return;
        } catch (erro) {
          if ((erro as DOMException).name === 'AbortError') return;
        }
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(arquivo);
      a.download = arquivo.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
      aviso.textContent = 'Imagem salva.';
      avisar({ tipo: 'convite_baixado', forma: 'baixar' });
    } catch (erro) {
      console.error(erro);
      aviso.textContent = 'A imagem não saiu. Tentem de novo.';
    } finally {
      baixar.disabled = false;
    }
  });
  copiar.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(endereco());
      aviso.textContent = 'Link copiado. Mandem um para o outro.';
    } catch {
      history.replaceState(history.state, '', endereco());
      aviso.textContent = 'Não deu para copiar. O link já está na barra de endereço.';
    }
  });

  mostrar();

  const semCena = () => {
    cena = null;
    lona.dataset.cena = 'foto';
    olhar.removeAttribute('tabindex');
  };
  let rolou = 0;
  /**
   * Montar a cena ocupa o processador. Cada pedaço espera a rolagem parar, para não travar a travessia da Porta.
   * Quem não para de rolar espera no máximo 4 segundos no total.
   */
  let paciencia = 4000;
  const respiro = async () => {
    await new Promise((ok) => setTimeout(ok, 0));
    while (paciencia > 0 && performance.now() - rolou < 220) {
      paciencia -= 60;
      await new Promise((ok) => setTimeout(ok, 60));
    }
  };
  const montar = async () => {
    try {
      const [{ criarCena }] = await Promise.all([
        import('./cena/cena'),
        // Sem a fonte, a placa sai com a letra reserva. Não é motivo para perder a cena.
        Promise.allSettled([document.fonts.load(`40px ${fontes.titulo}`), document.fonts.load(`40px ${fontes.texto}`)]),
      ]);
      await respiro();
      const pronta = await criarCena({
        canvas, fontes, estado, parado, respiro, aoPerder: semCena, texturas: JSON.parse(secao.dataset.texturas!) as Texturas,
      });
      cena = pronta;
      // O casal pode ter mexido no formulário enquanto a cena montava.
      cena.atualizar(estado);
      cena.ver(vista);
      lona.dataset.cena = 'viva';
      if (import.meta.env.DEV) Object.assign(window, { cenaDoMonte: cena });
    } catch (erro) {
      console.warn('Cena 3D indisponível, fica a foto.', erro);
      semCena();
    }
  };
  new IntersectionObserver(
    ([i], o) => {
      if (!i!.isIntersecting) return;
      o.disconnect();
      // Quem ainda está na Porta ganha um segundo para ela assentar. Quem já chegou aqui não espera.
      setTimeout(() => void montar(), i!.boundingClientRect.top > innerHeight ? 1000 : 0);
    },
    // Entra na conta quando a Porta termina de abrir (PARADA), para não disputar com ela.
    { rootMargin: '126% 0px' },
  ).observe(secao);

  // Chega na vista do altar e, se ninguém mexer, vai para o corredor.
  if (!parado)
    new IntersectionObserver(
      ([i], o) => {
        if (!i!.isIntersecting) return;
        o.disconnect();
        setTimeout(() => {
          if (!mexeu && cena) ver('convidados');
        }, 3200);
      },
      { threshold: 0.55 },
    ).observe(lona);
  addEventListener('scroll', () => {
    rolou = performance.now();
    cena?.rolar();
  }, { passive: true });
}
