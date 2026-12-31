import assert from 'node:assert/strict';
import { test } from 'node:test';
import { linkWhatsApp, telefone } from './contato.ts';
import type { Montagem } from './mensagem.ts';

const texto = (url: string) => new URL(url).searchParams.get('text');
const base: Montagem = {
  a: '', b: '', data: '', hora: 'tarde', flor: 'coral', caminho: 'arranjos',
  arco: false, tecido: true, luzes: true, gente: 100,
};

test('visita: mensagem do protótipo no número principal', () => {
  const url = linkWhatsApp({ tipo: 'visita' });
  assert.equal(new URL(url).pathname, '/5548991520918');
  assert.equal(texto(url), 'Olá! Vim pelo site da Villa Casarão e quero marcar uma visita.');
});

test('visita: só entra na mensagem o que foi escolhido', () => {
  const t = texto(linkWhatsApp({ tipo: 'visita', dia: 'sábado', periodo: '', pessoas: '3 ou 4' }));
  assert.equal(t, 'Olá! Vim pelo site da Villa Casarão e quero marcar uma visita.\n• Dia: sábado\n• Quantas pessoas vêm: 3 ou 4');
});

test('montador sem nada preenchido: mensagem do protótipo', () => {
  assert.equal(
    texto(linkWhatsApp({ tipo: 'montador', montagem: base })),
    'Olá! Montamos nossa cerimônia no site da Villa Casarão:\n• Data: a escolher\n• Horário: 15h\n• Flores: coral\n• Corredor: arranjos\n• Detalhes: tecidos, luzes\n• Convidados: 100\nQueremos marcar uma visita.',
  );
});

test('montador completo: nomes, & e link do estado no fim', () => {
  const link = 'https://exemplo.test/?a=Jo%C3%A3o&b=Rui&h=ocaso';
  const t = texto(
    linkWhatsApp({
      tipo: 'montador',
      link,
      montagem: { ...base, a: 'João', b: 'Rui', data: 'sábado, 9 de outubro de 2027', hora: 'ocaso', flor: 'azulejo', caminho: 'tudo', arco: true, tecido: false, luzes: false },
    }),
  );
  assert.ok(t?.startsWith('Olá! Somos João e Rui. Montamos'));
  assert.match(t ?? '', /pôr do sol\n• Flores: azul e branco\n• Corredor: arranjos e pétalas\n• Detalhes: arco de flores\n/);
  assert.ok(t?.endsWith(`Queremos marcar uma visita.\n${link}`));
});

test('dúvida e linha alternativa', () => {
  const url = linkWhatsApp({ tipo: 'duvida', pergunta: 'E se chover?' }, 'alternativa');
  assert.equal(new URL(url).pathname, '/5548992098800');
  assert.equal(texto(url), 'Olá! Vim pelo site da Villa Casarão e tenho uma dúvida: E se chover?');
});

test('telefone celular, fixo e não confirmado', () => {
  const c = (v: string, s: 'confirmado' | 'aviso' = 'confirmado') => telefone({ v, s, fonte: '' });
  assert.deepEqual(c('5548991520918'), { texto: '(48) 99152-0918', link: 'tel:+5548991520918' });
  assert.equal(c('554832364251')?.texto, '(48) 3236-4251');
  assert.equal(c('554832364251', 'aviso'), null);
});
