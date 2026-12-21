# Estratégia da Rede — Fase 2

> **Status:** proposta para revisão · **Data:** 2026-12-15
>
> ⚠️ **Partes superadas** (regras em vigor: [`../rules.md`](../rules.md)): todos os canais estão no ar desde 16/12/2026 (P-27; sem ondas nem buffer de 14); narração por IA em todos os canais (P-22; sem narração humana); **1 Short por dia por canal às 20:00 de Brasília, exatamente 10 por dia** (P-38, P-39; sem horários ET da §5; na §3, subir de tier dá mais episódios de série por semana, nunca mais Shorts, P-40); estética de filme por canal (P-31). Seguem válidos: a regra Shorts-only (D-06), os gates de tier, o caminho de monetização (§4) e o calendário sazonal.
> **Aprovado pelo dono:** os 10 canais (com terror) (D-02) e a rede **100% Shorts, com histórias curtas** (D-06, que substitui o D-01: não há long-form).
> **Aplicado como padrão até decisão em contrário:** narração humana em business, history, horror e psychology (D-03) e lançamento em duas ondas (D-04). **Pendente:** API key para verificar concorrentes (D-05, caminho em P-13) e criação do repositório no GitHub.
> Configuração executável: [`network/network.yaml`](../../network/network.yaml) · Canais: [`channels/<id>/config/channel.yaml`](../../channels/)
> **Legenda:** ✅ oficial · 📊 terceiros · 🔮 hipótese ou estimativa

---

## 1. O portfólio em uma página

| Canal | Promessa | Papel | Onda | Estética | Voz |
|---|---|---|---|---|---|
| ch01 space | O universo em tamanhos que você sente | Receita + alcance | 2 | Cinematic / Dark sci-fi | Premium sintética ou humana |
| ch02 engineering | Dentro das coisas do dia a dia | Receita | 2 | 3D técnico / Blueprint | Premium sintética |
| ch03 business | A decisão que fez ou quebrou uma empresa | Receita | 1 | Luxury / Premium editorial | **Humana** |
| ch04 futuretech | Como a tecnologia do futuro funciona, com selo de prontidão | Receita | 2 | Futuristic / HUD holográfico | Premium sintética |
| ch05 history | Um detalhe pequeno, uma consequência gigante | Receita + alcance | 1 | Documentary / Vintage | **Humana** |
| ch06 food | A ciência dentro da comida | Híbrido | 2 | Colorful Pop / 3D clay | Premium sintética |
| ch07 maps | O mundo em um mapa e um número | Híbrido | 1 | Minimalist / Cartografia moderna | Premium sintética |
| ch08 words | Cada palavra é uma máquina do tempo | Alcance | 1 | Minimal tipográfico | Premium com personalidade |
| ch09 horror | Terror original serializado | Alcance + retenção em série | 1 | Horror analógico | **Humana** |
| ch10 psychology | Um experimento real, explicado | Alcance | 2 | Cartoon pastel | **Humana** |

**Equilíbrio:** 4 canais de receita, 3 de alcance e 3 mistos. Cada canal tem estética e cor de fundo únicas, e o validador (`python -m core.channels.channel_config`) **bloqueia** duplicações.

**Regra da rede (D-06): todo vídeo é um Short e todo Short é uma história.** Cada canal declara um `story_engine` (protagonista, arco de 4–5 batidas, serialização, regra de verdade/ficção) e tem pelo menos um formato `series`, publicado como Shorts Series. O validador recusa formato long-form, duração acima de 180 s, CTA long-form e cadência com long-form.

| Canal | Protagonista da história | Série principal |
|---|---|---|
| ch01 space | Missão, sonda ou cientista real, ou "você" | Mission Log |
| ch02 engineering | Inventor ou usuário com um problema | Invention Story |
| ch03 business | Fundador ou empresa diante de uma decisão | The Case File |
| ch04 futuretech | Laboratório perseguindo um objetivo "impossível" | Readiness Report |
| ch05 history | Uma pessoa real em um momento real | Turning Points of [Era] |
| ch06 food | A comida, ou o cozinheiro prestes a errar | The Science of [Dish] |
| ch07 maps | Um lugar, uma fronteira e quem a desenhou | The World in Maps |
| ch08 words | Uma palavra viajando pelos séculos | The Story of [Theme] Words |
| ch09 horror | Pessoa comum que nota um detalhe errado | Season of Fear |
| ch10 psychology | Participante de um estudo clássico, ou "você" | The Psychology of [Situation] |

Nos canais de não ficção, a história é **real e com fonte**. Cena dramatizada é rotulada como reconstrução. No terror, a ficção é 100% original e rotulada como ficção.

---

## 2. Cronograma proposto

