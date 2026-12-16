# 01 — Requisitos do YouTube Partner Program (YPP) — validação oficial

> **Data da verificação:** 2026-12-15 · **reverificado 2026-12-16** (páginas oficiais relidas, sem mudança)
> **Fontes:** apenas documentação oficial do YouTube (Help Center, Google Developers). Links na seção "Fontes".
> **Legenda:** ✅ = observado na fonte oficial · 📐 = cálculo nosso a partir de dados · 🔮 = hipótese/estimativa

---

## 1. A descoberta mais importante: as regras mudam em 1º de fevereiro de 2027

Hoje (15/12/2026) valem dois regimes. Canais novos, criados agora, **não vão atingir** os requisitos atuais antes de 1/2/2027 (faltam cerca de 6 semanas), então **todo o planejamento desta rede deve usar as regras de 2027**.

### 1.1 Entrada no YPP (receita de anúncios + Premium)

| | Regra atual (até 31/01/2027) ✅ | **Regra a partir de 01/02/2027** ✅ |
|---|---|---|
| Inscritos | 1.000 | 1.000 |
| Caminho long-form | 4.000 horas de exibição qualificadas (12 meses) | **8.000 horas qualificadas (365 dias)** |
| Caminho Shorts | 10M de views qualificadas de Shorts (90 dias) | **20M de views qualificadas de Shorts (90 dias)** |
| Quem já está no YPP | — | não é afetado |

Fonte: *Changes to the YouTube Partner Program* (answer/12843009): *"Starting Feb. 1, 2027, YPP entry thresholds for new creators are changing to 8,000 qualified watch hours in the last 365 days, or 20M qualified Shorts views in the last 90 days, in addition to still needing 1k subscribers."*

### 1.2 Receita de Shorts passa a ter um "piso mensal" ✅

> *"To earn each month from the Shorts Creator Pool, creators will now need to maintain 10M qualified Shorts views over the last 90 days. If you miss this threshold, you will not be removed from YPP and this will not impact other YPP earnings, including long-form video."* (answer/12843009)

A medição usa a janela de 90 dias que termina no dia 15 do mês anterior ao mês de cálculo (answer/12504220).

**Consequência:** um canal só de Shorts que fique abaixo de **~111 mil views qualificadas por dia** (📐 10M ÷ 90) **não recebe nada** do Creator Pool, mesmo estando no YPP.

### 1.3 Nível "expandido" (inalterado): 500 inscritos ✅

> *"...fan funding, YouTube Creator Partnerships, or YouTube Shopping ... when they reach 500 subscribers and either 3,000 qualified watch hours in the last year or 3M qualified Shorts views in the last 90 days."*

Esse nível libera **Memberships, Super Thanks, YouTube Shopping (afiliados) e Creator Partnerships (marcas)**. Para esta rede, é o **primeiro marco de monetização realista**.

### 1.4 Atividade mínima para continuar no YPP (a partir de 01/02/2027) ✅
O canal é considerado ativo com **qualquer** um destes:
- 1.000 horas qualificadas em 365 dias, **ou**
- 1M de views qualificadas de Shorts em 90 dias, **ou**
- **2 vídeos long-form ou 5 Shorts publicados a cada 90 dias.**

### 1.5 Outras mudanças de 2027 ✅
- **Targeted Shorts Ads:** anúncios direcionados a grupos de até 5 canais pagam 45% direto ao criador, além do pool.
- **Premium Lite** expandido: criadores dividem um pool de 60% da receita líquida (30% no Premium).
- **Novos programas de incentivo para Shorts** (bônus de Shopping, créditos de produção para brand deals, boosts por tendências culturais), com opt-in por notificação.
- **Termos:** é preciso aceitar os módulos atualizados no Studio até 31/01/2027. Isso só vale para quem já está no YPP; para nós, os termos novos serão o padrão.

---

## 2. Requisitos gerais de entrada (válidos nos dois regimes) ✅
- Seguir as **políticas de monetização de canais** (ver doc 02).
- Morar em país/região onde o YPP está disponível.
- Nenhum strike ativo de Diretrizes da Comunidade.
- **Verificação em duas etapas** ativa na Conta Google.
- **Acesso a recursos avançados** no YouTube.
- **Uma conta AdSense for YouTube ativa** vinculada (criada pelo YouTube Studio).
- **Revisão humana e automatizada** do canal *como um todo* (prazo típico de cerca de 1 mês). Se o pedido for recusado, cabe recurso em 21 dias ou novo pedido após 30 dias (90 dias a partir da segunda recusa).
- O que os revisores olham: **tema principal, vídeos mais vistos, vídeos mais recentes, maior parcela do tempo de exibição, metadados (títulos, thumbnails, descrições) e a seção "About"**.

