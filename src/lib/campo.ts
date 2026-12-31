export type Status = 'confirmado' | 'aviso' | 'bloqueante';

/** Todo dado do site: valor, situação e de onde veio. */
export type Campo<T> = { v: T | null; s: Status; fonte: string };

/** Único jeito de um dado chegar à página: devolve null enquanto não estiver confirmado. */
export function publico<T>(campo: Campo<T>): T | null {
  return campo.s === 'confirmado' ? campo.v : null;
}
