# Custos reais de produção (medidos em 2026-12-18)

| Item | Custo medido | Base da medição |
|---|---|---|
| Narração (OpenRouter, ElevenLabs Eleven v4) | **US$ 0,056 por Short** | média de 703 caracteres × US$ 0,00008 por caractere (21 takes em `state/narration`) |
| Re-render de um Short já narrado | **US$ 0,00** | o take fica em cache por texto + voz; os 19 re-renders de 18/12 custaram US$ 0,04 (1 take novo) |
| Render (GitHub Actions) | 160 s em 4 núcleos; ~5–6 min no runner de 2 núcleos | render local de 18/12 (ch01, 36 s de vídeo) |
| Pesquisa + roteiro (OpenAI, 07:30) | teto de **US$ 0,60 por dia** (≈ US$ 0,03 por Short) | `agents.openai.budget_usd`; ainda não medido: o segredo `OPENAI_API_KEY` não existe no GitHub |
| Revisão (Claude, 08:30) | sem cobrança por token | sessão agendada do plano Claude |
| Upload, métricas (YouTube APIs) | US$ 0,00 | cota gratuita |
| Minutos do Actions | repositório **privado**: acima da franquia do plano, cerca de US$ 0,006–0,008 por minuto | ~20 Shorts × 6 min + 5 min de preparo ≈ 125 min/dia ≈ 3.750 min/mês |

**Por Short, na rotina de 20 por dia:** cerca de US$ 0,06 (narração) + US$ 0,03 (OpenAI) + US$ 0,02–0,05
(minutos do Actions acima da franquia) ≈ **US$ 0,11–0,14**. Por mês (600 Shorts): cerca de US$ 34 de narração,
US$ 18 de OpenAI e US$ 10–14 de Actions.

## Saldo
O saldo do OpenRouter era de **US$ 2,42** em 16/12. A narração para quando o saldo ficaria abaixo da reserva
(US$ 0,50), então o saldo atual cobre cerca de **1 dia e meio** de produção (20 Shorts ≈ US$ 1,12 por dia).
Recarregue o OpenRouter antes de 20/12, ou ative a recarga automática.

## Economias já em vigor
1. Narração em cache: refazer imagem, direção ou correção visual nunca paga voz de novo.
2. Preflight do filme no Chromium **antes** de comprar a narração (P-32): um filme quebrado não gasta nada.
3. Teto diário de narração (US$ 1,30) e de renders (22), e no máximo 2 Shorts novos por canal por rodada
   (`agents.max_new_per_channel`): um dia de "recuperar atraso" não esvazia o saldo.
4. Sem busca web paga na pesquisa (`web_search: false`); as páginas são baixadas pelo código.

## Economias adicionais possíveis (decisão do dono)
1. **Pular a etapa OpenAI** e deixar a sessão Claude das 08:30 pesquisar e escrever (o caminho B, já pronto no
   agendamento): economiza cerca de US$ 18/mês, mas consome mais uso do plano Claude e deixa a sessão mais longa.
2. **Runner próprio** (um computador ligado com o runner do GitHub): zera os minutos do Actions (US$ 10–14/mês).
3. **Voz mais barata** só nos canais que perderem no placar de 30 dias (Eleven v4 é a mais cara da lista);
   não vale trocar nos vencedores.
4. Não vale tornar o repositório público para ganhar minutos grátis: ele guarda roteiros, estado e estratégia.
