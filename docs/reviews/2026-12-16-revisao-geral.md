# Revisão geral da rede: 10 canais Shorts (2026-12-16)

Escopo: canais, agentes, arquitetura, automações, políticas, custos e escala. A trava operacional do dono
(render 0, narração $0, sem upload e sem execução agendada) foi **mantida**. Nada foi renderizado, narrado
ou publicado, e nenhuma API paga foi chamada. As únicas chamadas externas foram leituras das páginas oficiais do YouTube.

## 1. O que estava errado e o que foi corrigido

| # | Problema | Impacto | Correção |
|---|---|---|---|
| 1 | 5 testes de `test_daily` liam a trava real do `network.yaml` (render 0) | CI vermelho: um erro de verdade ficaria escondido no meio | Os testes passam a usar os padrões do código, e a trava continua valendo em produção. **195 testes passando, 0 falhas** |
| 2 | O orçamento OpenAI (`$0.60`) era gasto em ordem alfabética, com `break` ao estourar | Num dia de orçamento curto, ch09 e ch10 ficariam **sempre** sem roteiro | `channel_order()`: a ordem gira todo dia, e quem fica sem roteiro aparece no relatório. Teste novo |
| 3 | Cada pesquisador via só os títulos do próprio canal | Dois canais podiam contar a mesma história (o Mars Orbiter cabe em história, engenharia e espaço), e isso lê como produção em massa | O pesquisador também recebe os últimos títulos dos canais irmãos. Teste novo |
| 4 | O doc 02 prometia descrições explicando o processo editorial, mas isso nunca foi implementado | Sinal de originalidade ausente na revisão humana do YPP | `PROCESS_NOTE` em toda descrição, com texto honesto: roteiro pesquisado, visual desenhado, voz sintética. Teste novo |
| 5 | `narration.voice` dos 10 `channel.yaml` dizia "narrador humano contratado" | O texto ia para o brief dos agentes (instrução contraditória) e para os docs de estratégia | Sincronizado com as vozes reais (`themes.py`) e docs regenerados |
| 6 | Não havia como saber o que falta para um canal 11 | Escalar exigia arqueologia em 8 registros | `tests/test_channel_completeness.py` lista cada peça faltante por canal. Guia em `docs/architecture/add-a-channel.md`. Testes com "== 10" passaram a derivar das pastas |

Também verificado e sem problema: os JSON de estado estão íntegros. O erro `Extra data` de 16/12 (14 renders) já tinha sido corrigido no commit `3a963c5` (parse do loudnorm). Os workflows respeitam a trava.

## 2. Avaliação por canal (identidade, formato e agente)

Os agentes são **um gerador de briefs por canal** (`core/agents/roles.py`), alimentado pelo `channel.yaml`, pelo
catálogo de planos do kit (`film_catalog`) e pelas regras da rede. Com isso não há conflito entre os 10, e uma correção vale para todos.
A qualidade de cada "agente" depende de duas coisas: o config do canal e o vocabulário visual do kit.