| Período | Fase | Entregas |
|---|---|---|
| 16–31/12/2026 | **3 — Branding** | 10 nomes e handles (checar disponibilidade), logos, avatares, banners e guias visuais |
| 01–20/01/2027 | **4 — Infraestrutura** | Banco, orquestrador, gate de QA, pipeline de render, OAuth dos canais, dashboard |
| 10–31/01/2027 | **5 — Produção piloto (onda 1)** | **14 Shorts aprovados por canal, incluindo 1 temporada completa de série** (buffer) |
| **01/02/2027** | **Lançamento da onda 1** | business, history, maps, words, horror (pipeline 2D/motion) |
| 01–28/02/2027 | Produção piloto (onda 2) | Buffer da onda 2 + biblioteca 3D |
| **01/03/2027** | **Lançamento da onda 2** | space, engineering, futuretech, food, psychology (pipeline 3D e personagens) |
| 01/04/2027 | Revisão de 60 dias (onda 1) | Primeira promoção ou reformulação de tier |
| 01/05/2027 | Revisão de 90 dias (onda 1) | Decisão de capital: até 2 trocas por reservas |

🔮 **Por que as ondas são divididas por pipeline e não por "melhores primeiro":** a onda 1 usa ilustração 2D e motion graphics, que é mais rápida de estabilizar. A onda 2 depende de 3D e animação de personagens, que precisam de uma biblioteca de assets. Assim, a equipe aprende a operação (QA, upload, métricas) com 5 canais antes de dobrar o volume.

⚠️ 01/02/2027 é a data em que **entram em vigor as regras novas do YPP**. Os canais já nascem sob elas, e o plano inteiro foi feito para isso.

---

## 3. Cadência e tiers

| Tier | Shorts/dia | Episódios de série/semana | Quem começa aqui |
|---|---|---|---|
| **Test** | 1 | 1 | **Todos os canais**, nos primeiros 30 dias |
| **Grow** | 2 | 2 | Quem passar no gate de 30 dias |
| **Scale** | 3 | 3 | Top 3 da rede em inscritos/1k views, com boa retenção entre episódios |

Os episódios de série fazem parte dos Shorts do dia, não são vídeos extras. **3 Shorts/dia é teto de qualidade, não meta:** acima disso cresce o risco de conteúdo repetitivo ou de baixo valor (✅ doc 02).

📐 **Volume no lançamento:** 5 Shorts/dia na onda 1 e 10 Shorts/dia com as duas ondas; no máximo 30/dia se todos chegarem ao Scale. Tudo fica muito abaixo do limite padrão de 100 uploads/dia da API (✅ doc 05).

**Gates** (relativos à mediana da rede, porque não existe benchmark público confiável por nicho):
- **Test → Grow:** inscritos por 1k engaged views ≥ mediana **e** % viewed vs. swiped ≥ mediana **e** zero incidentes de política em 30 dias.
- **Grow → Scale:** top 3 da rede em inscritos/1k views, **retenção entre episódios** (views do episódio N+1 ÷ views do episódio N) ≥ mediana e ≥ 1,5M engaged views em 90 dias (metade da barra de 3M do YPP expandido).
- **Reformular:** quartil inferior em duas revisões seguidas.
- **Substituir:** só na revisão de 90 dias, no máximo 2 canais, usando as reservas (mysteries, body3d, planet, aviation, retrotech).

---

## 4. O caminho até o dinheiro (por canal, só Shorts)

| Marco | Regra oficial ✅ | Ritmo necessário 📐 | O que destrava |
|---|---|---|---|
| **M1 — YPP expandido** | 500 inscritos + **3M** de views qualificadas de Shorts em 90 dias | **~33 mil views/dia** | Shopping (afiliados), Creator Partnerships (marcas), memberships, Super Thanks |
| **M2 — YPP completo** (regra para canais novos a partir de 01/02/2027) | 1.000 inscritos + **20M** de views qualificadas de Shorts em 90 dias | **~222 mil views/dia** | Participação na receita de anúncios de Shorts |
| **M3 — Creator Pool de Shorts** | **10M** de views qualificadas de Shorts nos últimos 90 dias, checado mês a mês | **~111 mil views/dia** | A fatia do canal no pool do mês |
| Atividade | Pelo menos 5 Shorts a cada 90 dias | — | Manter a monetização ativa |

📐 O ritmo é só a divisão do limite por 90 dias. Não é previsão. Views qualificadas não são o contador público: o painel usa `engagedViews` da Analytics API como aproximação.

**O que isso significa em dinheiro (rótulo honesto):** 📊 o RPM de Shorts relatado por terceiros (AIR) fica entre US$ 0,07 e US$ 0,20 por mil views na maioria dos nichos. 🔮 Um canal que mantenha exatamente o mínimo do pool (~3,3M views/mês) renderia **cerca de US$ 230–670/mês** só em anúncios. Por isso, viralizar não é o mesmo que lucrar (regra 12): em Shorts, a receita mais forte vem do **M1**, com marcas, afiliados e memberships, e o painel acompanha receita por hora de produção, não views.

---

## 5. Calendário mestre semanal (hipótese até haver 28 dias de dados)

Horários em **ET (Nova York)**, escalonados para distribuir a carga de QA. Depois de 28 dias, cada canal adota o horário de "When your viewers are on YouTube" do Studio.

