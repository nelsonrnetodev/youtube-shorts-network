# 03 — Análise de nichos candidatos

> 17 nichos foram pontuados (16 originais + horror stories, adicionado a pedido do dono) e 8 foram excluídos por política. A ranking reproduzível está em `research/niche_candidates.yaml` (rode `python core/research/score_niches.py`).
> **As notas são estimativas de analista (🔮)**, justificadas abaixo. Números de canais são de rastreadores de terceiros (📊/📰), **ainda não verificados pela API oficial** (ver `04-reference-channels.md`).

## 1. Ranking ponderado (saída do script)

Pesos: alcance 20% · monetização 25% · segurança de política 20% · escalabilidade 15% · lacuna competitiva 10% · **história/serialização 10%**.

> **Atualização 2026-12-15 (D-06, rede só de Shorts):** a dimensão "ponte para long-form" saiu e entrou **história/serialização** (quão bem o nicho conta histórias curtas completas e vira Shorts Series). As notas novas também são estimativas 🔮. O top 10 quase não mudou: os mesmos 10 primeiros, com micro-history subindo de 7º para 4º; horror e psychology seguem entrando pelas regras de portfólio e pelo pedido do dono.

| # | Nicho | reach | monet. | safety | scale | gap | story | **Score** |
|---|---|---|---|---|---|---|---|---|
| 1 | Space, astronomy & cosmic scale | 4 | 4 | 5 | 4 | 3 | 4 | **4.10** |
| 2 | Engineering: how things work (3D) | 4 | 5 | 5 | 2 | 4 | 3 | **4.05** |
| 3 | Business & brand stories | 3 | 5 | 4 | 4 | 3 | 5 | **4.05** |
| 4 | Micro-history | 4 | 4 | 4 | 4 | 3 | 5 | **4.00** |
| 5 | Future tech & AI explained | 4 | 5 | 4 | 4 | 2 | 3 | **3.95** |
| 6 | Food science | 4 | 4 | 5 | 3 | 4 | 3 | **3.95** |
| 7 | Earth's extremes (oceans, volcanoes) | 4 | 4 | 5 | 3 | 4 | 3 | **3.95** |
| 8 | Maps & geography | 4 | 4 | 4 | 4 | 4 | 3 | **3.90** |
| 9 | Words & language origins | 3 | 3 | 5 | 5 | 5 | 3 | **3.90** |
| 10 | Aviation & military tech | 3 | 5 | 4 | 3 | 3 | 4 | **3.80** |
| 11 | Psychology & human behavior | 4 | 4 | 3 | 4 | 3 | 4 | **3.70** |
| 12 | Mysteries & the unexplained | 5 | 3 | 3 | 4 | 2 | 5 | **3.65** |
| 13 | Original horror stories (fiction) | 5 | 3 | 3 | 4 | 2 | 5 | **3.65** |
| 14 | Retro tech & nostalgia | 3 | 4 | 4 | 3 | 4 | 4 | **3.65** |
| 15 | Human body & biology in 3D | 5 | 4 | 3 | 3 | 2 | 3 | **3.55** |
| 16 | Original animated micro-series | 4 | 3 | 3 | 2 | 4 | 5 | **3.35** |
| 17 | Animal intelligence | 4 | 3 | 4 | 2 | 2 | 3 | **3.15** |

**Problema do ranking puro:** o top 10 tem 5 canais de "ciência explicada" (espaço, planeta, comida, engenharia, tech) e **nenhum motor narrativo de alcance**. Isso contraria a exigência de "propostas editoriais realmente diferentes" e concentra risco num mesmo público. Por isso o relatório de oportunidades aplica **regras de portfólio** (máximo de 2 por cluster, pelo menos 2 canais narrativos, 10 estéticas distintas). Ver `docs/opportunity-report.md`.

## 2. Nichos excluídos (por política ou economia)
| Nicho | Motivo (oficial) |
|---|---|
| Reddit stories / textos lidos com TTS | *"readings of other materials you did not originally create"* = reused |
| Compilações, clipes, reacts sem voz | reused; views de Shorts inelegíveis |
| Frases motivacionais sobre stock | *"image slideshows... scrolling text with minimal or no narrative"* |
| "AI doctor", "AI finance guru" | *AI Personas Related to Sensitive Topics* |
| Infantil (made for kids) | pior RPM (📊 US$ 0,33) e princípios de qualidade infantil |
| "AI animal rescue" / animais em perigo | exemplo oficial de *unsatisfying content* |
| Fofoca, notícias falsas, "morte de celebridade" | exemplo oficial de imagens enganosas; risco legal |
| ASMR/satisfying em loop | baixa narrativa e risco de template; RPM baixo |