### O que conta como "qualificado" ✅
- **Horas qualificadas:** só de vídeos **long-form públicos**. Shorts, vídeos não listados, privados, excluídos e tráfego de anúncios **não contam**. *As horas assistidas de Shorts no feed de Shorts não contam para as horas long-form.*
- **Views qualificadas de Shorts:** só Shorts públicos que aparecem no feed de Shorts. Anúncios e Image Posts não contam.
- **Atenção à métrica:** desde ago/2026 a **view pública** conta no início da reprodução, e desde 16/11/2026 inclui **co-views** (várias pessoas vendo na mesma TV). **A monetização usa "engaged views"**, que excluem co-views. ✅ (Data API revision history). Por isso **o dashboard da rede deve usar `engagedViews`, nunca o contador público.**

---

## 3. Como funciona o dinheiro dos Shorts ✅ (answer/12504220)
1. A receita dos anúncios **entre** Shorts no feed é somada por país.
2. Parte cobre licenças musicais: um Short com 1 faixa manda metade da sua fatia para os parceiros de música, um Short sem música manda 100% para o Creator Pool.
3. O Creator Pool é distribuído pela **participação de cada criador nas engaged views elegíveis**, por país.
4. **O criador fica com 45%** da sua alocação. *"Your allocation from the Creator Pool is not affected by your use of a music track."*
5. São **inelegíveis**: Shorts não originais (clipes sem edição, reuploads, compilações sem conteúdo original), views artificiais e conteúdo fora das diretrizes para anunciantes.
6. **Shorts com mais de 1 minuto que contenham conteúdo reivindicado (Content ID) são bloqueados** e não monetizam.

---

## 4. Leitura econômica (o ponto central do relatório)

> Regra do projeto nº 12: *"Não confunda viralização com rentabilidade."* Esta seção mostra por que essa regra é estrutural, e não só um alerta.

### 4.1 RPM de Shorts vs. long-form
| Métrica | Valor | Tipo |
|---|---|---|
| RPM mediano de Shorts, maioria dos nichos | **US$ 0,07 – 0,20 por mil views engajadas** | Dado de terceiros (AIR Media-Tech, 274 canais, via YouTube Analytics API) — não oficial |
| Shorts RPM como % do long-form | **3–14%** | Mesmo estudo AIR |
| RPM mediano long-form, todos os nichos | **~US$ 2,30** | AIR, 300 canais — não oficial |
| RPM mediano long-form, Education & Science | **~US$ 10,22** | AIR, 300 canais — não oficial |
| RPM mediano, Kids | **~US$ 0,33** | AIR, 300 canais — não oficial |

📐 **Exemplo:** 10M views de Shorts × US$ 0,07–0,20 = **US$ 700 – 2.000** em 90 dias, e só se o canal mantiver o piso de 10M/90d.
📐 **Comparação:** 1M de views long-form em nicho educacional, a US$ 5–10 de RPM, dá **US$ 5.000 – 10.000**.

### 4.2 Qual caminho de entrada no YPP é mais viável para canais novos?
📐 **Long-form:** 8.000 h = 480.000 min. Com vídeos de 8 min e retenção média de 40% (duração média de ~3,2 min), são necessárias **~150 mil views long-form por ano (~410/dia)**.
📐 **Shorts:** 20M em 90 dias = **~222 mil views de Shorts por dia**, sustentadas por 3 meses.

🔮 **Hipótese de trabalho:** para nichos educacionais e narrativos, o caminho de **8.000 horas é muito mais previsível** do que 20M de Shorts. Os Shorts continuam essenciais para **descoberta e inscritos** (são o principal motor de descoberta da plataforma, segundo o estudo Metricool de 799.718 vídeos), mas **não pagam a conta sozinhos**.

### 4.3 Recomendação estratégica original (histórico: substituída por D-06)
> ⚠️ **2026-12-15:** o dono decidiu que a rede é **só de Shorts, com histórias curtas** (D-06). O modelo abaixo fica registrado como análise; o caminho vigente está em §4.4.

