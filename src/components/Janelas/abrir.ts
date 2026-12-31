/** Abre uma janela e fecha as vizinhas da mesma fachada. Fora de uma fachada, cada uma é independente. */
export function abrirJanela(janela: HTMLElement) {
  const fachada = janela.closest('.fachada');
  const mudar = (j: HTMLElement, abrir: boolean) => {
    j.dataset.aberta = String(abrir);
    j.querySelector('h3 button')!.setAttribute('aria-expanded', String(abrir));
  };
  for (const outra of fachada?.querySelectorAll<HTMLElement>('.janela[data-aberta="true"]') ?? []) {
    if (outra !== janela) mudar(outra, false);
  }
  if (janela.dataset.aberta !== 'true') mudar(janela, true);
}