---

## 3. Fichas dos nichos (shortlist + reservas)

Cada ficha responde às 6 perguntas do briefing e traz a **análise de monetização obrigatória**.
**Legenda de risco:** 🟢 baixo · 🟡 médio · 🔴 alto

### 3.1 Space, astronomy & cosmic scale
- **Evidência:** 📊 AstroKobi ~3,2M inscritos (vidIQ, out/2026), Short "Something Is Pulling Us Into Deep Space" com 551k views; 📊 What If (@whatifscienceshow) ~9M; 📰 vídeo "Is the Moon REALLY leaving us?" com 10,2M views (citado por blog). Contraexemplo: 📊 "Mysteries of the Universe" com 1.603 posts e **mediana de 432 views por post** (revid.ai), ou seja, volume genérico de IA **não funciona**.
- **Por que assistem:** espanto e escala. **Por que continuam:** revelação progressiva de escala. **Por que compartilham:** fatos citáveis ("did you know the Sun…").
- **Diferencial possível:** **escala comparada com o cotidiano** (cidades, aviões, o próprio corpo) + imagens reais da NASA (domínio público nos EUA) com grade cinematográfica própria.
- **Escala:** biblioteca de assets 3D (planetas, naves) reutilizável; imagens da NASA; roteiros baseados em papers e press releases da NASA/ESA.
- **Monetização:** long-form em Education & Science (📊 RPM mediano US$ 10,22); afiliados de telescópios e livros; marcas de educação.
- **Riscos:** 🟢 reused (se as imagens forem transformadas e narradas) · 🟡 inautêntico (nicho saturado de slop) · 🟡 disclosure (render realista de missão real → marcar) · 🟢 ads.
- **IA:** sim para visuais não realistas e conceituais. **Narração original:** recomendada. **Imagens:** NASA + 3D próprio. **Música:** Audio Library, ambient.

### 3.2 Engineering: how things work (3D cutaways)
- **Evidência:** 📊 Jared Owen ~4,4–4,5M inscritos e ~530–550M views; 📊 OutlierKit estima ~95% das views em long-form e só ~0,1 vídeo/semana (gargalo de produção), o que indica **espaço para um entrante com cadência de Shorts**. 📊 Animagraffs e Real Engineering aparecem como co-assistidos.
- **Assistir:** objeto familiar com o "interior secreto". **Continuar:** desmontagem em camadas. **Compartilhar:** "I never knew that's how…".
- **Diferencial:** **"Cutaway em 45 segundos"**: um objeto por Short, desmontado em 3 camadas; uma Shorts Series junta uma família de objetos (D-06).
- **Escala:** o gargalo é a modelagem 3D. Mitigação: biblioteca de modelos licenciados + Blender scriptado + cenas modulares.
- **Monetização:** RPM tech/edu alto 🔮; afiliados de ferramentas e kits; marcas industriais e educacionais.
- **Riscos:** 🟢 reused · 🟢 inautêntico (cada objeto é distinto) · 🟢 ads · 🟡 custo de produção.
- **IA:** apoio a texturas e roteiro; 3D é o núcleo. **Narração:** original ou voz premium. **Imagens:** 3D próprio. **Música:** eletrônica limpa licenciada.

### 3.3 Business & brand stories (sem aconselhamento financeiro)
- **Evidência:** 📰 vários guias apontam business e finanças entre os maiores RPMs (US$ 12–25 long-form, um único blog; não confiável isoladamente); 📊 AIR: misturar Shorts com long-form ajudou o crescimento em **business**. A referência de formato long-form é Company Man (história de empresas; *handle a verificar*).
- **Assistir:** reversão de status ("X quase faliu por…"). **Continuar:** decisão, consequência e lição. **Compartilhar:** histórias de bastidor de marcas que todo mundo usa.
- **Diferencial:** **"One decision" format**: cada vídeo gira em torno de **uma decisão** que mudou uma empresa, com números reais e fontes (relatórios anuais, imprensa).
- **Monetização:** o maior potencial de marcas e afiliados (ferramentas de negócio, livros, cursos de terceiros).
- **Riscos:** 🟢 reused (fatos não têm copyright; recriar logos com cuidado → **uso descritivo**, sem sugerir endosso) · 🔴 **persona de IA em finanças**: proibido apresentador sintético "guru"; nunca recomendar investimento · 🟡 marcas registradas nas thumbnails.
- **IA:** sim para visuais e infográficos. **Narração:** **humana recomendada** (credibilidade). **Imagens:** motion graphics próprios. **Música:** licenciada, premium.

