# Estratégia da Rede — Fase 2

> **Status:** proposta para revisão · **Data:** 2026-12-15
> **Aprovado pelo dono:** os 10 canais (com terror) e o modelo *Shorts-first, long-form-anchored* (D-01, D-02).
> **Aplicado como padrão até decisão em contrário:** narração humana em business, history, horror e psychology (D-03) e lançamento em duas ondas (D-04). **Pendente:** API key para verificar concorrentes (D-05) e criação do repositório no GitHub.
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
| ch09 horror | Terror original serializado | Alcance + horas | 1 | Horror analógico | **Humana** |
| ch10 psychology | Um experimento real, explicado | Alcance | 2 | Cartoon pastel | **Humana** |

**Equilíbrio:** 4 canais de receita, 3 de alcance e 3 mistos. Cada canal tem estética e cor de fundo únicas, e o validador (`python -m core.channels.channel_config`) **bloqueia** duplicações.

---

## 2. Cronograma proposto

| Período | Fase | Entregas |
|---|---|---|
| 16–31/12/2026 | **3 — Branding** | 10 nomes e handles (checar disponibilidade), logos, avatares, banners e guias visuais |
| 01–20/01/2027 | **4 — Infraestrutura** | Banco, orquestrador, gate de QA, pipeline de render, OAuth dos canais, dashboard |
| 10–31/01/2027 | **5 — Produção piloto (onda 1)** | **14 Shorts + 2 long-form aprovados por canal** (buffer) |
| **01/02/2027** | **Lançamento da onda 1** | business, history, maps, words, horror (pipeline 2D/motion) |
| 01–28/02/2027 | Produção piloto (onda 2) | Buffer da onda 2 + biblioteca 3D |
| **01/03/2027** | **Lançamento da onda 2** | space, engineering, futuretech, food, psychology (pipeline 3D e personagens) |
| 01/04/2027 | Revisão de 60 dias (onda 1) | Primeira promoção ou reformulação de tier |
| 01/05/2027 | Revisão de 90 dias (onda 1) | Decisão de capital: até 2 trocas por reservas |

🔮 **Por que as ondas são divididas por pipeline e não por "melhores primeiro":** a onda 1 usa ilustração 2D e motion graphics, que é mais rápida de estabilizar. A onda 2 depende de 3D e animação de personagens, que precisam de uma biblioteca de assets. Assim, a equipe aprende a operação (QA, upload, métricas) com 5 canais antes de dobrar o volume.

⚠️ 01/02/2027 é a data em que **entram em vigor as regras novas do YPP**. Os canais já nascem sob elas, e o plano inteiro foi feito para isso.

---

## 3. Cadência e tiers

| Tier | Shorts/dia | Long-form/semana | Quem começa aqui |
|---|---|---|---|
| **Test** | 1 | 0,5 (a cada 2 semanas) | **Todos os canais**, nos primeiros 30 dias |
| **Grow** | 2 | 1 | Quem passar no gate de 30 dias |
| **Scale** | 3 | 2 | Top 3 da rede em inscritos/1k views + long-form saudável |

📐 **Volume no lançamento:** 5 Shorts/dia e ~2,5 long-form/semana na onda 1; **10 Shorts/dia e ~5 long-form/semana** com as duas ondas. Os uploads ficam muito abaixo do limite padrão de 100/dia da API (✅ doc 05).

**Gates** (relativos à mediana da rede, porque não existe benchmark público confiável por nicho):
- **Test → Grow:** inscritos por 1k engaged views ≥ mediana **e** % viewed vs. swiped ≥ mediana **e** zero incidentes de política em 30 dias.
- **Grow → Scale:** top 3 da rede em inscritos/1k views, long-form com ≥ 35% assistido e projeção ≥ 4.000 h/ano.
- **Reformular:** quartil inferior em duas revisões seguidas.
- **Substituir:** só na revisão de 90 dias, no máximo 2 canais, usando as reservas (mysteries, body3d, planet, aviation, retrotech).

---

## 4. O caminho até o dinheiro (por canal)

| Marco | Regra oficial ✅ | O que destrava |
|---|---|---|
| **M1 — YPP expandido** | 500 inscritos + 3.000 h (365 d) **ou** 3M de views de Shorts (90 d) | Shopping (afiliados), Creator Partnerships (marcas), memberships, Super Thanks |
| **M2 — YPP completo** | 1.000 inscritos + **8.000 h** (365 d) **ou** 20M de views de Shorts (90 d) | Anúncios long-form e Premium |
| **M3 — Creator Pool de Shorts** | 10M de views de Shorts em 90 d, mantidas mês a mês | Receita de anúncios de Shorts |

