# Checklist de revisão humana (1 Short, ~3 minutos)

O portão automático (`core/pipeline/qa.py`) já bloqueia: fontes ausentes, links nos metadados (S10),
narração sem origem, duração, música com direitos, sangue, títulos repetidos e mais 20 regras. Esta lista cobre
o que **só um humano vê**. Use-a por amostragem: 1 Short por canal por dia na primeira semana; depois 2 ou 3
por dia em canais diferentes. Assista no celular, em tela cheia, com som.

Uma resposta "não" em qualquer item com ⛔ significa: tirar do ar (Studio → Visibilidade → Privado) e anotar o
motivo em `python -m core.cli reject <id> --reason "..."`. Os outros itens viram nota para o roteiro seguinte.

## 1. Primeiros 3 segundos
- [ ] A primeira frase e a primeira imagem fazem uma pergunta ou mostram algo inesperado?
- [ ] Nada de logo, vinheta ou "neste vídeo..." antes do assunto.

## 2. Verdade (⛔)
- [ ] ⛔ Cada número dito aparece numa das fontes citadas na descrição (abra uma, confira um número).
- [ ] ⛔ Nenhuma afirmação de saúde, finanças ou segurança vira conselho ("faça isso").
- [ ] ⛔ Ficção (ch09) diz que é ficção na descrição; não-ficção não inventa diálogos ou cenas como fato.

## 3. Imagem
- [ ] ⛔ Nenhum quadro preto, congelado, texto cortado pela borda ou "undefined/NaN".
- [ ] A imagem mostra o que a narração está dizendo naquele momento (não fica atrasada).
- [ ] O visual é o do canal (o kit dele), não o explainer genérico de ícones.
- [ ] As legendas estão legíveis e acompanham a voz palavra por palavra.

## 4. Som
- [ ] A voz é a voz do canal, sem cortes, eco ou palavra engolida.
- [ ] Volume igual ao de outros Shorts (sem precisar mexer no volume do celular).

## 5. Metadados (⛔)
- [ ] ⛔ Descrição sem nenhum link: as fontes aparecem só pelo nome ("Wikipedia: Mars Climate Orbiter").
- [ ] ⛔ Título não promete o que o vídeo não entrega.
- [ ] Rótulo "conteúdo alterado ou sintético" marcado se houver visual realista de pessoa, evento ou lugar real (doc 03; os filmes desenhados da rede normalmente não exigem).

## 6. Rede
- [ ] Não repete o tema de outro Short publicado nos últimos 30 dias (deste canal ou de um canal irmão).
- [ ] O final fecha a ideia (sem "parte 2" se não houver parte 2).

## Registro
Anote em uma linha por Short: data, canal, id do vídeo, itens marcados "não". Três "não" no mesmo item em uma
semana viram uma regra nova no portão automático (é assim que S10 nasceu).