| Canal | Short diário | Dia fixo do episódio novo da série |
|---|---|---|
| ch03 business | 07:30 | Ter |
| ch08 words | 09:30 | Seg |
| ch05 history | 11:00 | Sáb |
| ch04 futuretech | 12:00 | Ter |
| ch07 maps | 13:00 | Qui |
| ch02 engineering | 16:00 | Qua |
| ch06 food | 17:30 | Dom |
| ch10 psychology | 19:00 | Qui |
| ch01 space | 20:00 | Dom |
| ch09 horror | **21:00** (público noturno) | Sex |

O dia fixo transforma a série em compromisso ("o próximo episódio sai sexta"). No tier Grow, o segundo Short do dia sai 6 horas depois do primeiro.

**Datas sazonais 2027** (definidas em `network/network.yaml`): eclipse total de 02/08 (space), Perseidas e Geminídeas (space), Halloween com estreia da temporada 2 (horror), Krampus em 05/12 (horror), Thanksgiving em 25/11 (food), aniversários de Petrov (26/09), Arkhipov (27/10) e Muro de Berlim (09/11) (history), volta às aulas (psychology), CES (futuretech).

---

## 6. Framework de testes (o que realmente funciona)

| Variável | Como testamos | Decisão |
|---|---|---|
| **Hook** | Rodízio dos 5 modelos (H1–H5) por canal; ID do hook gravado em cada vídeo | Depois de 8 Shorts por modelo (40 no total), sai o pior; entra uma variante nova |
| **Duração** | 2–3 faixas por formato (ex.: 30 s vs. 45 s) | Faixa com mais *viewed vs. swiped* + % assistido |
| **Formato** | Cada formato F1–F5 recebe pelo menos 15% dos Shorts nos primeiros 30 dias | Concentrar nos 2 melhores e manter 1 em teste |
| **Série** | Temporadas de 3–8 episódios; medir a retenção de um episódio para o próximo | Encurtar temporadas cuja retenção cai abaixo da mediana |
| **Funil** | Related video link em 100% dos Shorts, apontando para o episódio seguinte ou anterior | Medir views via `SHORTS_CONTENT_LINKS` |
| **Horário** | Fixo nos primeiros 28 dias (controle) | Migrar para o pico do público |

**Métrica-mãe:** **views qualificadas de Shorts (90 dias) por hora de produção**, medidas contra o ritmo de M1, M2 e M3, ao lado da receita real (marcas, afiliados, pool). Views servem de diagnóstico, não de objetivo.

⚠️ **Música em Shorts acima de 1 minuto:** Shorts com mais de 1 minuto e conteúdo reivindicado pelo Content ID são bloqueados (✅ doc 04). Episódios acima de 1 minuto usam só música própria ou licenciada sem reivindicação.

---

## 7. Crescimento

**0–30 dias (aprender):** Shorts diários em todos os formatos e hooks. Uma Shorts Series ativa por canal desde o dia 1 (temporada 1 do terror, Mission Log, Case File etc.), com o episódio novo sempre no mesmo dia da semana.
**30–90 dias (concentrar):** promoção de tier pelos gates; mais episódios de série nos canais Grow; abas Posts ativas (quizzes em maps e words, pistas in-world em horror).
**90–180 dias (monetizar):** canais em M1 (3M views em 90 dias) ativam Shopping e Creator Partnerships; o terror ativa memberships (acesso antecipado às temporadas); substituição de até 2 canais fracos por reservas.

**Promoção cruzada (dentro das políticas):**
- Seção "Featured channels" com 2–3 canais da rede de público afim (history ↔ maps ↔ words; space ↔ futuretech ↔ engineering; horror ↔ history).
- Menções editoriais genuínas: um vídeo de history pode citar um episódio de maps. **Proibido:** sub4sub, comentários cruzados automatizados, compra de views (✅ política *Creator integrity*).

---

## 8. Estrutura de equipe sugerida (mínima) 🔮
| Papel | Quantidade inicial | Responsabilidade |
|---|---|---|
| Diretor editorial (dono) | 1 | Prioridades, aprovações finais, revisões de 30/60/90 dias |
| Showrunner | 3–4 (cada um com 2–3 canais) | Pauta, roteiro final, voz do canal |
| Roteiristas (com IA como assistente) | 3–5 | Pesquisa, rascunho, checagem de fatos |
| Editores e motion | 3–4 | Templates, render, legendas |
| Artista 3D | 1–2 | Biblioteca 3D (space, engineering, food) |
| Narradores contratados | 4 | business, history, horror, psychology |
| QA de políticas | 1 | Assina o gate antes de cada upload |

⚠️ **Remotion:** é gratuito para organizações de até 3 pessoas. Com a equipe acima, será preciso uma **licença Company** se o Remotion for o motor de edição (a decidir na Fase 4).

---

## 9. Decisões ainda abertas
| ID | Decisão | Padrão aplicado |
|---|---|---|
| D-03 | Narração humana em 4 canais | Aplicado; confirmar orçamento |
| D-04 | Duas ondas (01/02 e 01/03/2027) | Aplicado; confirmar datas |
| D-05 | YouTube Data API key | Pendente: criar uma chave somente leitura no mesmo projeto Google Cloud do `canalyoutube` (P-13) |
| — | Criar o repositório `youtube-shorts-network` no GitHub | Pendente: o trabalho está só neste ambiente |