| Canal | Identidade / formato | Vocabulário do kit | Nota | Risco principal / ação |
|---|---|---|---|---|
| ch01 Astroruler | Instrumento de planetário, "Scale Shock" | 9 planos, 17 props | **A** | Nicho saturado de comparações de escala; o diferencial é o instrumento, então vale manter os títulos fora do clichê "if Earth were a…" |
| ch02 Three Layer View | Cutaway axonométrico vivo | 8 planos, **1 modelo** (elevador) + montagem genérica, **sem caminho para o dev agent** | **C+** | Hoje toda máquina que não é o elevador vira uma pilha genérica de peças. Prioridade 1 de visual: abrir `PROP_API` para modelos de máquina |
| ch03 Fork Ledger | Mesa-razão vista de cima, "One Decision" | 5 planos, 14 props | **B+** | Tema próximo de finanças: o guardrail anti-persona está correto. Tem o menor vocabulário de planos, o que traz risco de repetição visual |
| ch04 Readiness Meter | Bancada holográfica, "Hype Check" | 6 planos, 15 props | **B+** | Fatos datados envelhecem: rever títulos antigos a cada trimestre |
| ch05 Pivotal Minute | Crônica gravada em cobre | 7 planos, 18 props | **A** | Sobreposição de temas com ch01, ch02 e ch04 (corrigido no item 3) |
| ch06 Flavor Molecule | Macro riso de cozinha | 6 planos, 9 comidas (uma por filme) | **B** | O formato "um ingrediente por filme" limita pratos compostos. O guardrail de saúde está correto |
| ch07 Pin & Reveal | Atlas dobrado com geodados reais (d3-geo) | 9 planos, dados Natural Earth | **A** | É o fosso mais forte da rede (dado real calculado). Nada urgente |
| ch08 Word Wayfarer | Tipografia viva (letterpress) | 5 planos, 3 desenhos | **B−** | Mais exposto ao trecho "scrolling text with minimal narrative": precisa de mais cenas desenhadas, não só tipo |
| ch09 After Three Twelve | Lantern Noir + narrador fixo Ezra Vale | 7 planos, 10 props | **A−** | Personagem fixo é ótimo para retenção, mas o risco de política é "same situation, same outcome". O pesquisador **proíbe série** (F1 "Season of Fear" nunca é usado), o que contradiz o D-06 |
| ch10 Buggy Brain Lab | Blob lab pastel, "Did It Replicate?" | 7 planos, **1 prop** (marshmallow) | **B−** | Tema de saúde mental: o guardrail está bom. O visual é pobre para experimentos que não envolvem comida |

**A diferenciação é real.** São 10 linguagens visuais, 10 vozes, 10 paletas e fontes únicas (o validador exige isso) e 10 sistemas de som.
O que é **igual em todos**: o mesmo esqueleto narrativo (gancho → 5–8 cenas → revelação), o mesmo horário (11:00 e 20:00),
o mesmo volume (2/dia) e o mesmo provedor de voz. Para o algoritmo isso não importa. Para a revisão de originalidade, o
esqueleto idêntico é o ponto mais fraco, e é por isso que as séries (item 3.1) importam.

## 3. O que ainda precisa melhorar (não implementado, com o porquê)

1. **Séries não são produzidas.** O agendador suporta episódios (`series_day`, ordem e playlist), mas nenhum agente gera `series`. Cada canal tem um formato de série (D-06) e um KPI de carryover que nunca será medido. É a feature com mais efeito em retenção e em "originalidade" percebida. Não implementei porque exige planejar uma temporada inteira (estado entre dias e o episódio N depende do N−1), e meia implementação é pior que nenhuma.
2. **ch02 sem dev agent** (ver tabela). Exige mexer no kit e validar com render (proibido nesta revisão).
3. **O caminho OpenAI nunca rodou ao vivo**: não existe `openai-run.json`. Os rascunhos de 16/12 foram feitos pelos subagentes Claude. O orçamento de $0.60 para 10 canais está no limite da estimativa (abaixo).
4. **Nenhuma revisão humana** (P-26), com 20 Shorts/dia em canais novos. O YPP é revisado por humanos olhando o canal inteiro. Recomendo amostragem: o dono assiste 1 Short por canal por semana.
5. **`cadence` dos 10 `channel.yaml`** ainda diz "1 Short/day", mas o `network.yaml` diz 2/dia (P-27). Só os docs gerados leem o campo. Cosmético, não alterado.
6. **Agents workflow**: se `OPENAI_API_KEY` faltar, o cron falha antes de checar a trava e gera e-mail de falha diário durante a pausa. É menor.

## 4. Recomendações (impacto × esforço)

