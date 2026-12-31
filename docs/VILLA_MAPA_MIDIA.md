# VILLA CASARÃO · MAPA DE MÍDIA

> Tudo do repositório foi visto. O que virou material do site está em `src/assets` e `public/video`.

## O que falta

- **Originais em alta.** As fotos do Google têm 680 px. Servem para o protótipo e ficam moles em tela grande: pôr do sol, baía e fachada são as mais urgentes.
- **Logo original.** É uma aquarela: não dá para vetorizar sem perder o desenho. No topo do site usei o nome em Rosarivo até a original chegar.
- **Autorização e nome** do autor de cada foto e vídeo.
- Quartos, salão interno e chalés: não há foto boa deles.
- Tour 360, se a Villa topar (fase 2).

## Imagens

| # | Arquivo | O que é | Uso |
|---|---|---|---|
| I1 | `SaveClip.App_6196717…0499758316_n.jpg` | Porta da capela aberta para a baía | **Abertura do site.** A melhor imagem do material |
| I2 | `SaveClip.App_6204349…2903109448_n.jpg` | Caminho de flores e tenda | Reserva, 640 px |
| I3 | `SaveClip.App_7355045…2295475469_n.jpg` | Garçom em contraluz | Reserva |
| I4 | `SaveClip.App_7474091…3264738359_n.jpg` | Lago e casarão | Página A casa |
| I5 | `SaveClip.App_8135255…5216383653_n.jpg` | Casarão entre árvores, vertical | Reserva; usei o quadro do V1 |
| I6 | `SaveClip.App_9423287…3726767285_n.jpg` | Mesa de doces coral, 3072 px | **A festa** |
| I7 | `SaveClip.App_9435510…1431179912_n.jpg` | Lírios e rosas | **A festa** |
| I8 | `SaveClip.App_9436801…6212017952_n.jpg` | Mesa posta com velas | **A festa** |
| I9 | `SaveClip.App_9447381…7825501342_n.jpg` | Mesa longa sob a cobertura | **Janela 4** |
| I10 | `SaveClip.App_9454548…7568337947_n.jpg` | Mesa longa e luminárias | Página de festas |
| I11 | `SaveClip.App_9462979…5790980122_n.jpg` | Mesa redonda coral | **A festa** |
| I12 | `logo.jpg` | Logo, 150 px | Rodapé, provisório |
| I13 | `unnamed (1).jpg` | Pôr do sol na baía | **Janela 5** |
| I14 | `unnamed (2).jpg` | Bancos e mesa do altar | Referência do 3D |
| I15 | `unnamed (3).jpg` | Cadeiras de vime e baía | Reserva, 287 px |
| I16 | `unnamed (4).jpg` | Coreto e escadaria | Referência do 3D |
| I17 | `unnamed (5).jpg` | Casarão, com marca do fotógrafo | Fora: marca de terceiro |
| I18 | `unnamed (6).jpg` | Cerimônia sob a cobertura transparente | Referência do 3D; convidados de costas |
| I19 | `unnamed (7).jpg` | Baía entre as árvores | **Visita** |
| I20 | `unnamed (8).jpg` | Balanço e fim de tarde | Reserva |
| I21 | `unnamed (9).jpg` | Coreto com pessoas | Fora: pessoas |
| I22 | `unnamed.jpg` | Fachada com as cinco janelas | Referência da seção Cinco Janelas |

## Vídeos

| # | Arquivo | Conteúdo | Uso |
|---|---|---|---|
| V1 | `SaveClip.App_AQM6Ukf…A90UFkJWSzrk.mp4` | Filme de casal, Matheus Mombach, deitado de lado | Quadros do casarão, da ponte e do céu, já virados |
| V2 | `SaveClip.App_AQMBVm0…3lr8ZguHB6nw.mp4` | Filme de casamento, Dream Films, horizontal | Vista aérea, coreto, silhueta na capela, flor de tecido |
| V3 | `SaveClip.App_AQMGXpv…tKIlljGHs9zM.mp4` | Passeio pelo jardim e pela varanda | Clipe do lago |
| V4 | `SaveClip.App_AQNUGkM…8M7s78b_QrOY.mp4` | Decoração jardim claro | 4 fotos da festa |
| V5 | `SaveClip.App_AQO4vbQ…Wf1jvRJTnn6E.mp4` | Festa branca: comida e serviço | 3 fotos. Rostos ficaram fora |
| V6 | `SaveClip.App_AQOPprV…SpcDOvwav40U.mp4` | Gansos no pátio da capela | **Clipe dos anfitriões** |
| V7 | `snapinsta-1798684045814.mp4` | Ovelhas, chalé amarelo, buganvília, capela | **Clipe dos anfitriões** |

## Feito para o site

- `porta/porta-e` e `porta-d`: as duas folhas da porta, recuperadas da foto I1 com a perspectiva corrigida. A parte de baixo, escondida pelo banco, foi completada.
- `porta/capela-fechada`: a mesma foto sem as folhas abertas, para a porta poder fechar.
- `texturas/`: pedra, lajota e grama geradas em código, sem direito de terceiro.
- `public/video/aerea.mp4`: cortado em 3,4 s. A versão anterior terminava com o rosto de uma pessoa em close.
- Origem de cada arquivo conferida por comparação de imagem e registrada em `media.manifest.json`. `festa/branco-rosa` é do V2 (Dream Films), outro casamento, e por isso ficou fora da festa "Branco", que é do V5.
- `porta/porta-e` e `porta-d`: emenda horizontal na altura de 620 px desfeita. Os bancos voltam para a frente das folhas por recorte em `Porta.astro`.
- `public/video/aerea.mp4`: refeito do V2 em 1276 px (trecho de 159,65 s a 161,65 s), duas vezes mais lento e em ida e volta, para o laço não ter corte.
- `clipe/`: primeiro quadro de cada vídeo, usado como imagem parada.
