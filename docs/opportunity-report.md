# Relatório de Oportunidades — Fase 1 (Pesquisa)

> **Status:** concluído para revisão do dono · **Data:** 2026-12-15
> **Nada aqui é definitivo.** Os 10 conceitos abaixo são uma **recomendação** para aprovação antes da Fase 2 (Estratégia).
> **Legenda:** ✅ oficial · 📊 terceiros com metodologia · 📰 blog/imprensa · 🔮 hipótese ou estimativa nossa

---

## 1. Cinco conclusões que mudam o projeto

1. **Shorts sozinhos não pagam a operação.** ✅ A partir de **01/02/2027**, canais novos entram no YPP com **1k inscritos + 8.000 h (365 d) ou 20M de views de Shorts (90 d)**, e só recebem do Creator Pool nos meses em que mantêm **10M de views de Shorts em 90 d**. 📊 O RPM mediano de Shorts é de **US$ 0,07–0,20**, contra **~US$ 2,30** (geral) e **~US$ 10,22** (educação e ciência) no long-form.
   → Recomendação original: "Shorts-first, long-form-anchored". **Substituída em 2026-12-15 pela decisão D-06 do dono: a rede é só de Shorts, com histórias curtas.** O caminho de dinheiro passa a ser 3M → 20M → 10M views de Shorts em 90 dias (ver `docs/channel-strategy/00-network-strategy.md` §4), com marcas e afiliados a partir de 500 inscritos (item 2).
2. **O primeiro marco de dinheiro é o de 500 inscritos.** ✅ Com 500 inscritos + 3M de views de Shorts/90 d (ou 3.000 h), o canal libera **Shopping (afiliados), Creator Partnerships (marcas) e fan funding**. Escolhemos nichos com **marcas e afiliados naturais**.
3. **A barreira agora é editorial, não técnica.** ✅ Jul/2025: *inauthentic content* (mass-produced). ✅ A política atual traz exemplos explícitos de IA não monetizável (templates genéricos, clipes costurados, personas de IA em temas sensíveis). 📰 Em nov/2026 houve onda de desmonetização de canais faceless e de IA. → Cada canal precisa de **tese por vídeo, formato-assinatura, voz recorrente e estilo de arte exclusivo**.
4. **Em uma rede, o risco é coletivo.** ✅ Violações graves podem atingir *"all of your existing channels"*. → **Gate de QA de políticas central e obrigatório** antes de qualquer upload.
5. **Formatos serializados são a nova alavanca oficial.** ✅ Shorts Series (set/2026), microdramas com 6,5B de views no 1º sem/2026 e 40% das views após 30 dias. → Todos os canais operam com **séries** (sequências com início e fim), o que também protege contra "same situation, same outcome".

---

## 2. Como chegamos aos 10 conceitos

1. **17 nichos** foram pontuados (`research/niche_candidates.yaml`) em 6 critérios ponderados. **8 nichos foram excluídos** por política oficial (Reddit/TTS, compilações, quotes, persona de IA em saúde/finanças, kids, animais em perigo, fofoca, ASMR).
2. O ranking puro concentrava 5 canais de "ciência explicada" e **nenhum motor narrativo**. Aplicamos então **regras de portfólio**:
   - **R1.** Nenhum par de canais com a mesma promessa principal ao público.
   - **R2.** Pelo menos **2 motores de alcance** narrativos (crescimento de inscritos da rede).
   - **R3.** Pelo menos **4 motores de receita** com público de alto valor para anunciantes e marcas (critério original: RPM long-form alto; reinterpretado por D-06).
   - **R4.** **10 estéticas distintas**, reconhecíveis a 1 segundo no feed.
