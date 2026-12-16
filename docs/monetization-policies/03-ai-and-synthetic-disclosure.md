# 03 — Uso de IA e divulgação de conteúdo sintético

> **Data da verificação:** 2026-12-15 · **reverificado 2026-12-16** (páginas oficiais relidas, sem mudança) · **Fontes:** *Disclosing use of GenAI content* (answer/14328491) e *Monetization policies* (answer/1311392).

## 1. A IA é proibida? Não. ✅
O YouTube incentiva *"creators' innovative and responsible use of content editing or generation tools"*. O que **não monetiza** é IA usada para **produzir em massa, sem visão criativa** (doc 02, §1.1 e §1.3), e **personas de IA dando conselhos sensíveis** (doc 02, §1.4).

## 2. Quando é obrigatório marcar "AI use = Yes" ✅
Quando o conteúdo parece **realista** e:
- faz uma pessoa real parecer dizer ou fazer algo que não fez;
- altera imagens de um evento ou lugar real;
- gera uma cena realista que não aconteceu;
- cria **música** que é o foco principal do vídeo.

Exemplos oficiais que **exigem** divulgação: música gerada por IA; *"AI generated extra footage of a real place"*; *"realistic depiction of a tornado... moving toward a real city that didn't actually happen"*.

## 3. Quando NÃO é preciso divulgar ✅
- Conteúdo **não realista**: animação, fantasia (*"AI-generated or altered animation of a missile in a fully animated video"*).
- **Assistência de produção:** *"using generative AI tools to create or improve a video outline, script, thumbnail, title, or infographic"*, criação de legendas, geração de ideias, upscaling.
- *"Cloning one's own voice to create voice overs or dubs"*.
- Ajustes estéticos (cor, filtros, desfoque de fundo).

> *"Disclosing AI content alone won't limit a video's audience or impact its eligibility to earn money."*

Riscos de não divulgar: rótulo aplicado manualmente, **remoção de conteúdo ou suspensão do YPP**. O YouTube também detecta automaticamente: ferramentas de IA do próprio YouTube, **metadados C2PA** e sistemas internos.

Na API: campo `status.containsSyntheticMedia` em `videos.insert` e `videos.update` (Data API, out/2024) ✅. **A rede vai preencher esse campo sempre, de forma explícita.**

## 4. Política de IA da rede (proposta 🔮, a aprovar)

| Etapa | IA permitida? | Condição |
|---|---|---|
| Pesquisa e ideação | Sim | As fontes factuais são verificadas por um humano e registradas |
| Roteiro | Sim, como **assistente** | Tese, estrutura e revisão final humanas; checagem de fatos obrigatória |
| Narração | Condicional | Opções aprovadas: (a) narrador humano contratado; (b) clone da **própria voz** de um narrador contratado, com consentimento escrito; (c) voz sintética premium licenciada **só** em canais sem tema sensível, e sempre com direção de performance. **Proibido:** voz de pessoa real sem consentimento |
| Visuais | Sim | Estilo de arte **consistente e exclusivo** do canal; nunca clipes aleatórios costurados |
| Visual realista de lugar ou evento real | Restrito | Flag `containsSyntheticMedia = true`; nunca simular desastre, morte ou fato falso |
| Persona/apresentador | **Proibido** como "especialista" em saúde, finanças, direito ou política | Mascotes e personagens **fictícios** são permitidos nos demais temas |
| Música | Preferir biblioteca licenciada | Música 100% IA como foco do vídeo → divulgação obrigatória; evitar |
| Thumbnails e títulos | Sim | Sem imagens enganosas |

### Por que narração humana em parte dos canais? 🔮
A política não proíbe TTS, mas a combinação **"generic template + AI voice + stock visuals"** é exatamente o perfil descrito em *"AI-generated content made with generic or unoriginal templates"*. Há relatos (secundários, não oficiais) de ondas de desmonetização de canais faceless e de IA em nov/2026, por exemplo a cobertura em sloptvnews.com e outlierkit.com. Uma **voz recorrente e reconhecível por canal** (humana ou clone consentido) reduz esse risco e aumenta a identidade de marca.

**Recomendação inicial:** narrador humano (ou clone consentido) em pelo menos os canais de maior risco de percepção "faceless genérico", como **mistério, psicologia e negócios**. Nos demais, uma voz sintética premium com direção. A decisão final fica para a Fase 2 (D-03).
