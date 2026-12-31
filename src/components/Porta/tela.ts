import { cor } from '../../lib/tokens';
import type { Cena } from './cena';

/**
 * A Porta em uma tela só (WebGL, sem biblioteca). Medidas em px da foto de 1440 x 1440.
 * Antes eram oito camadas de CSS maiores que a tela, e o celular engasgava ao mover todas juntas.
 */
export type Quadro = { cena: Cena; largura: number; altura: number; ab: number; tempo: number; vida: number; olhar: [number, number] };
export type Fotos = { fechada: HTMLImageElement; esquerda: HTMLImageElement; direita: HTMLImageElement };

const DPR_MAX = 2;
const PIXELS_MAX = 4_200_000;
const GRAOS = 54;
/** Recorte que tela estreita baixa. Igual em Foto.astro. */
const RECORTE = [215, 1010] as const;

const CAMERA = `precision highp float;
uniform vec3 uCam; uniform vec2 uTela;
vec4 naTela(vec2 p, float w) { vec2 q = (p * uCam.z + uCam.xy) / uTela * 2. - 1.; return vec4(q.x * w, -q.y * w, 0., w); }`;

const FOTO_V = `${CAMERA}
attribute vec2 p; varying vec2 v;
void main() { v = p; gl_Position = naTela(p, 1.); }`;
const FOTO_F = `precision highp float;
varying vec2 v;
uniform sampler2D uFechada, uAberta;
uniform vec4 uRec;
uniform vec2 uOlhar;
uniform vec3 uPenumbra;
uniform float uMistura, uSombra, uBanco, uFim, uT, uVida;
float acaso(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float ruido(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(acaso(i), acaso(i + vec2(1, 0)), f.x), mix(acaso(i + vec2(0, 1)), acaso(i + 1.), f.x), f.y);
}
void main() {
  // O arco da porta: tudo que está dentro dele é lá fora.
  float dx = v.x - 740.;
  float topo = 1268. - sqrt(max(0., 1157776. - dx * dx));
  float lado = 476. - abs(dx);
  float fora = smoothstep(-1., 1., lado) * smoothstep(-1., 1., v.y - topo) * step(v.y, 1222.) * (1. - uBanco);
  // Longe da moldura a paisagem se mexe: a trepadeira balança e o olhar tem profundidade.
  float solto = fora * smoothstep(0., 90., lado) * smoothstep(0., 90., v.y - topo) * smoothstep(1222., 900., v.y);
  float folha = smoothstep(640., 260., v.y) * uVida;
  vec2 d = uOlhar + folha * vec2(3.2 * sin(uT * 1.1 + v.x * .011 + v.y * .007) + 1.2 * sin(uT * 2.3 + v.x * .03), 1.6 * sin(uT * .9 + v.x * .017));
  vec2 q = v + d * solto;
  vec3 c = mix(texture2D(uFechada, (q - vec2(uRec.x, 0.)) / vec2(uRec.y, 1440.)).rgb, texture2D(uAberta, (q - vec2(uRec.z, 0.)) / vec2(uRec.w, 1440.)).rgb, uMistura);
  // Sol na água: só onde a foto é azul de mar.
  float mar = fora * smoothstep(612., 622., v.y) * smoothstep(725., 700., v.y) * smoothstep(.2, .45, c.b - c.r);
  c += mar * uVida * .2 * smoothstep(.6, .95, ruido(vec2(v.x * .16 + uT * .6, v.y * 1.1 - uT * .4)) * (.6 + .5 * ruido(vec2(v.x * .02 - uT * .1, v.y * .1))));
  c = mix(c, uPenumbra, uSombra * (1. - fora));
  // Em tela alta a foto acaba antes da tela: o piso some na penumbra, onde fica o texto.
  c = mix(c, uPenumbra, smoothstep(1130., 1425., v.y) * uFim);
  gl_FragColor = vec4(c, 1.);
}`;

const FOLHA_V = `${CAMERA}
attribute vec2 p; varying vec2 v; varying float alto; uniform float uLado, uAngulo;
void main() {
  v = p;
  float x = p.x * 476., z = x * sin(uAngulo);
  float w = (1357. - z) / 1357.;
  vec2 q = vec2(uLado < 0. ? 264. + x * cos(uAngulo) : 1216. - x * cos(uAngulo), 182. + p.y * 1040.);
  q = vec2(735., 610.) + (q - vec2(735., 610.)) / w;
  alto = q.y * w;
  gl_Position = naTela(q, w);
}`;
const FOLHA_F = `precision highp float;
varying vec2 v; uniform sampler2D uFolha; uniform vec3 uLuz, uPenumbra; uniform float uLado, uSombra, uAlfa, uBrilho, uFim;
varying float alto;
void main() {
  vec4 c = texture2D(uFolha, vec2(uLado < 0. ? v.x : 1. - v.x, v.y));
  c.rgb = c.rgb * (1. - uSombra) + uLuz * c.a * uBrilho * pow(v.x, 9.) * .34;
  c.rgb = mix(c.rgb, uPenumbra * c.a, smoothstep(1130., 1425., alto * gl_FragCoord.w) * uFim);
  gl_FragColor = c * uAlfa;
}`;