3. Ajustes feitos em relação ao ranking puro (documentados em `docs/00-decision-log.md`):
   - **Entraram:** *Original horror stories* (#14, pedido do dono; substituiu *Mysteries* #13, que tinha entrado por R2), por ser motor narrativo de alcance; *Psychology* (#11) por R1/R4, com público distinto e estética cartoon.
   - **Saíram para reserva:** *Earth's extremes* (#6, mesma promessa e estética de Space), *Aviation & military* (#10, se sobrepõe a History e Engineering).
   - **Reserva de alto alcance:** *Human body 3D* (#12): maior alcance observado, mas saturado de imitadores e próximo de temas de saúde.

---

## 3. Os 10 conceitos recomendados (nomes definitivos na Fase 3)

| # | Codinome | Nicho / promessa | Papel | Estética proposta | Formato-assinatura |
|---|---|---|---|---|---|
| 01 | `space` | Espaço e escala cósmica comparada ao cotidiano | Receita + alcance | **Cinematic / Dark sci-fi** (preto profundo, ciano, brilho) | "Scale Shock": o universo medido em coisas que você conhece |
| 02 | `engineering` | Como as coisas funcionam por dentro | Receita | **3D técnico / Blueprint** (azul-tinta, linhas brancas) | "Cutaway in 45s": 1 objeto, 3 camadas |
| 03 | `business` | A decisão que mudou uma empresa | Receita | **Luxury / Premium editorial** (preto, dourado, serifa) | "One Decision": decisão → consequência → número |
| 04 | `futuretech` | Como a tecnologia do futuro *realmente* funciona | Receita | **Futuristic / Holográfico** (neon violeta e verde, HUD) | "Prototype Files": patente ou protótipo real explicado |
| 05 | `history` | O pequeno momento que mudou a história | Receita + alcance | **Documentary / Vintage** (sépia, papel, arquivo) | "The Turning Point": 60 s, 1 detalhe, 1 desfecho |
| 06 | `food` | A ciência por trás da comida | Híbrido | **Colorful Pop / 3D clay** (cores saturadas, formas macias) | "Inside the Bite": a reação química visualizada |
| 07 | `maps` | O mundo explicado por um mapa e um dado | Híbrido | **Minimalist / Modern cartography** (flat, cores sólidas) | "Map + Reveal": um mapa, um dado surpreendente |
| 08 | `words` | A origem inesperada das palavras | Alcance (baixo custo) | **Minimal tipográfico editorial** (creme, tinta, 1 cor) | "Word Journey": a palavra viaja por séculos |
| 09 | `horror` | **Histórias de terror originais** (ficção narrada e ilustrada) — *pedido do dono* | Alcance + retenção em série (motor de inscritos) | **Mystery / Horror analógico** (preto-tinta, grão de filme, um único acento vermelho, artefatos VHS) | "Season of Fear": temporadas em Shorts Series + contos de 60–90 s com final-gancho |
| 10 | `psychology` | O experimento que explica o comportamento humano | Alcance | **Cartoon / Animated pastel** (personagens simples, cores suaves) | "The Experiment": 1 estudo real recriado |

**Reservas** (podem substituir qualquer um dos 10): `mysteries` (mistérios documentados; saiu para dar lugar a `horror`, mesmo público e estética), `body3d` (Human body 3D), `planet` (Earth's extremes), `aviation`, `retrotech`.

> **Atualização 2026-12-15 (P-08):** a pedido do dono, o canal 09 passou de *Mysteries* para **Original horror stories**. Os dois disputam o mesmo público e a mesma estética (regras R1/R4), então não cabem os dois. Terror original tem alcance comprovado equivalente (📊 Mr. Nightmare ~7,1M; IMR Scary Tales 1,25M/312M views) e a **melhor ponte para long-form** da rede (compilações noturnas → horas qualificadas).

---

## 4. Análise de monetização por canal (obrigatória antes da escolha)

| Canal | Potencial de monetização 🔮 | Risco de desmonetização | Uso de IA | Risco de reused | Narração original | Imagens/vídeos | Música e SFX |
|---|---|---|---|---|---|---|---|
| 01 space | **Alto** (edu/ciência; afiliados de telescópios e livros) | 🟡 nicho saturado de slop | Visuais conceituais não realistas; **render realista de missão real → disclosure** | 🟢 baixo (NASA transformada + narração) | Recomendada (voz recorrente) | NASA (domínio público EUA, sem logo/endosso) + 3D próprio | Audio Library ambient; assinatura sonora própria |
| 02 engineering | **Alto** (tech/edu; kits e ferramentas) | 🟢 baixo | Texturas e roteiro; 3D é o núcleo | 🟢 baixo | Voz premium ou humana | 3D próprio + modelos licenciados | Eletrônica limpa licenciada |
| 03 business | **Muito alto** (marcas B2B, software, livros) | 🔴 **persona de IA em finanças proibida**; nunca dar conselho de investimento | Infográficos e motion | 🟢 baixo (fatos, fontes públicas); logos só em uso descritivo | **Humana** | Motion graphics próprios; sem footage de marcas | Licenciada premium |
| 04 futuretech | **Alto** | 🔴 reused se virar leitura de notícias; 🟡 hype enganoso | Visuais não realistas; patentes e diagramas recriados | 🟡 médio | Voz premium | 3D/HUD próprio; imagens de imprensa só com licença | Synth licenciada |
| 05 history | **Médio-alto** (📰 RPM de história US$ 4–6) | 🟡 violência de guerra (manter não gráfico) | Ilustração estilizada; **proibidas fotos "históricas" falsas realistas** | 🟢 baixo (domínio público transformado) | **Humana** recomendada | Arquivo em domínio público (licença por arquivo) + ilustração | Orquestral licenciada |
| 06 food | **Médio-alto** (utensílios; Shopping) | 🟡 nutrição vira conselho de saúde | 3D/clay estilizado (não realista) | 🟢 baixo | Voz amigável (TTS premium aceitável) | 3D/clay próprio | Pop leve licenciada |
| 07 maps | **Médio-alto** (edu; viagem e livros) | 🟡 fronteiras disputadas e política | Pouca (motion programático) | 🟢 baixo | Voz clara | Dados abertos (Natural Earth, OSM com atribuição) | Eletrônica leve |
| 08 words | **Médio** (apps de idiomas, livros) | 🟡 "scrolling text": exige história por palavra | Baixa | 🟢 baixo | **Carismática** (a personalidade é o diferencial) | Kinetic type própria | Minimal |
| 09 horror | **Médio** (📰 RPM de horror US$ 4–8 long-form); **alta retenção em série** (temporadas em Shorts Series); marcas de jogos, audiobooks e filmes | 🟡 gore em foco → ads limitados (✅ violência dramatizada não gráfica = monetizável); 🟡 "disturbing themes without narrative"; 🟡 ficção apresentada como real = enganoso | Ilustração atmosférica **não realista**; apoio à escrita | 🔴 **se** ler histórias de terceiros (Reddit/creepypasta) → **100% roteiros originais** | **Humana obrigatória** (a voz é o produto) | Ilustração própria; folclore em domínio público reescrito | Dark ambient licenciada + **sound design próprio** |
| 10 psychology | **Médio-alto** (apps de bem-estar, livros) | 🔴 **saúde mental**: sem persona de terapeuta, sem diagnóstico | Animação estilizada | 🟢 baixo (estudos citados) | **Humana** recomendada | Animação 2D própria | Suave licenciada |

Regras comuns a todos: zero música comercial; zero clipes de terceiros; registro de licença por asset; `containsSyntheticMedia` sempre preenchido; `selfDeclaredMadeForKids=false`; zero palavrão em metadados e áudio.

---

## 5. Decisões necessárias do dono (antes da Fase 2)

| ID | Decisão | Recomendação |
|---|---|---|
| **D-01** | Mix de formato | **Shorts-first, long-form-anchored**: cerca de 3 Shorts/dia + 1–2 long-form/semana por canal no início, com ajuste por dados. (📊 AIR sugere 25–40% de Shorts no total de uploads para crescimento; isso conflita com o foco em Shorts e será testado.) **→ Substituída por D-06 (2026-12-15): só Shorts.** |
| **D-02** | Aprovar os 10 conceitos ou trocar por reservas | Aprovar como está |
| **D-03** | Narração humana | Humana (ou clone consentido) em **business, history, horror e psychology**; voz premium licenciada nos demais |
| **D-04** | Lançamento | **Duas ondas**: 5 canais na semana 1 e 5 na semana 5, para calibrar QA, custo e pipeline sem multiplicar erros por 10. Alternativa: 10 de uma vez |
| **D-05** | Verificação dos concorrentes pela API oficial | Fornecer uma **YouTube Data API key** para rodar `core/research/verify_channels.py` e trocar os números de rastreadores por dados observados |

---

## 6. Plano de validação (como saberemos se a escolha estava certa)
- **Dias 0–30:** cada canal publica variações dos 5 modelos de hook e de 2–3 durações. Métricas: **Viewed vs. Swiped** (Studio), `engagedViews`, `averageViewPercentage`, inscritos por 1.000 engaged views.
- **Dia 60, revisão de portfólio:** canais no **quartil inferior** da rede em inscritos/1k views **e** em % de viewed entram em plano de reformulação (formato ou hook). Canais no **quartil superior** recebem +50% de capacidade de produção.
- **Dia 90, decisão de capital:** substituir até 2 canais pelas reservas e concentrar capacidade nos 3–4 com melhor ritmo rumo a 3M e 20M views de Shorts em 90 dias.
- Critério-mãe: **receita real e views qualificadas por hora de produção**, não views brutas.

---

## 7. Próximos passos (Fase 2 — Estratégia), após aprovação
1. Posicionamento, público, personalidade e tom de cada canal.
2. 5 pilares, 5 formatos, 5 hooks, 10 ideias por canal (em inglês).
3. Plano de crescimento e calendário-mestre da rede.
4. Em seguida, Fase 3 (Branding): nomes, @handles, logos, banners e guias, produzidos como arquivos reais.
