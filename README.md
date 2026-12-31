# Villa Casarão

Site estático em Astro. As regras do projeto estão em `CLAUDE.md`, e a sequência de trabalho em `docs/VILLA_PACOTE_PROMPTS_CODE.md`.

    pnpm install
    pnpm dev             # site com a faixa de pendências
    pnpm pendencias      # o que falta, no terminal
    pnpm test
    pnpm check           # tipos
    pnpm build           # produção: falha enquanto houver bloqueante
    pnpm build:previa    # para mostrar antes da hora: noindex e faixa de pendências
    pnpm build:apresentacao  # para mostrar ao cliente: noindex, sem a faixa, dado não confirmado marcado "A confirmar com a Villa"

## Onde mexer

- `src/config/villa.ts`: todo dado da Villa, com status e fonte. Só `confirmado` aparece no site. Na apresentação, o resto aparece marcado.
- `media.manifest.json`: autor e autorização de cada foto e vídeo. `pnpm midia` inclui arquivos novos sem apagar o que já foi preenchido. Em `autorizacao`, escreva onde ela está ("e-mail de 05/01/2027"), sem subir o documento.
- `src/content/`: avaliações, dúvidas, festas e fornecedores.
- `src/lib/contato.ts`: único lugar que monta link de WhatsApp.

## No ar, como apresentação

O `vercel.json` publica `build:apresentacao`, fora das buscas. As fotos aparecem mesmo sem autorização registrada: é uma versão para mostrar, não para divulgar.

**Para virar o site definitivo:** resolva os bloqueantes e, no `vercel.json`, troque o comando para `pnpm build` e apague `headers` (é o que esconde o site do Google).

## Pastas fora do site

`docs/` e `prototipo/` são referência. `assets/` e `videos/` são os originais, e o site usa só `src/assets/` e `public/`.

## Sistema visual

Com `pnpm dev`, abra `/_sistema`. A rota não existe no build. Cor só em `src/styles/tokens.css`: `pnpm test` falha se aparecer cor em outro arquivo ou buganvília fora do botão.

## Porta (`src/components/Porta`)

- `cena.ts` faz a conta (ângulo, câmera, opacidades), `tela.ts` desenha em WebGL puro e `porta.ts` liga rolagem, clique e som. O HTML e o CSS de `Porta.astro` são o primeiro quadro: se mudar a câmera em `cena.ts`, mude lá também.
- Tela em pé (até 4/5) tem enquadramento próprio. O mesmo corte está em `Foto.astro` e `Monte.astro`.
- Aparelho lento perde resolução e, por último, o vento e a poeira. Sem WebGL, a porta nasce aberta.

## Montador (`src/components/Monte`)

- **Estado na URL:** `estado.ts` lê e escreve `a`, `b` (nomes), `d` (data), `h`, `f`, `c`, `x` (detalhes) e `g` (convidados). O formulário usa os mesmos nomes.
- **Medição:** nunca enviar o endereço da página, porque ele leva os nomes do casal. Só passa o que está em `src/lib/funil.ts`.
- **Cena 3D:** `cena/` só é baixada perto da seção. As cores dos materiais ficam em `cena/paleta.ts`; as da interface, em `tokens.css`.
- **Convidados:** o teto vem de `villa.capacidade`. Enquanto ela não for confirmada, vale 150 com aviso na página.
- **Conferência:** no `pnpm dev`, `cenaDoMonte.medidas()` no console mostra desenhos por quadro e resolução, e `cenaDoMonte.ganso(7)` chama o ganso.

## Festas e janelas

- **Casamento no ar:** `src/content/festas.json`. Em produção, só aparece o que tem quem fez a decoração, as flores e a foto (ou o filme) e a `autorizacao` do casal. Sem nenhum, a seção, o link do topo e `/festas` não são gerados.
- **Crédito de foto:** sai de `autor` no `media.manifest.json`. Em produção, usar mídia sem autor ou autorização derruba o build.
- **Clipes:** `public/video/<nome>.mp4` e o primeiro quadro em `src/assets/clipe/<nome>.webp`. Trocou o vídeo, troque o quadro.

## Dúvidas e visita

