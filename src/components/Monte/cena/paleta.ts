/**
 * Cores dos materiais e da luz da cena 3D. Só aqui: interface usa tokens.css, e um teste garante.
 */
export const COR = {
  grama: '#dfe0c4', mata: '#6d8a55', rebote: '#a5a894', fio: ['#6f8a35', '#8aa347', '#5c7a2e', '#a3b35c', '#7c9440'],
  tronco: '#5a4a3a', palmeira: '#a39c8d', copa: '#4d7534', copaEscura: '#37592c',
  cartoes: ['#ffffff', '#e8f0c8', '#d5e6b0', '#fff6d0'],
  branco: '#ffffff',
  telha: '#a4583a', chao: '#5e6a7c', cruz: '#3a2f27', bronze: '#9a7434', bancoCapela: '#4a2a1c', galho: '#6b5140',
  porta: '#dff0e6', ferro: '#1f5a48', vidro: '#eef6fa', tecido: '#fbfaf5',
  madeira: '#5b3122', ferroBanco: '#161a19', mesa: '#d9cdb4',
  coreto: '#f3f1ea', telhadoCoreto: '#5b4b42',
  placaFundo: '#e9e5d8', placaPapel: '#faf8f1', placaTinta: '#12312a', placaLinha: '#2c4f43',
  lampada: '#fff3d8', brilho: '#ffc774', luzTenda: '#ffb967', luzCapela: '#ffb870',
  serraLonge: '#9db4cc', serra: '#7f9bb8', chuva: '#e8f0f4',
  ganso: '#f4f2ec', gansoAsa: '#d8d5cb', bico: '#e8862e', olho: '#1a1a1a', sombra: '#1c2413',
};
export const FOLHA = {
  clara: ['#5b8a38', '#74a548', '#92bd5a', '#4b7a30', '#a9cc6c'],
  escura: ['#3d6b30', '#4d8039', '#639448', '#335c2a'],
  buganvilia: ['#d4145a', '#e8326f', '#b80d4a', '#f0538a'],
  arranjo: ['#3f6b2c', '#54853a', '#6f9f45', '#33582a'],
  palma: ['#4c7a2f', '#6b9a3e', '#3c6527'], nervura: '#5d7f35', miolo: '#ffe9d8', risco: 'rgba(255,255,220,.16)',
};
export const ROSA = {
  fora: ['#c9c9c9', '#f4f4f4', '#ffffff'], dentro: ['#8d8d8d', '#dcdcdc', '#ffffff'],
  risco: 'rgba(60,50,50,.20)', miolo: '#8a8a8a',
};
export const FLORES = {
  branco: ['#fffdf6', '#f7f2e4', '#ffffff', '#eef0e0', '#f4e9d2'],
  coral: ['#ff6a2b', '#ff8f4d', '#f9b48a', '#e8407a', '#ffd3b0', '#ffe9d6'],
  rosa: ['#f7a8c4', '#e86f9c', '#fbd3df', '#d94a80', '#fff0f3'],
  azulejo: ['#2c5fb8', '#6f9bdc', '#ffffff', '#b9d0f0', '#e9f0fb'],
};
export const reflexoDoSol = (alfa: number) => `rgba(255,236,200,${alfa})`;

/** Um horário: alto e baixo do céu, sol (azimute e elevação em graus), mar, neblina e exposição. */
export const LUZ = {
  manha: { alto: '#3f86c9', baixo: '#cfe4ef', ceu: '#e9f3fb', ceuForca: 2.7, sol: '#fff1d8', solForca: 3.5, azimute: -150, elevacao: 50, brilho: 0.1, halo: '#fff0cc', mar: '#2f8fae', lampadas: 0, neblina: '#cfe0ea', exposicao: 1.08, serra: '#ffffff' },
  tarde: { alto: '#4c8fd0', baixo: '#e4e6dd', ceu: '#f7f0e2', ceuForca: 2.5, sol: '#ffe2b4', solForca: 3.7, azimute: -42, elevacao: 36, brilho: 0.35, halo: '#ffe3ac', mar: '#3a8ba6', lampadas: 0.12, neblina: '#e2e2d8', exposicao: 1.08, serra: '#fff4e6' },
  ocaso: { alto: '#46608f', baixo: '#ffb27a', ceu: '#e9b79c', ceuForca: 1.9, sol: '#ff9a52', solForca: 3.1, azimute: -13, elevacao: 9, brilho: 1.15, halo: '#ff9c50', mar: '#8a6a72', lampadas: 1, neblina: '#f0b48e', exposicao: 1.06, serra: '#c98f8a' },
  chuva: { alto: '#7f8b95', baixo: '#c3cacd', ceu: '#dfe6ea', ceuForca: 3, sol: '#dfe6ec', solForca: 0.55, azimute: -60, elevacao: 60, brilho: 0, halo: '#000000', mar: '#6d8590', lampadas: 0.8, neblina: '#b9c2c6', exposicao: 0.98, serra: '#aab4ba' },
};
