# Conectar os 10 canais à API oficial do YouTube (OAuth)

Status: canais criados e conferidos pela API em 16/12/2026. Os 10 tokens foram conferidos pelo auth-check em 16/12/2026: todos OK. Este guia é para o dono da conta Google e não exige terminal.
Fontes oficiais lidas em 16/12/2026:
- Google Cloud Help, "Manage OAuth Clients" (support.google.com/cloud/answer/15549257) e "Manage App Audience" (…/15549945)
- YouTube Data API Overview (developers.google.com/youtube/v3/getting-started)
- OAuth 2.0 Playground (developers.google.com/oauthplayground)

Resultado final: 12 segredos no GitHub (repositório `youtube-shorts-network` → Settings → Secrets and variables → Actions):
`YT_CLIENT_ID`, `YT_CLIENT_SECRET` e um refresh token por canal. Nenhum valor passa pelo chat nem entra no repositório.

## Parte A — projeto e cliente OAuth (uma vez só, ~10 min)

1. Em **console.cloud.google.com**, com a conta Google dos canais, crie um projeto novo, por exemplo `shorts-network`. Use um projeto dedicado (P-19): a cota de 10.000 unidades por dia é por projeto.
2. Em **APIs e serviços → Biblioteca**, ative a **YouTube Data API v3** e a **YouTube Analytics API**.
3. Em **Google Auth Platform → Branding** (console.developers.google.com/auth/branding):
   - Nome do app: `Shorts Network Publisher`
   - E-mail de suporte: o seu
4. Em **Google Auth Platform → Audience**:
   - Tipo de usuário: **External**. Não escolha *Personal*: esse modo só autoriza a conta que criou o app, e os canais são Contas de Marca.
   - Clique em **Publish app**, para o status ficar **In production**. Em *Testing*, o Google expira os tokens em 7 dias.
5. Em **Google Auth Platform → Clients**, clique em **Create client**:
   - Tipo: **Web application**
   - Nome: `playground`
   - Em **Authorized redirect URIs**, adicione exatamente: `https://developers.google.com/oauthplayground`
   - Clique em **Create**. O *client secret* aparece só agora: deixe essa janela aberta.
6. No GitHub, crie os segredos `YT_CLIENT_ID` (o Client ID) e `YT_CLIENT_SECRET` (o Client secret).

O Google avisa que mudanças no cliente podem levar de 5 minutos a algumas horas para valer. Se aparecer `redirect_uri_mismatch`, espere um pouco e tente de novo.

## Parte B — um token por canal (repita 10 vezes, ~2 min cada)

1. Abra **developers.google.com/oauthplayground**.
2. Clique na engrenagem (**OAuth 2.0 Configuration**):
   - Marque **Use your own OAuth credentials** e cole o Client ID e o Client secret.
   - Se as opções aparecerem, deixe *Access type* em **Offline** e *Force prompt* em **Consent Screen**.
3. Em **Step 1**, no campo "Input your own scopes", cole esta linha inteira e clique em **Authorize APIs**:
   ```
   https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube https://www.googleapis.com/auth/yt-analytics.readonly https://www.googleapis.com/auth/yt-analytics-monetary.readonly
   ```
4. Escolha a sua conta e, em seguida, **o canal** (por exemplo, *Astroruler*).
   - O Google vai dizer que o app não foi verificado. Isso é esperado, porque o app é seu: clique em **Avançado → Acessar Shorts Network Publisher** e depois em **Permitir**.
5. Em **Step 2**, clique em **Exchange authorization code for tokens** e copie o **Refresh token**.
6. No GitHub, crie o segredo com o nome da tabela abaixo e cole o token.
7. Para o próximo canal, volte ao passo 3 e escolha o outro canal.

Com os tokens do seu próprio cliente, o Playground não revoga o token em 24 h. Esse prazo vale só para as credenciais padrão do Playground.

| Canal | Handle | ID do canal (conferido) | Nome do segredo |
|---|---|---|---|
| Astroruler | `@astroruler` | `UCyG4MhopR7c4IIvgC3z096Q` | `YT_CH01_SPACE_REFRESH_TOKEN` |
| Three Layer View | `@threelayerview` | `UCVfCjyghdzSZm3gLqtyb8Vw` | `YT_CH02_ENGINEERING_REFRESH_TOKEN` |
| Fork Ledger | `@forkledger` | `UCo_hJ7gxHFvc130s1y8VETQ` | `YT_CH03_BUSINESS_REFRESH_TOKEN` |
| Readiness Meter | `@readinessmeter` | `UC65QW7Ft0HqruWoq5zmtD-A` | `YT_CH04_FUTURETECH_REFRESH_TOKEN` |
| Pivotal Minute | `@pivotalminute` | `UC0C5daEKy8ow9sc4C_mOzIQ` | `YT_CH05_HISTORY_REFRESH_TOKEN` |
| Flavor Molecule | `@flavormolecule` | `UCf5Y1uyg4R7r_HJYcJcFDWQ` | `YT_CH06_FOOD_REFRESH_TOKEN` |
| Pin & Reveal | `@pinandreveal` | `UCREP1JUXHPzrv88PKUt0Y5g` | `YT_CH07_MAPS_REFRESH_TOKEN` |
| Word Wayfarer | `@wordwayfarer` | `UCQf449OoauY5gtm6I3Siafw` | `YT_CH08_WORDS_REFRESH_TOKEN` |
| After Three Twelve | `@afterthreetwelve` | `UCBaiVG-G_0UGicjfq0OJJOA` | `YT_CH09_HORROR_REFRESH_TOKEN` |
| Buggy Brain Lab | `@buggybrainlab` | `UCCziuB8yeHpC09G0Ci1luXQ` | `YT_CH10_PSYCHOLOGY_REFRESH_TOKEN` |

## Parte C — conferência automática

No GitHub, abra **Actions → auth-check → Run workflow**. Para cada canal, o workflow pergunta ao YouTube de qual canal é o token (`channels.list mine=true`, 1 unidade de cota) e compara com o ID da tabela.
- **OK**: o canal está pronto para publicar.
- **MISMATCH**: o token foi gerado no canal errado. Refaça a Parte B para aquele segredo.
- **MISSING**: o segredo ainda não foi criado.

O workflow imprime só os IDs dos canais, nunca um segredo. Localmente, o equivalente é `python -m core.cli auth-check`.