### 3.4 Future tech & AI explained
- **Evidência:** 📰 citado por várias fontes como "fastest emerging category"; 📊 TubeAI lista canais de IA entre os que mais crescem (set/2026). **Concorrência muito alta.**
- **Diferencial necessário:** explicar **como funciona** (mecanismo), não noticiar; protótipos e patentes reais.
- **Riscos:** 🔴 reused se virar leitura de notícias · 🟡 hype e fato enganoso · 🟢 ads.
- **Posição:** **reserva**, porque se sobrepõe a engenharia e tem a menor lacuna competitiva.

### 3.5 Food science
- **Evidência:** 📊 AIR: Shorts + long-form ajudaram o crescimento em **food**. Formato-referência: Food Theory (análise) e canais de culinária com apresentador. **Poucos canais faceless de *ciência* da comida** 🔮.
- **Assistir:** objeto cotidiano + "why". **Continuar:** reação química visualizada. **Compartilhar:** truques e mitos de cozinha (moeda social e utilidade).
- **Diferencial:** **macro-visual 3D/clay das moléculas e reações** ("o que acontece dentro do pão").
- **Monetização:** CPM de food e utensílios; afiliados de cozinha (Shopping).
- **Riscos:** 🟡 nutrição vira conselho de saúde (só ciência, nunca dieta) · 🟢 reused · 🟢 ads.
- **IA:** sim (estilo 3D/clay estilizado = não realista). **Narração:** voz amigável. **Música:** pop leve licenciada.

### 3.6 Earth's extremes (oceans, volcanoes, deep earth)
- **Evidência:** 🔮 extrapolação da força de ciência e espaço; dados públicos de USGS e NOAA (domínio público nos EUA).
- **Posição:** **reserva**, por se sobrepor visualmente a espaço (ambos cinematográficos de natureza). É a alternativa se espaço saturar.
- **Risco específico:** 🔴 simulação realista de desastre em cidade real = divulgação obrigatória e risco de engano.

### 3.7 Micro-history: momentos e decisões esquecidas
- **Evidência:** 📊 History Matters ~1,9M inscritos, Simple History ~5,1M (streamforge 2026); 📊 Animated History (@animatedhistoryy) ~65k inscritos com **448k views médias por vídeo** e só ~0,05 upload/dia: **alta demanda, baixa oferta de qualidade** (estimativa de diretório de terceiros).
- **Assistir:** in medias res. **Continuar:** "e então…" com causalidade. **Compartilhar:** "history is stranger than fiction".
- **Diferencial:** **"The 60-second turning point"**: um momento pequeno (um erro, um bilhete, um atraso) que mudou um grande desfecho. Arquivo em domínio público + ilustração própria.
- **Monetização:** 📰 RPM de história US$ 4–6 (EUA/UK; uma fonte); livros e documentários como afiliados.
- **Riscos:** 🟡 violência de guerra (manter não gráfico e contextual) · 🟡 precisão · 🟢 reused (arquivo transformado).
- **IA:** sim para ilustração estilizada; **nunca** fotos "históricas" realistas falsas (divulgação + engano). **Narração:** humana recomendada. **Música:** orquestral licenciada.

### 3.8 Maps & geography explained
- **Evidência:** 📊 Geo Map Animations ~26,6k inscritos e 12,2M views (OutlierKit), um canal pequeno com alta proporção views/inscrito; 📊 outro canal de mapas animados com ~23k inscritos e 8,4M views (SocialCounts, jul/2026); grandes do segmento: RealLifeLore, JackSucksAtGeography, MrSpherical (*handles a verificar*).
- **Assistir:** fronteira ou forma estranha. **Continuar:** zoom e explicação. **Compartilhar:** curiosidade sobre o próprio país (identidade).
- **Diferencial:** **"Map + data reveal"**: cada mapa traz um dado surpreendente de fonte aberta (Natural Earth, World Bank).
- **Monetização:** edu; afiliados de viagem e livros. **Riscos:** 🟡 fronteiras disputadas e política (neutralidade, fontes) · 🟢 reused · 🟢 ads.
- **IA:** pouco necessária (o motion é programático). **Narração:** voz clara e enérgica. **Música:** eletrônica leve.

