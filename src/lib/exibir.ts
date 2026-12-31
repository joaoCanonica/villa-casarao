import { publico, type Campo } from './campo.ts';
import { emApresentacao } from './etapa.ts';

/**
 * O que a página mostra. Fora da apresentação é igual a `publico`.
 * Na apresentação passa também o dado não confirmado: quem usa põe <AConfirmar> do lado.
 * JSON-LD e llms.txt continuam lendo de `publico`.
 */
export const exibir = <T>(campo: Campo<T>): T | null => (emApresentacao ? campo.v : publico(campo));

export const aConfirmar = (campo: Campo<unknown>): boolean => emApresentacao && campo.s !== 'confirmado' && campo.v !== null;