| # | Recomendação | Impacto | Esforço |
|---|---|---|---|
| 1 | **Relançar em 1 Short/dia por canal** (tier Test) por 30 dias e subir a 2/dia só para os canais que passarem o gate. Corta custo e risco de "produção em massa" pela metade, sem perder o aprendizado | Alto | Mínimo (1 linha no `network.yaml`, decisão do dono) |
| 2 | **Escalonar horários** por canal (hoje os 10 sobem às 11:00 e 20:00 BRT). Distribuir entre 9h e 21h ET e testar janelas por nicho | Médio | Mínimo |
| 3 | **Séries automáticas**: o pesquisador planeja uma temporada de 3–5 episódios e o agendador já cuida do resto. Começar por ch09 (Ezra Vale) e ch03 (Case File) | Alto | Médio |
| 4 | **Dev agent para ch02, ch10 e ch08** (os kits mais pobres) | Alto (qualidade) | Médio |
| 5 | **Amostragem humana semanal** + checklist de 2 minutos (gancho, verdade do título, visual, repetição) | Alto (YPP) | Baixo |
| 6 | **Concentrar esforço nos 3 canais que o dado apontar** em 30 dias: o YPP de 2027 exige 20M views/90d **por canal**, e isso é irreal para 10 ao mesmo tempo | Alto | Baixo |
| 7 | **Receita antes do YPP**: no tier de 500 inscritos + 3M views/90d entram Shopping, Creator Partnerships e fan funding; mais afiliados declarados (ch03, ch06, ch04) | Médio | Baixo |
| 8 | **Shardar o workflow `daily`** por canal antes de passar de ~20 canais | Médio | Médio |
| 9 | Recalibrar o limiar de similaridade (`hypothesis: true`) após 60 roteiros, como o próprio config pede | Médio | Baixo |

## 5. Custos e escala

**Custo por Short (cash)**:

| Etapa | Custo | Base |
|---|---|---|
| Narração (Eleven v4 via OpenRouter) | **$0.056** | medido: média de 703 caracteres × $0.00008 em 19 takes |
| Pesquisa + roteiro (OpenAI gpt-5-mini) | ~$0.02–0.03 | estimativa: ~$0.05–0.06 por canal por dia; nunca medido ao vivo |
| Render (GitHub Actions, repo privado) | ~$0.03–0.04 | 3–7 min por Short, $0.008/min acima dos 2.000 min grátis |
| Revisão e dev (Claude Opus) | $0 cash | consome limite do plano: é o **gargalo real**, e o 1º run all-Opus estourou o limite de 5 h |
| **Total** | **≈ $0.10–0.13** | ≈ $60–80/mês a 20 Shorts/dia; ≈ $30–40 a 10/dia |

A narração é **~50% do cash** e o cache já evita pagar duas vezes (os takes de 16/12 foram preservados, então o relançamento sai sem pagar narração).
Onde economizar sem perder qualidade: (a) a recomendação 1 (metade do volume); (b) um runner próprio ou repo público zera o custo de render;
(c) Google Neural2 custaria ~$0.011 por Short, mas a voz pesa em retenção, então eu **não** trocaria.

**Escala para 20–30 canais**: o custo variável é linear por Short e não cresce com o número de canais, e não há nada a reconstruir
(o teste de completude mostra as ~12 peças por canal; a única obra real é o kit visual). O que quebra primeiro:
o job `daily` sequencial (330 min, cerca de 25 canais), `max_uploads_per_day: 40` (20 canais) e o limite do plano Claude para revisar 40–60 rascunhos por dia.
Detalhes em `docs/architecture/add-a-channel.md`.

## 6. Veredito

- **Engenharia: pronta.** Gates por código (fatos re-baixados e citados, números checados, QA de política, preflight do filme), 195 testes, trava respeitada e políticas oficiais reconferidas hoje sem mudança.
- **Produção: pronta para relançamento controlado, não para o piloto automático de 20 por dia.** Os kits novos (P-31…P-35) ainda não rodaram em produção, o caminho OpenAI nunca rodou ao vivo e ch02, ch08 e ch10 têm vocabulário visual curto.
- **Monetização: distante, como esperado para canais novos.** Pelas regras de 2027, cada canal precisa de 1k inscritos + 20M views de Shorts em 90 dias (~222 mil views por dia). O caminho realista é: tier de 500 inscritos (parcerias, afiliados) → concentrar nos 2–3 canais vencedores → YPP.

Sugestão de ordem para o relançamento: aprovar a recomendação 1 → rodar o `agents` em `plan` e depois `live` com 1 canal → conferir o `openai-run.json` → liberar 1 por dia por canal.