📐 **Ritmo necessário para M2 pelo caminho long-form:** 8.000 h ÷ 365 = **~22 h de exibição por dia**.
| Tipo de long-form | Duração média assistida 🔮 | Views long-form/dia necessárias |
|---|---|---|
| Explicador de 10 min (35–40% assistido) | ~4 min | **~330/dia** |
| Compilação de terror de 60 min | ~15 min | **~88/dia** |
| Grand Tour de espaço, 12 min | ~5 min | **~264/dia** |

→ É por isso que **horror e history** (long-form mais longo e "assistível de fundo") são os candidatos naturais a atingir M2 primeiro. 🔮 Isso será confirmado na revisão de 90 dias.

---

## 5. Calendário mestre semanal (hipótese até haver 28 dias de dados)

Horários em **ET (Nova York)**, escalonados para distribuir a carga de QA. Depois de 28 dias, cada canal adota o horário de "When your viewers are on YouTube" do Studio.

| Canal | Short diário | Long-form |
|---|---|---|
| ch03 business | 07:30 | Ter 08:00 |
| ch08 words | 09:30 | Seg 09:30 |
| ch05 history | 11:00 | Sáb 11:00 |
| ch04 futuretech | 12:00 | Ter 12:00 |
| ch07 maps | 13:00 | Qui 13:00 |
| ch02 engineering | 16:00 | Qua 16:00 |
| ch06 food | 17:30 | Dom 11:00 |
| ch10 psychology | 19:00 | Qui 19:00 |
| ch01 space | 20:00 | Dom 19:00 |
| ch09 horror | **21:00** (público noturno) | Sex 21:00 |

O segundo Short do dia (tier Grow) sai 6 horas depois do primeiro. Os long-form ficam distribuídos ao longo da semana para não concentrar renders.

**Datas sazonais 2027** (definidas em `network/network.yaml`): eclipse total de 02/08 (space), Perseidas e Geminídeas (space), Halloween com estreia da temporada 2 (horror), Krampus em 05/12 (horror), Thanksgiving em 25/11 (food), aniversários de Petrov (26/09), Arkhipov (27/10) e Muro de Berlim (09/11) (history), volta às aulas (psychology), CES (futuretech).

---

## 6. Framework de testes (o que realmente funciona)

| Variável | Como testamos | Decisão |
|---|---|---|
| **Hook** | Rodízio dos 5 modelos (H1–H5) por canal; ID do hook gravado em cada vídeo | Depois de 8 Shorts por modelo (40 no total), sai o pior; entra uma variante nova |
| **Duração** | 2–3 faixas por formato (ex.: 30 s vs. 45 s) | Faixa com mais *viewed vs. swiped* + % assistido |
| **Formato** | Cada formato F1–F4 recebe pelo menos 20% dos Shorts nos primeiros 30 dias | Concentrar nos 2 melhores e manter 1 em teste |
| **Funil** | Related video link em 100% dos Shorts | Medir views via `SHORTS_CONTENT_LINKS` |
| **Horário** | Fixo nos primeiros 28 dias (controle) | Migrar para o pico do público |

**Métrica-mãe:** **receita projetada por hora de produção**. Views servem de diagnóstico, não de objetivo.

---

## 7. Crescimento

**0–30 dias (aprender):** Shorts diários em todos os formatos e hooks. Shorts Series ativa em horror (temporada 1) e nas séries numeradas (Scale Shock #N, Turning Point #N). Primeiro long-form na semana 3.
**30–90 dias (concentrar):** promoção de tier pelos gates; long-form semanal nos canais Grow; abas Posts ativas (quizzes em maps e words, pistas in-world em horror).
**90–180 dias (monetizar):** canais em M1 ativam Shopping e Creator Partnerships; o terror ativa memberships (acesso antecipado às temporadas); substituição de até 2 canais fracos por reservas.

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
| D-05 | YouTube Data API key | Pendente: sem ela, os números dos concorrentes seguem não verificados |
| — | Criar o repositório `youtube-shorts-network` no GitHub | Pendente: o trabalho está só neste ambiente |