### 3.9 Words & language origins (etimologia)
- **Evidência:** 📰 Etymology Nerd (criador com rosto) tem forte presença em Shorts e entrevistas sobre "viral words" (Modern Wisdom, abr/2026); 📰 apontado como nicho "underserved" (um único blog). **Lacuna faceless alta** 🔮.
- **Assistir:** palavra cotidiana com origem chocante. **Continuar:** viagem da palavra por línguas e séculos. **Compartilhar:** fato para usar em conversa (máxima moeda social).
- **Diferencial:** **a palavra como personagem** (kinetic typography + mapa da jornada).
- **Monetização:** edu; afiliados de livros e apps de idiomas (marcas de idioma são anunciantes fortes 🔮).
- **Riscos:** 🟡 **"scrolling text"**: cada vídeo precisa de uma história, não só tipografia · 🟢 resto.
- **IA:** baixo uso. **Narração:** voz carismática (personalidade = diferencial). **Música:** minimal.

### 3.10 Aviation & military tech
- **Posição:** **reserva**, porque se sobrepõe a micro-história e engenharia. Alto RPM. Risco 🟡 de violência de combate.

### 3.11 Psychology & human behavior (baseado em pesquisa)
- **Evidência:** 📊 Psych2Go ~13M inscritos e ~2,2B views, mas **crescimento desacelerado** (~+0,8M em ~1 ano); patrocínio BetterHelp (CreatorDB) mostra demanda de marcas. A lacuna está em **psicologia experimental** (estudos clássicos e recentes) em vez de listas de "signs you're…".
- **Diferencial:** **"The experiment"**: cada vídeo recria **um estudo real** em animação (método, resultado e o que significa), com o paper citado.
- **Monetização:** marcas de bem-estar e apps; edu.
- **Riscos:** 🔴 **tema sensível (saúde mental)**: proibida persona de IA como terapeuta; nada de diagnóstico; incluir recursos de ajuda quando o tema exigir · 🟡 pop-psych sem fonte.
- **IA:** sim para animação estilizada. **Narração:** humana recomendada. **Música:** suave licenciada.

### 3.12 Human body & biology in 3D
- **Evidência:** 📊 Zack D. Films ~29–30M inscritos, ~80B views em ~4.100 vídeos (vidIQ/Modash, out–nov/2026; +2,8M inscritos de mai a nov/2026), com o formato 3D descrito como **"o formato faceless mais copiado"**. 📊 What If ~9M.
- **Leitura:** é o **maior alcance comprovado** do estudo, mas também a **maior saturação de imitadores** e um tema health-adjacent.
- **Posição:** **reserva de alto alcance**, só com diferencial forte (ex.: "biologia comparada humano vs. animal"), sem conselho de saúde.

### 3.13 Mysteries & the unexplained (não gráfico)
- **Evidência:** 📰 Mr. Nightmare ~6–7M inscritos (histórias narradas com atmosfera); 📰 horror e mistério citados por várias fontes como os melhores em retenção; 📰 RPM de horror US$ 4–8 (uma fonte). 📰 Explore With Us (true crime) foi desmonetizado por conteúdo repetitivo/genérico, um alerta.
- **Assistir:** pergunta sem resposta. **Continuar:** pistas em sequência. **Compartilhar:** debate ("what do you think happened?") gera **comentários**.
- **Diferencial:** **mistérios históricos e científicos documentados** (lugares, objetos, sinais, desaparecimentos antigos), **sem true crime recente e sem gore**, com o "case file" como formato-assinatura e uma Shorts Series por caso.
- **Monetização:** médio (📰); a força está no **alcance e na construção de inscritos** que alimentam a rede.
- **Riscos:** 🟡 ads (tragédia descrita de forma gráfica → limitado) · 🟡 *"disturbing themes without cohesive narrative"* · 🟡 inautêntico (nicho saturado de IA).
- **IA:** sim para ilustração atmosférica não realista. **Narração:** **humana fortemente recomendada** (a voz é o produto). **Música:** dark ambient licenciada; design de som próprio.

