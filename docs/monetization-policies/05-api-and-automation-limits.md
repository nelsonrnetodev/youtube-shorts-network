# 05 — APIs oficiais e limites de automação

> **Data da verificação:** 2026-12-15 · **Fontes:** Google Developers — YouTube Data API v3 (`videos.insert`, *quota cost*, *revision history*) e YouTube Analytics API (metrics, dimensions).

## 1. YouTube Data API v3 — publicação ✅
| Item | Situação atual |
|---|---|
| Quota de upload | Bucket **dedicado** para `videos.insert`: **1 unidade por chamada; padrão de 100 uploads/dia e 100/min por projeto** (granular quota, jun/2026). Antes de dez/2025, um upload custava ~1.600 unidades do total de 10.000 |
| Outras chamadas | 10.000 unidades/dia combinadas; `search.list` tem bucket próprio (100/dia) |
| Projetos não verificados | **Desde 02/11/2026 os uploads não ficam mais restritos a privado** (reverte a regra de 2020) |
| Privacidade padrão | `status.privacyStatus` em branco → **public**. Nós sempre enviaremos o valor explícito |
| Agendamento | `status.publishAt` (o vídeo precisa estar `private` até a data) |
| Thumbnail de Shorts | `thumbnails.set` aceita **thumbnail personalizada de Shorts** (03/11/2026); até 50 MB |
| Conteúdo sintético | `status.containsSyntheticMedia` (obrigatório na nossa pipeline) |
| Product placement pago | `paidProductPlacementDetails.hasPaidProductPlacement` **não tem mais padrão `false`**: precisa ser enviado explicitamente (16/11/2026) |
| Marca parceira | Parte `brandPartner` disponível (jul/2026) para Creator Partnerships |
| Estatísticas em lote | `videos.batchGetStats`, 1 unidade, bucket próprio de 10.000/dia (jun/2026) |
| Made for kids | `status.selfDeclaredMadeForKids` (sempre `false` nesta rede) |

📐 **Capacidade:** 10 canais × até 3 Shorts/dia dá no máximo 30 uploads/dia (rede só de Shorts, D-06), dentro do padrão de 100/dia de **um** projeto.

## 2. YouTube Analytics API — métricas para o dashboard ✅
Disponíveis: `views`, **`engagedViews`**, `estimatedMinutesWatched`, `averageViewDuration`, `averageViewPercentage`, `subscribersGained/Lost`, `likes`, `comments`, `shares`, `estimatedRevenue` (exige o escopo monetário), e retenção por ponto (`audienceWatchRatio` e `relativeRetentionPerformance` com a dimensão `elapsedVideoTimeRatio`).
Dimensões úteis: **`creatorContentType` = SHORTS**, `insightTrafficSourceType` (**SHORTS** = swipe no feed, **SHORTS_CONTENT_LINKS** = clique no related video do Short, SUBSCRIBER, YT_SEARCH…), `insightPlaybackLocationType` = SHORTS_FEED.

⚠️ **"Viewed vs. Swiped away"** aparece no YouTube Studio, mas **não encontramos essa métrica na referência da Analytics API** (página atualizada em 16/11/2026). A arquitetura vai prever **importação por exportação CSV do Studio** ou registro manual semanal. Isso será validado na Fase 4.

⚠️ O **view count público** inclui co-views (desde 16/11/2026) e conta no primeiro frame (desde ago/2026). **Usar `engagedViews` em todas as comparações.**

## 3. Ferramentas externas (avaliação preliminar, a detalhar na Fase 4) 🔮
| Categoria | Opções a avaliar | Automatizável? |
|---|---|---|
| LLM (pesquisa, rascunho de roteiro, metadados) | Claude API | Sim, como rascunho. Aprovação humana obrigatória |
| TTS / voz | ElevenLabs, Google Cloud Text-to-Speech (`texttospeech.googleapis.com` já está liberado na rede desta sessão) | Sim. Voz e consentimento definidos por canal |
| Imagem | Modelos de imagem com **style reference** por canal | Sim. Curadoria humana |
| Vídeo generativo | Modelos text/image-to-video | Parcial. Custo e consistência a testar |
| 3D | Blender (scriptável em Python) | Sim, com biblioteca de assets reutilizáveis |
| Edição programática | **Remotion** (React) ou FFmpeg + MoviePy | Sim. Templates de marca, legendas animadas |
| Legendas | Transcrição (Whisper ou similar) + queima animada no Remotion | Sim |
| Publicação | YouTube Data API (OAuth por canal) | Sim, **depois** do gate de QA e da aprovação humana |
| Métricas | YouTube Analytics API + CSV do Studio | Sim |

## 4. O que **nunca** será automatizado (decisão de política)
1. **Aprovação final de publicação**: um humano revisa o roteiro final e o render.
2. Resposta a comentários com contas falsas, bots de engajamento ou views compradas.
3. Reupload de conteúdo de terceiros ou scraping de vídeos.
4. Criação de canais para contornar suspensões.
5. Publicação em massa de variações do mesmo vídeo.

## 5. Processos e nível de automação (resumo)
| Processo | Automação | Humano |
|---|---|---|
| Coleta de tendências e pesquisa de temas | Alta | Escolhe a pauta |
| Rascunho de roteiro e hooks | Alta | **Edita e aprova** (tese, fatos, voz) |
| Checagem de fatos | Média (busca de fontes) | **Valida** |
| Geração de visuais | Alta | Curadoria |
| Narração | Alta (TTS/clone) ou humana | Direção ou gravação |
| Edição, legenda e render | Alta (templates) | Revisão de qualidade |
| Metadados (título, descrição, tags) | Alta | Aprovação |
| QA de políticas | Alta (checklist automatizado) | **Assina** |
| Agendamento e upload | Alta | — |
| Coleta de métricas e relatórios | Alta | Interpreta e decide |