- **Dúvida no ar:** `src/content/duvidas.json`, só com `resposta.s` em `confirmado`. As outras ficam na lista de pendências.
- **Visita:** as três escolhas entram na mensagem por `src/lib/mensagem.ts`. Sem JavaScript, fica o link direto.

## A casa e fornecedores

- **Ambientes:** `src/config/ambientes.ts`, uma foto e dois fatos cada, com fonte. Os de hoje são só o que se vê na foto.
- **Hospedagem, história, capacidade e o que está incluso:** entram em `/a-casa` sozinhos quando ficam `confirmado` em `villa.ts`.
- **Fornecedores:** `src/content/fornecedores.json` (`id`, `nome`, `servico`, `link`, `autorizacao` e, se houver, `servicoEm`). Vazio, a página não é gerada.

## Idiomas (`src/i18n`)

- **Publicar:** preencher `revisao` em `idiomas.ts` com o nome de quem revisou e a data. Sem isso, `/en` e `/es` só abrem no `pnpm dev`.
- **O que já tem tradução:** topo, rodapé, `/a-casa` e `/fornecedores`, em rascunho. A página inicial e as festas só existem em português.
- **Texto vindo da Villa:** confirmado em português e com `daVilla` em `null` na tradução, não aparece naquele idioma.

## Busca e IAs

- **Domínio:** preencher `dominio` em `villa.ts` (com https) liga canonical, sitemap, imagem de compartilhamento e migalhas. Sem ele, nada disso sai.
- **JSON-LD:** `src/lib/dados-estruturados.ts`, só com dado confirmado. Nota do Google fica em texto: um teste barra marcação de avaliação.
- **Dúvidas, FAQ e `/llms.txt`:** leem a mesma lista confirmada.
- **Imagem de compartilhamento:** `src/assets/og/porta.webp`, 1200 x 630.
- **Depois de publicar:** `docs/VILLA_CHECKLIST_LANCAMENTO.md`.

## Fontes

A Ysabeau Office foi cortada para os pesos de 500 a 650, os únicos usados. Peso fora disso exige refazer o arquivo a partir do pacote `@fontsource-variable/ysabeau-office`.

## Medir o funil

O site conta porta aberta, montador iniciado, opção mudada, imagem baixada e clique no WhatsApp (de onde e com quais escolhas). Sem cookie, sem identificador, sem nome e sem data completa. A lista fechada fica em `src/lib/funil.ts`, e o banco recusa qualquer valor fora dela.

Para ligar:

1. Criar um projeto no Supabase, de preferência em São Paulo, e rodar `supabase/migrations/20261231000000_funil.sql` no editor SQL.
2. No mesmo editor, rodar `select funil.novo_codigo();`. O código aparece uma vez só.
3. Preencher `medicao` em `villa.ts` com a url e a chave **publicável**. Nunca a `service_role`.
4. Publicar e abrir `/painel/#CODIGO`. Guardar nos favoritos. Quem tem o endereço vê os números.

- **Trocar o código:** `delete from funil.acesso;` e gerar outro.
- **Ver sem banco:** `pnpm dev` e `/painel?exemplo`, com dados inventados.
- **Prévia e dev não contam**, mesmo com a medição ligada. Quem usa sinal de não rastrear ou recusa em `/privacidade` também não.
- **Limites:** 5.000 eventos por dia e 13 meses guardados. O endereço de envio é público, então alguém pode inflar os números: servem para comparar, não para cobrar.
- **Plano gratuito do Supabase:** pausa o projeto sem uso. O site continua funcionando, só não conta.

## Revisão antes de publicar

```bash
pnpm build:previa
pnpm test
pnpm qa
```

`pnpm qa` abre o que está em `dist` em 390, 768, 1440 e 1920: clica em cada botão e link, anda só com o teclado, roda o axe e confere sem JavaScript, sem WebGL e com movimento reduzido. Falha se a página inicial passar de 1,2 MB (sem 3D nem vídeo) ou de 35 KB de JavaScript inicial. Na primeira vez em cada computador: `pnpm exec playwright install chromium`. `pnpm test` procura as palavras proibidas no build.