### 3.13-B Original horror stories (ficção original, narrada e ilustrada) — **pedido do dono, entra na rede**
- **Evidência:**
  - 📊 Mr. Nightmare: ~7,1M inscritos (vidIQ/OutlierKit, sem data).
  - 📊 IMR Scary Tales: **1,25M inscritos, 312M views, 864 vídeos** (vidIQ, 26/11/2026).
  - 📊 Dr. NoSleep: ~657k (SponsorRadar).
  - 📰 Horror Shorts Party (~1,4M) e Horror oi (~2,6M) aparecem como canais de horror curto (lista com ~1 ano).
  - Referências de formato: Scary Story Time (descreve-se como *"every story on this channel is original fiction"*, narrado e animado) e o fenômeno do **analog horror** (Backrooms, de Kane Parsons, virou filme da A24 em mai/2026; Local 58 foi para o Shudder; fonte: Wikipedia).
  - ✅ Microdramas e Shorts Series (formato serializado) estão em alta.
  - Contraexemplo: 📊 o canal Scary Story Time With Liam (~58k, 13,6M views) consta como descontinuado.
- **Por que assistem:** medo controlado (excitação segura) e curiosidade pelo "o que é aquilo?". **Por que continuam:** tensão crescente e pergunta sem resposta até o fim. **Por que compartilham:** "não assista sozinho", teorias nos comentários, finais reinterpretáveis.
- **Diferencial possível:** **universo próprio e serializado.** Temporadas de 5–8 episódios via Shorts Series, mais contos avulsos de 60–90 s com **final-gancho**. Formatos de terror de internet com identidade própria: *rules horror*, *POV em 2ª pessoa*, *found notes*, *folclore mundial recontado* (lendas em domínio público reescritas por nós).
- **História/serialização:** a **melhor da rede** (5/5). Temporadas em Shorts Series criam o hábito de voltar para o próximo episódio. *(Antes de D-06, este item previa compilações long-form de 30–90 min; isso foi removido.)*
- **Monetização:** 📰 RPM de horror estimado em US$ 4–8 no long-form (blogs; não confiável isoladamente). Marcas possíveis: jogos de terror, audiobooks e apps de áudio, lançamentos de filmes. Público noturno com hábito de maratonar episódios.
- **Riscos:**
  - 🔴 **Reused:** ler histórias de terceiros (Reddit/nosleep, creepypastas) é *"readings of other materials you did not originally create"*. → **100% roteiros originais**, com autoria registrada no banco.
  - 🟡 **Ads:** ✅ *"Dramatized content depicting non-graphic violence or graphic violence"* **pode ter anúncios**; ✅ *"Dramatized presentations... focusing on gruesome and gory details"* → limitado. → **Terror psicológico e atmosférico, sem gore em foco**, nada gráfico na thumbnail.
  - 🟡 **Unsatisfying:** ✅ *"repeatedly uses disturbing themes... without building a cohesive narrative"*. → Toda história tem arco (início, escalada, revelação).
  - 🟡 **Enganoso:** nunca apresentar ficção como "true story" sobre pessoas ou lugares reais. A seção About declara *"All stories are original fiction"*.
  - 🟡 **Inautêntico:** o nicho está saturado de vídeos de IA em loop (ex.: canais de "AI horror loops"). A defesa é escrita de verdade, uma voz humana e um estilo de arte próprio.
- **IA:** sim para ilustração atmosférica **não realista** e apoio à escrita; o enredo, a revisão e a direção são humanos. **Narração:** **humana obrigatória** na recomendação (a voz é o produto). **Imagens:** ilustração própria. **Música/SFX:** dark ambient licenciada + **sound design próprio** (o som é metade do medo).

### 3.14 Original animated micro-series (ficção serializada)
- **Evidência:** ✅ microdramas com 6,5B de views no 1º sem/2026 e Shorts Series lançada; ✅ relatório oficial de animação indie.
- **Posição:** **fase 2 da rede** (depois de 90 dias). Exige roteiristas e consistência de personagens; o risco *"same situation, same outcome"* é alto se for mal executado.

---

## 4. Concorrentes e referências: o que replicar e o que não
**Replicamos:** estruturas (hook → estaca → revelação → loop), cadência de série, promessa clara por canal, consistência visual.
**Não replicamos:** roteiros, personagens, estilo visual específico (ex.: o visual 3D de Zack D. Films), nomes, vinhetas, músicas ou thumbnails de qualquer canal citado.