**Modelo "Shorts-first, long-form-anchored" (não adotado):**
- **Shorts** = o maior volume de produção, o motor de descoberta e a fábrica de testes de hooks e temas.
- **Long-form âncora** (6–15 min, 1–2 por semana por canal, quase sempre expandindo Shorts vencedores) = horas qualificadas + RPM 5–30× maior.
- **Related video link** em cada Short apontando para o long-form correspondente. A fonte de tráfego `SHORTS_CONTENT_LINKS` existe na Analytics API, então o funil é mensurável.
- **Monetização paralela a partir de 500 inscritos:** afiliados via YouTube Shopping, brand deals via Creator Partnerships e memberships.
- Evidência de apoio (terceiros, correlacional): no estudo AIR com ~18.000 canais, misturar Shorts com long-form ajudou em **fitness, food, business e education**, mas canais só de long-form foram melhor em **gaming, science e beauty**. Os melhores resultados apareceram com **25–40% de Shorts** no total de uploads. ⚠️ Isso **conflita** com o "foco principal em Shorts" do briefing. Ver a decisão D-01 no relatório de oportunidades.

### 4.4 Caminho vigente: só Shorts (D-06)
| Marco | Regra oficial ✅ | Ritmo por canal 📐 |
|---|---|---|
| YPP expandido | 500 inscritos + 3M de views qualificadas de Shorts em 90 dias | ~33 mil views/dia |
| YPP (canais novos a partir de 01/02/2027) | 1.000 inscritos + 20M de views qualificadas de Shorts em 90 dias | ~222 mil views/dia |
| Creator Pool de Shorts | 10M de views qualificadas de Shorts nos últimos 90 dias, checado mês a mês | ~111 mil views/dia |
| Atividade | 5 Shorts a cada 90 dias | — |

📐 O ritmo é só o limite dividido por 90 dias, não uma previsão.

Consequências que o plano assume, sem reabrir a decisão:
- 🔮 Com o RPM de Shorts relatado por terceiros (📊 US$ 0,07–0,20), um canal no piso do pool gera cerca de **US$ 230–670/mês** em anúncios (ver §4.1). Por isso **marcas, afiliados (Shopping) e memberships a partir de 500 inscritos** são a principal receita esperada, e o painel mede receita por hora de produção.
- Todo Short é uma **história curta completa**, e cada canal tem pelo menos uma **Shorts Series**. A retenção de um episódio para o próximo é um KPI de rede (`network/network.yaml`).
- Shorts acima de 1 minuto com conteúdo reivindicado pelo Content ID são bloqueados (doc 04). Episódios acima de 1 minuto usam só áudio próprio ou licenciado sem reivindicação.

---

## 5. Risco de rede (10 canais, um operador)
✅ Política *Creator responsibility*: em violações graves, YouTube *"may temporarily turn off your monetization or terminate your accounts. This may apply to all of your existing channels, any new channels you create, and channels that you appear on regularly."* Também é proibido criar canais para contornar suspensões.

🔮 **Implicação:** em uma rede, **um canal problemático contamina os outros**. Por isso a arquitetura terá um **gate de QA de políticas centralizado e obrigatório** antes de qualquer publicação (ver o doc de arquitetura na Fase 4).

---

## Fontes (oficiais, acessadas em 2026-12-15)
- YPP overview & eligibility — https://support.google.com/youtube/answer/72851
- Changes to the YouTube Partner Program (2027) — https://support.google.com/youtube/answer/12843009
- YouTube Shorts monetization policies — https://support.google.com/youtube/answer/12504220
- YouTube channel monetization policies — https://support.google.com/youtube/answer/1311392
- YouTube Data API revision history (view counting, co-views) — https://developers.google.com/youtube/v3/revision_history
- Anúncio oficial no blog — https://blog.youtube/news-and-events/youtube-partner-program-updates-2027-new-opportunities-earn/

Fontes de terceiros (contexto econômico, **não normativas**):
- AIR Media-Tech, Shorts RPM por nicho (274 canais) — https://air.io/en/air-data-findings/what-is-youtube-shorts-rpm-in-your-niche-in-2026 *(não conseguimos abrir a página; números vêm de trechos indexados)*
- AIR Media-Tech, monetização 2026 (300 canais) — https://air.io/en/air-data-findings/youtube-monetization-statistics-2026
- AIR Media-Tech, Shorts vs long-form (18.000 canais) — https://air.io/en/audience-growth/do-youtube-shorts-help-your-long-form-videos-grow-data-from-18000-channels
- Metricool, YouTube Study 2026 (799.718 vídeos) — https://metricool.com/youtube-trends/