const LUZ_F = `precision highp float;
varying vec2 v; uniform vec3 uLuz; uniform float uFio, uLargura, uClarao;
void main() {
  float x = abs(v.x - 740.);
  float pontas = smoothstep(150., 215., v.y) * smoothstep(1240., 1180., v.y);
  float fio = smoothstep(uLargura + 1., uLargura, x) + .55 * exp(-max(0., x - uLargura) / 11.);
  vec2 r = (v - vec2(740., 640.)) / vec2(520., 700.);
  gl_FragColor = vec4(uLuz * (fio * pontas * uFio + uClarao * pow(max(0., 1. - dot(r, r)), 2.)), 0.);
}`;

const GRAO_V = `${CAMERA}
attribute vec4 p; varying float a; uniform float uT, uAb, uPx, uForca;
void main() {
  float y = mod(p.y * 1040. + uT * (5. + p.w * 12.), 1040.);
  float x = (p.x * 2. - 1.) * (.4 + .6 * p.z) * 260. + sin(uT * (.5 + p.w) + p.z * 40.) * 9.;
  float feixe = 30. + y * .09 + uAb * 300.;
  a = uForca * max(0., 1. - abs(x) / feixe) * (.5 + .5 * sin(uT * (.8 + p.z * 1.8) + p.w * 40.));
  gl_Position = naTela(vec2(740. + x, 190. + y), 1.);
  gl_PointSize = (4. + p.w * p.w * p.w * 16.) * uPx;
}`;
const GRAO_F = `precision highp float;
varying float a; uniform vec3 uLuz;
void main() { float r = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(uLuz * a * pow(max(0., 1. - r), 1.8), 0.); }`;

/** Silhueta dos bancos, do alto para baixo: até onde vai o da esquerda, e de onde começa o da direita. */
const BANCO_E = [[922, 361], [942, 361], [955, 355], [967, 345], [970, 338], [980, 337], [992, 330], [1000, 320], [1440, 319]] as const;
const BANCO_D = [[931, 1082], [950, 1082], [964, 1087], [977, 1104], [988, 1106], [1002, 1113], [1008, 1123], [1050, 1118], [1440, 1117]] as const;

const canais = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];

