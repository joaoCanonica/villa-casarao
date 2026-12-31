# VILLA CASARÃO · Checklist de lançamento

> O site não ranqueia sozinho. O perfil no Google já tem 399 avaliações: é ele que leva gente ao site, e não o contrário.

## Antes de publicar

- [ ] `pnpm pendencias` sem bloqueante
- [ ] Domínio registrado em nome da Villa e preenchido em `src/config/villa.ts`
- [ ] Endereço sem www e com www levando ao mesmo lugar, sempre em https
- [ ] Endereço de prévia fora do Google (a prévia já sai com noindex)
- [ ] Medição ligada (README, "Medir o funil") e código do painel entregue à Villa
- [ ] Razão social e CNPJ em `responsavelPelosDados`, e a página `/privacidade/` lida pela Villa

## No dia

- [ ] **Google, perfil da empresa:** pôr o endereço do site no campo "Site" (a investigação não achou nenhum). Pôr também o link de visita: `/#visita`
- [ ] **Google, categoria:** conferir se a principal é "Local para casamentos"
- [ ] **Google, nome, endereço e telefone:** iguais aos do rodapé do site, letra por letra
- [ ] **Instagram, link da bio:** o site, e não o WhatsApp. O WhatsApp chega depois, com a cerimônia montada
- [ ] **Instagram, post fixado:** vídeo da porta abrindo, com "monte a cerimônia de vocês" e o link na bio
- [ ] **Search Console:** verificar o domínio e enviar `/sitemap-index.xml`
- [ ] **Search Console:** pedir indexação de `/` e de `/a-casa/`
- [ ] **Bing Webmaster Tools:** importar do Search Console. Alguns assistentes de IA buscam por lá
- [ ] Testar `/` e `/a-casa/` em https://search.google.com/test/rich-results e em https://validator.schema.org
- [ ] Mandar o link no WhatsApp para alguém e ver se aparece a porta

## Primeiro mês

- [ ] Trocar o Instagram pelo site nas listas de fornecedores que já citam a Villa
- [ ] Pedir a cada fotógrafo, decorador e cerimonialista creditado um link para a página da festa que fez
- [ ] Responder às avaliações novas no Google
- [ ] Atualizar nota, total e data em `villa.ts`

## Buscas que o site atende

| Busca | Página |
|---|---|
| casamento em Florianópolis, casamento no Ribeirão da Ilha | `/` |
| casamento ao ar livre Florianópolis, casamento com vista para o mar | `/` |
| capela para casamento Florianópolis | `/a-casa/` |
| decoração de casamento Florianópolis | `/festas/`, quando houver casamento autorizado |
| destination wedding Florianópolis | `/en/`, fase 2, com revisão humana |
