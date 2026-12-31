import type { APIRoute } from 'astro';
import { villa } from '../config/villa';
import { ambientesEm, daVillaEm } from '../i18n/idiomas';
import { publico } from '../lib/campo';
import { telefone } from '../lib/contato';
import { DESCRICAO } from '../lib/dados-estruturados';
import { duvidasNoAr } from '../lib/duvidas';
import { paginas } from '../lib/navegacao';

/** Resumo para assistentes de IA. Só sai o que está confirmado; o que falta é dito como falta. */
export const GET: APIRoute = async ({ site }) => {
  const url = (caminho: string) => (site ? new URL(caminho, site).href : caminho);
  const e = publico(villa.endereco);
  const google = publico(villa.google);
  const capacidade = publico(villa.capacidade);
  const daVilla = daVillaEm('pt');
  const lidoEm = google && new Date(google.lidoEm).toLocaleDateString('pt-BR', { dateStyle: 'long', timeZone: 'UTC' });
  const falta = [
    !capacidade && 'capacidade',
    !daVilla.incluso && 'o que está incluso',
    !daVilla.hospedagem && 'hospedagem',
    'preço',
    'datas livres',
  ].filter(Boolean);
  const lista = (itens: (string | null | undefined | false)[]) => itens.filter(Boolean).map((i) => `- ${i}`);

  const linhas = [
    '# Villa Casarão',
    '',
    `> ${DESCRICAO}`,
    '',
    '## Contato',
    '',
    ...lista([
      e && `Endereço: ${e.rua}, ${e.numero}, ${e.bairro}, ${e.cidade}/${e.uf}, ${e.cep}`,
      `WhatsApp: ${telefone(villa.whatsapp)?.texto}`,
      telefone(villa.whatsappAlternativo) && `Outro WhatsApp: ${telefone(villa.whatsappAlternativo)!.texto}`,
      telefone(villa.telefoneFixo) && `Telefone: ${telefone(villa.telefoneFixo)!.texto}`,
      publico(villa.instagram) && `Instagram: ${publico(villa.instagram)}`,
      daVilla.atendimento && `Visitas: ${daVilla.atendimento}`,
      google && `Google: nota ${google.nota.toLocaleString('pt-BR')} com ${google.total} avaliações, em ${lidoEm}. ${google.link}`,
    ]),
    '',
    '## O lugar',
    '',
    ...lista(ambientesEm('pt').map((a) => `${a.nome}: ${a.fatos.join(' ')}`)),
    ...lista([
      capacidade && `Capacidade, sentados: ${capacidade.cerimonia} na cerimônia e ${capacidade.festa} na festa`,
      daVilla.hospedagem && `Hospedagem: ${daVilla.hospedagem}`,
      daVilla.incluso && `Incluso: ${daVilla.incluso.join('; ')}`,
      daVilla.historia && `História: ${daVilla.historia}`,
    ]),
    '',
    '## Dúvidas',
    '',
    ...(await duvidasNoAr()).flatMap((d) => [`### ${d.pergunta}`, '', d.resposta, '']),
    '## Páginas',
    '',
    `- [Página inicial](${url('/')}): montador da cerimônia em 3D, dúvidas e visita`,
    ...(await paginas()).map((p) => `- [${p.rotulo}](${url(p.href)})`),
    '',
    '## O que só a Villa responde',
    '',
    `Este site não informa ${falta.slice(0, -1).join(', ')} nem ${falta.at(-1)}. Perguntem pelo WhatsApp.`,
    '',
  ];
  return new Response(linhas.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
