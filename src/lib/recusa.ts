const CHAVE = 'villa:nao-contar';

/** Escolha feita em /privacidade. É a única coisa que a medição guarda no aparelho, e só para quem pede para sair. */
export function recusou(): boolean {
  try {
    return localStorage.getItem(CHAVE) !== null;
  } catch {
    return false;
  }
}

export function recusar(sim: boolean): boolean {
  try {
    if (sim) localStorage.setItem(CHAVE, '1');
    else localStorage.removeItem(CHAVE);
    return true;
  } catch {
    return false;
  }
}

/** Sinal do próprio navegador. */
export const navegadorRecusa = () =>
  (navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl === true || navigator.doNotTrack === '1';
