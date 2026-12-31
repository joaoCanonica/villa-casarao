# Villa Casarão

Site estático em Astro. As regras do projeto estão em `CLAUDE.md`, e a sequência de trabalho em `docs/VILLA_PACOTE_PROMPTS_CODE.md`.

    pnpm install
    pnpm dev             # site com a faixa de pendências
    pnpm pendencias      # o que falta, no terminal
    pnpm test
    pnpm check           # tipos
    pnpm build           # produção: falha enquanto houver bloqueante
    pnpm build:previa    # para mostrar antes da hora: noindex e faixa de pendências

## Onde mexer

- `src/config/villa.ts`: todo dado da Villa, com status e fonte. Só `confirmado` aparece no site.
- `media.manifest.json`: autor e autorização de cada foto e vídeo. `pnpm midia` inclui arquivos novos sem apagar o que já foi preenchido. Em `autorizacao`, escreva onde ela está ("e-mail de 05/01/2027"), sem subir o documento.
- `src/content/`: avaliações, dúvidas, festas e fornecedores.
- `src/lib/contato.ts`: único lugar que monta link de WhatsApp.

## Pastas fora do site

`docs/` e `prototipo/` são referência. `assets/` e `videos/` são os originais, e o site usa só `src/assets/` e `public/`.

## Sistema visual

Com `pnpm dev`, abra `/_sistema`. A rota não existe no build. Cor só em `src/styles/tokens.css`: `pnpm test` falha se aparecer cor em outro arquivo ou buganvília fora do botão.

## Montador (`src/components/Monte`)

- **Estado na URL:** `estado.ts` lê e escreve `a`, `b` (nomes), `d` (data), `h`, `f`, `c`, `x` (detalhes) e `g` (convidados). O formulário usa os mesmos nomes.
- **Analytics:** nunca enviar o endereço cru, porque ele leva os nomes do casal. Usar `semNomes()`.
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