export async function criarTela(canvas: HTMLCanvasElement, fotos: Fotos) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: true, depth: false, stencil: false, powerPreference: 'high-performance' });
  if (!gl) throw new Error('Sem WebGL');

  const programa = (vs: string, fs: string) => {
    const p = gl.createProgram();
    for (const [tipo, texto] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
      const s = gl.createShader(tipo)!;
      gl.shaderSource(s, texto);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    gl.bindAttribLocation(p, 0, 'p');
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'Shader da Porta');
    const onde = new Map<string, WebGLUniformLocation | null>();
    return {
      usar: () => gl.useProgram(p),
      /** Número, ou vetor de 2 a 4. */
      por(nome: string, ...n: number[]) {
        if (!onde.has(nome)) onde.set(nome, gl.getUniformLocation(p, nome));
        gl[`uniform${n.length as 1 | 2 | 3 | 4}fv`](onde.get(nome)!, n);
      },
      textura(nome: string, i: number) {
        gl.uniform1i(gl.getUniformLocation(p, nome), i);
      },
    };
  };
  const foto = programa(FOTO_V, FOTO_F);
  const folha = programa(FOLHA_V, FOLHA_F);
  const luz = programa(FOTO_V, LUZ_F);
  const grao = programa(GRAO_V, GRAO_F);

  const forma = (pontos: number[], tamanho = 2) => {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pontos), gl.STATIC_DRAW);
    return (modo: number) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.vertexAttribPointer(0, tamanho, gl.FLOAT, false, 0, 0);
      gl.drawArrays(modo, 0, pontos.length / tamanho);
    };
  };
  gl.enableVertexAttribArray(0);
  const inteira = forma([0, 0, 1440, 0, 0, 1440, 1440, 1440]);
  const unidade = forma([0, 0, 1, 0, 0, 1, 1, 1]);
  const bancoE = forma(BANCO_E.flatMap(([y, x]) => [0, y, x, y]));
  const bancoD = forma(BANCO_D.flatMap(([y, x]) => [x, y, 1440, y]));
  const poeira = forma(Array.from({ length: GRAOS * 4 }, Math.random), 4);

  const texturas = Array.from({ length: 4 }, (_, i) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]] as const) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  });
  /** Esquerda e largura do que cada foto cobre: a fechada e a aberta. */
  const recorte = [0, 1440, 0, 1440];
  const carregar = async (i: number, img: HTMLImageElement) => {
    // Decodifica fora da linha principal: a página não para.
    await img.decode();
    const mapa = await createImageBitmap(img);
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, texturas[i]!);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mapa);
    if (i < 2) [recorte[i * 2], recorte[i * 2 + 1]] = mapa.width < mapa.height ? RECORTE : [0, 1440];
    mapa.close();
  };
  await Promise.all([carregar(0, fotos.fechada), carregar(2, fotos.esquerda), carregar(3, fotos.direita)]);

  const penumbra = canais(cor('penumbra'));
  const clara = canais(cor('fresta'));
  gl.clearColor(...penumbra, 1);
  gl.enable(gl.BLEND);
  // Cor já multiplicada pela opacidade. Luz sai com opacidade zero, e por isso soma.
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  let dpr = 1;
  let limite = DPR_MAX;
  return {
    /** Aparelho engasgando: menos pixels. Devolve false quando já está no mínimo. */
    aliviar(): boolean {
      if (dpr <= 1) return false;
      limite = Math.max(1, dpr * 0.78);
      return true;
    },
    get dpr() {
      return dpr;
    },
    carregarFechada: () => carregar(0, fotos.fechada),
    carregarAberta: (img: HTMLImageElement) => carregar(1, img),
    medir(largura: number, altura: number) {
      dpr = Math.min(devicePixelRatio, limite, Math.sqrt(PIXELS_MAX / Math.max(1, largura * altura)));
      canvas.width = Math.round(largura * dpr);
      canvas.height = Math.round(altura * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    desenhar({ cena: c, largura, altura, ab, tempo, vida, olhar }: Quadro) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      const comCamera = (p: ReturnType<typeof programa>) => {
        p.usar();
        p.por('uCam', c.camera.x, c.camera.y, c.camera.escala);
        p.por('uTela', largura, altura);
      };
      const pintarFoto = (banco: number) => {
        comCamera(foto);
        foto.textura('uFechada', 0);
        foto.textura('uAberta', 1);
        foto.por('uRec', ...recorte);
        foto.por('uPenumbra', ...penumbra);
        foto.por('uMistura', c.fotoAberta);
        foto.por('uSombra', c.sombraInterior);
        foto.por('uFim', c.fim);
        foto.por('uT', tempo);
        foto.por('uVida', vida);
        foto.por('uOlhar', ...olhar);
        foto.por('uBanco', banco);
      };
      pintarFoto(0);
      inteira(gl.TRIANGLE_STRIP);

      if (c.folhas > 0) {
        comCamera(luz);
        luz.por('uLuz', ...clara);
        luz.por('uFio', c.fresta);
        luz.por('uLargura', 1 + ab * 26);
        luz.por('uClarao', 0.13 * c.folhas * (1 - c.fresta));
        comCamera(folha);
        folha.por('uAngulo', (c.angulo * Math.PI) / 180);
        folha.por('uLuz', ...clara);
        folha.por('uSombra', c.sombraFolha);
        folha.por('uAlfa', c.folhas);
        folha.por('uFim', c.fim);
        folha.por('uPenumbra', ...penumbra);
        folha.por('uBrilho', Math.sin(Math.min(1, ab) * Math.PI));
        for (const lado of [-1, 1]) {
          folha.por('uLado', lado);
          folha.textura('uFolha', lado < 0 ? 2 : 3);
          unidade(gl.TRIANGLE_STRIP);
        }
        luz.usar();
        inteira(gl.TRIANGLE_STRIP);
        pintarFoto(1);
        bancoE(gl.TRIANGLE_STRIP);
        bancoD(gl.TRIANGLE_STRIP);
      }
      const forca = c.poeira * vida;
      if (forca > 0.01) {
        comCamera(grao);
        grao.por('uLuz', ...clara);
        grao.por('uT', tempo);
        grao.por('uAb', ab);
        grao.por('uForca', forca);
        grao.por('uPx', c.camera.escala * dpr);
        poeira(gl.POINTS);
      }
    },
  };
}
export type Tela = Awaited<ReturnType<typeof criarTela>>;
