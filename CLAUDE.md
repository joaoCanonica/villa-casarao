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
