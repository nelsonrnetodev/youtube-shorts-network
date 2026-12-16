# 02 — Originalidade, conteúdo reutilizado e conteúdo inautêntico

> **Data da verificação:** 2026-12-15 · **reverificado 2026-12-16** (páginas oficiais relidas, sem mudança) · **Fonte:** *YouTube channel monetization policies* (answer/1311392) e *Advertiser-friendly content guidelines* (answer/6162278).
> Trechos entre aspas são citações literais da documentação oficial.

## 1. Princípio geral ✅
> *"If you're making money on YouTube, your content should be original and 'authentic.' This means that we expect your content to: Be your original creation... Not be mass-produced, generic, repetitive, or manipulative."*

Desde **15/07/2025**, a antiga política de "repetitious content" se chama **"inauthentic content"** e passou a dizer explicitamente que cobre conteúdo **repetitivo ou produzido em massa**. A página atual organiza o tema em **quatro blocos** relevantes para nós:

### 1.1 Generic or Repetitive Content ✅
**Permitido:** mesma intro/outro com conteúdo diferente, e séries com personagens recorrentes **em que cada vídeo tem enredo, foco ou conceito distinto**.
**Não monetiza:**
- *"Similar or repetitive content with low educational value, commentary, narratives, or minimal variation across videos"*
- *"Videos where characters are put in the same situation over and over again with the same outcome"*
- *"Image slideshows, templated storylines, or scrolling text with minimal or no narrative, commentary, or educational value"*
- *"AI-generated content made with generic or unoriginal templates giving the impression of mass production without adding the creator's original, authentic insights or perspective"*

**Regra operacional para a rede:**
1. Templates servem para **marca** (intro, lower thirds, paleta, tipografia), **nunca para o enredo**.
2. Cada roteiro precisa de uma **tese ou revelação própria**, verificável no campo `script.unique_insight`, que será obrigatório na Fase 4.
3. O sistema vai calcular **similaridade entre roteiros do mesmo canal** e bloquear acima de um limiar (detalhe na Fase 4).

### 1.2 Reused Content ✅
É avaliado **no nível do canal**: *"monetization may be removed from your entire channel."* Também **não depende de copyright**: *"This policy applies even if you have permission from the original creator."*
**Não monetiza, com impacto direto em nichos populares:**
- *"Content that exclusively features readings of other materials you did not originally create, like text from websites or news feeds"* → **exclui o formato "Reddit stories com TTS"** e notícias lidas sem análise.
- *"Short videos you compiled from other social media websites"* → exclui compilações.
- *"Content uploaded many times by other creators"*.
- *"Songs modified to change the pitch or speed"*.
**Permitido:** clipes para crítica, explicações sobre o material, *"edited footage with audio and visual effects... that demonstrates substantive editing"*, conteúdo em que o criador **"explains how the creator added to the content"**.

→ **Ação:** a seção About de cada canal e a descrição dos vídeos vão explicar o processo editorial (pesquisa, roteiro, ilustração e edição originais). Os revisores leem a seção About.

### 1.3 Unsatisfying or Off-putting Content ✅
**Permitido, e isto é o que legitima o uso de IA:**
- *"Content that expresses your unique creative voice, like using AI to visualize a unique character and narrative you invented"*
- *"Content that utilizes creative tools to assist in delivering a unique, well-researched, or creative narrative, like using AI to edit your video scripts or generate a unique background visual"*
- *"If you use automated tools or templates to help create your content, the final product must still demonstrate your creative vision"*
**Não monetiza:**
- *"Content that repeatedly uses disturbing themes (such as violence or loss) without building a cohesive narrative"* → risco para o nicho de mistério/horror.
- *"...repetitive scenarios of animals in exaggerated distress or peril"* → exclui "AI animal rescue".
- *"...videos that stitch together unrelated or inconsistent AI clips to surprise or shock viewers"*.
- *"...realistic visuals tricking viewers into believing a fake celebrity death or natural disaster has occurred"*.

### 1.4 AI Personas Related to Sensitive Topics ✅ (política nova e muito relevante)
> *"...channels that use AI-generated personas to deliver information on sensitive topics... presents itself as a human expert providing advice to viewers on topics such as health, legal issues, finances, or politics... channels uploading this content will not be allowed to monetize."*

Exemplos oficiais: *AI "doctor"*, *AI podcast hosts offering financial guidance*, *AI personas giving legal advice*.
→ **Ação:** nenhum canal da rede usa **apresentador sintético que se passe por especialista** em saúde, finanças, direito ou política. Canais de negócios, psicologia e biologia trabalham com **narrador-contador de histórias**, não com conselheiro, e **nunca dão recomendações individuais**.

## 2. Diretrizes para anunciantes (ads completos vs. limitados) ✅ (answer/6162278)
Valem para **vídeo, thumbnail, título, descrição e tags**. Pontos críticos para os nossos nichos:
- **Violência:** contexto educacional, documental ou histórico é aceito; foco em sangue ou lesões, não. Corpos em eventos históricos (guerras) são aceitos se **não gráficos** e em contexto educacional.
- **Tragédias:** cobrir tragédias com pouca ou nenhuma exibição de violência é aceito; **descrições altamente gráficas → limitado**.
- **Palavrões:** palavrão moderado ou forte em **título ou thumbnail** limita anúncios. **Regra da rede: zero palavrão em qualquer metadado e no áudio.**
- **Jan/2026:** o YouTube flexibilizou temas controversos *dramatizados ou discutidos de forma não gráfica* (fonte secundária: TechCrunch, 16/01/2026). Abuso infantil e transtornos alimentares continuam restritos.

## 3. Conteúdo "made for kids" ✅
Há princípios de qualidade específicos: *heavily promotional*, *deceptively educational*, *hard to follow*, *strange use of children's characters*… Um foco forte em conteúdo infantil de baixa qualidade leva à suspensão do YPP. Somado ao RPM mais baixo de todos (~US$ 0,33, AIR) e às restrições de recursos, isso **exclui o público infantil** desta rede. Todos os canais serão marcados **"not made for kids"**, com público-alvo de 18 a 45 anos.

## 4. Integridade ✅
É proibido inflar views, inscritos ou engajamento. **Nenhuma** compra de tráfego fora do Google Ads, nenhum "sub4sub" e nenhuma rede de comentários cruzados entre os nossos 10 canais. A promoção cruzada é permitida apenas de forma editorial e transparente: um vídeo citando outro canal da rede.

## 5. Checklist de originalidade (base do gate de QA)
| # | Pergunta | Bloqueia publicação? |
|---|---|---|
| 1 | O roteiro tem uma tese ou revelação que não é só uma lista de fatos copiada? | Sim |
| 2 | O roteiro é original (escrito por nós, não lido de site, Reddit ou notícia)? | Sim |
| 3 | Todos os visuais são próprios, gerados por nós ou licenciados, com registro da licença? | Sim |
| 4 | Similaridade com os últimos 30 roteiros do canal abaixo do limiar? | Sim |
| 5 | Algum visual realista com IA de pessoa, evento ou lugar real? → flag `containsSyntheticMedia` | Sim, se não marcado |
| 6 | Persona sintética dando conselho de saúde, finanças, direito ou política? | Sim |
| 7 | Palavrão, gore ou choque sem narrativa? | Sim |
| 8 | Fontes factuais listadas no `research.sources` do vídeo? | Sim (canais factuais) |
| 9 | Música: faixa licenciada para o canal ou da Audio Library, com registro? | Sim |
