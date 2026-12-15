# 02 — Formatos, duração, ganchos e retenção

> **Legenda:** ✅ oficial · 📊 terceiros com metodologia · 📰 blog/imprensa · 🔮 hipótese ou prática consolidada (não medida por nós)
> Nenhum estudo público confiável mede **"Viewed vs. Swiped away"** por nicho. Essa métrica só existe no Studio de cada canal, então **os nossos próprios dados vão substituir esta seção depois de 60 dias**.

## 1. Duração
| Fonte | Achado | Tipo |
|---|---|---|
| YouTube | Shorts de até **3 min** são permitidos e monetizam no modelo de Shorts (uploads após 15/10/2024) | ✅ |
| YouTube | Short **> 1 min com conteúdo reivindicado = bloqueado** | ✅ |
| OverseerOS (16.537 vídeos) | **16–30 s** teve a maior mediana de views; *os autores não tinham dados de retenção* | 📊 |
| Vários blogs (OpusClip, Inflow) | 15–30 s retêm mais (%); 50–60 s somam mais views brutas; números conflitantes | 📰 |
| Aggregators (gofaceless/Retensis) | Metas de % assistido: ~60% (<15 s), ~50% (15–30 s), ~40% (30–60 s) | 📰 |
| Spaceflightpedia (vidIQ) | Duração mediana de Short ~31 s num canal de espaço | 📊 (amostra de 1 canal) |

🔮 **Ponto de partida por tipo de formato** (será testado com experimentos A/B de duração):
| Tipo de Short | Duração inicial | Por quê |
|---|---|---|
| Fato-revelação ("did you know") | 20–35 s | Uma ideia, uma recompensa; loop favorece replay |
| Explicação visual (3D, mapa) | 35–60 s | Precisa de tempo para construir o "aha" |
| Micro-história ou mistério narrado | 45–90 s | O arco narrativo precisa de tensão |
| Episódio de série | 60–120 s | Recorrência e cliffhanger; Shorts Series |
| Long-form âncora | 6–15 min | Horas qualificadas e RPM |

## 2. Anatomia de um Short retentivo 🔮 (prática consolidada, a validar com os nossos dados)
```
0.0–0.5 s  FRAME 1 = imagem-recompensa ou contradição visual (sem logo, sem intro)
0.5–2.0 s  HOOK verbal (≤ 12 palavras) + texto na tela que NÃO repete a fala literalmente
2–5 s      ESTACA: por que isso importa ou o que está em jogo ("and it nearly...")
5–70%      DESENVOLVIMENTO: 1 ideia por beat; corte visual a cada 1,5–3 s; open loop mantido
~50–60%    RE-HOOK: "But that's not the strangest part..."
70–95%     PAYOFF: revelação prometida no hook (nunca antes)
95–100%    LOOP: última frase conecta com a primeira, ou CTA de série (sem pedir like)
```

## 3. Modelos estruturais de gancho (padrões, não textos copiados)
| # | Padrão | Estrutura | Melhor para |
|---|---|---|---|
| H1 | **Contradição** | "[Crença comum] is wrong. Here's what actually happens." | ciência, psicologia, comida |
| H2 | **Escala impossível** | "If [coisa familiar] were [mudança de escala], [consequência]." | espaço, planeta, mapas |
| H3 | **In medias res** | Começa no momento de maior tensão e volta depois | história, mistério |
| H4 | **POV / segunda pessoa** | "You're [situação]. You have [tempo] to..." | ciência, engenharia |
| H5 | **Objeto misterioso** | Close de algo não identificável + "This is [X]. It shouldn't exist." | engenharia, história, mistério |
| H6 | **Pergunta com prazo** | "Why does [coisa cotidiana] [comportamento estranho]? 30 seconds." | comida, palavras, engenharia |
| H7 | **Número específico** | "In 1967, one typo cost [entidade] $[valor]." | negócios, história |
| H8 | **Reversão de status** | "[Marca famosa] almost died because of [detalhe]." | negócios |

**Regras de hook da rede:**
1. Prometer só o que o vídeo entrega (evita "unsatisfying" e queda de confiança).
2. Nada de clickbait com fato falso, morte de celebridade ou desastre fictício como real (proibido, doc 02 §1.3).
3. Cada canal mantém **um portfólio de 5 modelos de hook** e os testa de forma rotativa. O hook usado fica registrado no banco (`hook_template_id`) para análise de desempenho.

## 4. O que faz assistir, continuar e compartilhar 🔮 (síntese)
| Motor | Mecanismo psicológico | Tática |
|---|---|---|
| **Assistir** (não deslizar) | Lacuna de curiosidade; contraste visual; movimento no frame 1 | Imagem-recompensa no 1º frame; hook ≤ 2 s |
| **Continuar** | Open loop; progresso visível; ritmo | Barra de progresso narrativa ("3 reasons… #2"), re-hook no meio, cortes de 1,5–3 s |
| **Compartilhar** | **Moeda social** (fato para repetir), **identidade** ("this is so me"), **espanto**, **utilidade** | Fatos citáveis; payoff de "wow"; CTA de compartilhamento contextual ("send this to the friend who…") com moderação |
| **Inscrever-se** | Promessa de série; identidade do canal | "Part 1 of 5", Shorts Series, voz e estética reconhecíveis |

## 5. Estilos de edição observados nos nichos de referência (qualitativo)
- **3D cinematográfico com câmera em movimento contínuo** (biologia e engenharia): a câmera "entra" no objeto e corta pouco, porque o próprio movimento segura a atenção.
- **Mapas animados com zoom progressivo** (geografia): hook com uma fronteira ou contorno estranho, seguido de zoom e dados.
- **Ilustração 2D em camadas (parallax) + arquivo histórico** (história): textura de papel e tipografia de época.
- **Kinetic typography** (palavras): a palavra vira personagem. Precisa de narrativa, senão vira "scrolling text".
- **Narrador calmo + atmosfera** (mistério): pausas, silêncio e design de som valem mais que cortes rápidos.

## Fontes
- https://support.google.com/youtube/answer/12504220 (3-min Shorts, bloqueio de claims)
- https://www.overseeros.com/blog/best-youtube-shorts-length
- https://www.opus.pro/blog/ideal-youtube-shorts-length-format-retention
- https://www.gofaceless.ai/en/blog/youtube-shorts-retention-rate-benchmarks
- https://vidiq.com/youtube-stats/channel/@spaceflightpedia/videos/
