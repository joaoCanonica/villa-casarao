# VILLA CASARÃO · PACOTE DE PROMPTS PARA O CLAUDE CODE (SUPER PREMIUM)

> WAXLO · 30/12/2026 · **uma sessão = um prompt = um commit**
> Trabalhe na branch `site` (leve). A `main` guarda os originais:
> `git clone --single-branch -b site https://github.com/joaoCanonica/villa-casarao.git`
> Prompts 2 e 3: melhor modelo e esforço máximo. Os outros, padrão.

---

## BLOCO DE CONTEXTO (o Prompt 0 salva em CLAUDE.md e AGENTS.md)

```
PROJETO: site super premium da Villa Casarão, espaço exclusivo para casamentos. Rod. Baldicero Filomeno, 11789,
Ribeirão da Ilha, Florianópolis/SC, 88064-002. Agência: WAXLO. pt-BR.
META ÚNICA: conversa no WhatsApp (55 48 99152-0918) com data, horário, estilo e convidados já escolhidos.

QUEM LÊ: casais, muitos de outra cidade ou país, que talvez não consigam visitar antes. Depois, cerimonialistas.
TOM: caloroso e direto, com um pouco de humor. "Vocês". Nunca supor noiva e noivo.

VERDADE
1. Dado só aparece se estiver em src/config como "confirmado". Status: confirmado | aviso | bloqueante.
   Produção falha com bloqueante; em dev aparece a lista de pendências.
2. BLOQUEANTES: capacidade, o que está incluso, hospedagem, autorização de cada foto e vídeo.
   AVISO: ano e história da casa, distância do aeroporto, horário de música, cachorro.
3. História da casa: só com documento e com o aval da Villa. Não romantizar a época e não chamar de "colonial" em
   texto nosso.
4. Google: 4,8 com 399 avaliações em 30/12/2026. Texto com data e link. PROIBIDO AggregateRating no código.
   Citações: só as do protótipo, sem alterar.
5. Clima: o espaço é aberto. Dizer isso. Não prometer que não molha nem que é fresco.
6. PROIBIDO: "dia dos sonhos", "conto de fadas", "inesquecível", "mágico", preço inventado, "últimas datas".
7. 3D e imagem baixada levam "Imagem ilustrativa".
8. Toda foto tem autor e autorizacao no media.manifest.json. Sem isso não entra em produção.

VISUAL — assinaturas "A PORTA" e "CINCO JANELAS".
Cores: porta #1F5E4B · mata #12312A · janela #1E4E9C · cunhal #E37B3E · buganvília #B8145A (só botão principal) ·
cal #F5F7F3 · cal2 #E7ECE5 · tinta #17302A · apoio #4A625B.
Fontes: Rosarivo (títulos) e Ysabeau Office variável (texto, 500). Self-hosted.
NÃO FAZER: letra cursiva, dourado, bege com serifa itálica, coração, aliança, rótulo pequeno em caixa alta, cards iguais,
fade-up em tudo, carrossel automático, música automática, pop-up.

STACK: Astro estático, TypeScript strict, pnpm. Three.js só no montador, carregado perto da seção. Sem GSAP/Lenis.
METAS: LCP < 2 s no 4G, CLS < 0,05, INP < 200 ms, Lighthouse ≥ 95, JS inicial < 35 KB gz (fora o 3D), AA.
prefers-reduced-motion e ausência de WebGL têm versão completa.
REFERÊNCIA VIVA: prototipo/villa-casarao-prototipo.html (abrir), fonte.html e cena.js (ler e reaproveitar).
```

---

## PROMPT 0 — Fundação

```
Leia docs/VILLA_INVESTIGACAO_CLIENTE.md e docs/VILLA_MAPA_MIDIA.md. Salve o BLOCO DE CONTEXTO em CLAUDE.md e AGENTS.md.
1. Projeto Astro na raiz sem apagar src/assets, public, docs e prototipo. docs/ e prototipo/ fora do deploy.
2. src/config/villa.ts com Campo<T> = { v: T|null; s: 'confirmado'|'aviso'|'bloqueante'; fonte: string }.
3. src/lib/contato.ts: única função que monta o link do WhatsApp, com contexto (visita, montador, dúvida).
4. Content collections: avaliacoes (nome, trecho, link, data de leitura), festas (nome, fotos, creditos[]),
   duvidas, fornecedores (vazia, com schema).
5. media.manifest.json por script: arquivo, origem, autor, autorizacao, pessoaIdentificavel, alt.
6. Layout, metadados, favicon provisório com a porta em arco (desenho nosso), skip-link, faixa de pendências em localhost.
ACEITE: dev passa; produção falha listando os bloqueantes. Commit "chore: fundação".
```

## PROMPT 1 — Sistema visual

```
Tokens, escala fluida, fontes self-hosted com preload só da Rosarivo.
Componentes: Topo (some ao descer, volta ao subir), Botão, Grupo de opções, Campo, Faixa, Janela, Citação, Pergunta, Rodapé.
Página /_sistema só em dev.
ACEITE: capturas 390 e 1440; axe sem erro; nenhuma cor fora dos tokens. Commit "feat: sistema visual".
```

## PROMPT 2 — A PORTA · esforço máximo

```
Porte a abertura do protótipo para src/components/Porta. As medidas da foto são fixas: perspectiva 1357px, origem 735/610,
folhas de 476 x 1040 px em x 264 e 740, y 182. A porta termina a 83 graus e funde com a foto aberta.
1. LCP = capela-fechada + folhas em AVIF. A foto aberta entra em seguida. Sem JS: foto aberta, título e botão.
2. Abre no clique, no Enter e na rolagem. Nenhuma camada pode cobrir o botão (o protótipo já teve esse bug).
3. Eleve: poeira na luz da fresta, sombra das folhas no piso, rangido curto SÓ se a pessoa ligar o som.
4. Depois de aberta, a câmera atravessa o arco e chega ao montador já na vista do altar.
ACEITE: 60 fps no desktop e no celular médio; reduced motion mostra a porta aberta. Commit "feat: porta".
```

## PROMPT 3 — MONTE A CERIMÔNIA · esforço máximo

```
Porte cena.js para src/components/Monte em módulos: terreno, vegetacao, capela, cobertura, flores, luz, camera, placa, convite.
1. Todas as opções do protótipo. Estado na URL (?a=&b=&d=&h=&f=...) para o casal mandar um para o outro.
   Os nomes não vão para analytics.
2. Desempenho: no máximo 90 draw calls, folhagem com metade das instâncias no celular, sombra 1024, DPR até 1,6,
   renderizar só quando algo muda, pausar fora da tela. 30 fps ou mais em celular médio.
3. Eleve: gramado com fios perto da câmera, tecido com vento leve, pétalas caindo quando escolhidas, ganso atravessando o
   gramado de vez em quando, reflexo do céu no piso molhado com chuva.
4. Troca de vista nunca atravessa parede: do alto para o altar passa por cima do corredor (já resolvido no protótipo).
5. Convidados: teto vem do config. Enquanto pendente, 150 com aviso.
6. Convite: PNG 1080 x 1920, com navigator.share no celular e download no computador.
7. WhatsApp: mensagem igual à do protótipo, com o link do estado no fim.
ACEITE: teclado completo; sem WebGL mostra a foto da capela e o formulário continua funcionando; capturas das 4 vistas,
3 horários, 4 paletas e chuva em 390 e 1440. Commit "feat: monte a cerimônia".
```

## PROMPT 4 — Cinco janelas e a festa

```
Cinco Janelas: fachada em CSS como no protótipo; no celular, rolagem lateral com a janela abrindo no centro.
Ao abrir pela segunda vez a mesma janela, foto em tela cheia com crédito.
A festa: três decorações reais, com nome de quem fez (decoração, flores, foto). Página /festas com uma página por casamento
autorizado.
Faixa aérea e anfitriões (gansos e ovelhas): vídeo mudo, só perto da tela, com poster.
ACEITE: nenhuma foto sem autor em produção; CLS 0 na troca de abas. Commit "feat: janelas e festa".
```

## PROMPT 5 — Avaliações, dúvidas e visita

```
Avaliações: nota, total, data e link. Cinco citações do protótipo, texto idêntico.
Dúvidas: chuva, calor, vento, dormir, estacionamento e acessibilidade, música, fornecedores, cachorro. Resposta sem
confirmação não vai ao ar.
Visita: três toques. Dia da semana, período, quantas pessoas vêm. Abre o WhatsApp com a mensagem pronta. Avisar que é só com
hora marcada. Segundo número e fixo como alternativa.
ACEITE: funciona sem JS com link direto. Commit "feat: visita".
```

## PROMPT 6 — /a-casa, /fornecedores e idiomas

```
/a-casa: capela, casarão, varanda, coreto, lago, ponte, hospedagem. Uma foto grande e dois fatos por ambiente.
História só com material enviado pela Villa.
/fornecedores: quem a Villa indicar, com link e autorização.
Estrutura i18n pronta para inglês e espanhol; publicar só quando houver revisão humana.
ACEITE: nenhuma afirmação fora do config. Commit "feat: a casa".
```

## PROMPT 7 — SEO e GEO

```
Intenções: casamento em Florianópolis, casamento ao ar livre Florianópolis, casamento com vista para o mar, capela para
casamento Florianópolis, casamento no Ribeirão da Ilha, destination wedding Florianópolis (página em inglês, fase 2).
JSON-LD: LocalBusiness/EventVenue, FAQPage, BreadcrumbList. Sem AggregateRating. sitemap, robots, canonical, OG com a porta.
llms.txt com fatos confirmados. Checklist: pôr o site no Google e no Instagram.
ACEITE: validador sem erro. Commit "feat: seo e geo".
```

## PROMPT 8 — Medir o funil

```
Eventos sem dado pessoal: porta_aberta, montador_iniciado, montador_mudou (qual opção), convite_baixado, whatsapp (origem).
Painel simples para a Villa: quantos montaram, quantos chamaram, mês mais procurado, horário e flores preferidos.
Aviso de privacidade e consentimento quando exigido.
ACEITE: nenhum nome ou data completa enviado. Commit "feat: funil".
```

## PROMPT 9 — QA final

```
Playwright em 390, 768, 1440 e 1920. Clique real em todos os botões. axe sem erro sério. Lighthouse móvel ≥ 95.
Teclado, reduced motion, sem WebGL, sem JS. Home sem 3D nem vídeo abaixo de 1,2 MB.
Buscar no build: "sonho", "inesquec", "mágic", "conto de fadas", "colonial" (só na citação), "noiva", "noivo".
Listar o que segue bloqueante. Commit "chore: qa".
```
