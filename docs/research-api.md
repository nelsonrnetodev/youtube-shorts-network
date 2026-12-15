# Pesquisa com a YouTube Data API (P-13)

> **Data:** 2026-12-15 · **Status:** aguardando a chave · Decisões: D-05, P-13

## 1. O que já existe no `canalyoutube`

| Item | O que encontrei |
|---|---|
| Projeto Google Cloud | O projeto do canal O Mundo em 30s (passo 1 de `docs/CONFIGURACAO_YOUTUBE.md` daquele repositório) |
| Credencial | OAuth: `YT_CLIENT_ID`, `YT_CLIENT_SECRET` e `YT_REFRESH_TOKEN` |
| Onde fica | **Secrets do GitHub Actions** do repositório `canalyoutube`. Os workflows (`metricas.yml`, `diagnostico.yml`, `publicar.yml` e outros) passam esses valores como variáveis de ambiente |
| Escopos | `youtube.upload`, `youtube` e `yt-analytics.readonly` |
| Neste ambiente | Nenhuma das variáveis existe e o proxy não injeta chave: uma chamada sem chave volta `403 PERMISSION_DENIED` |

**Conclusão:** o **projeto** pode ser reaproveitado para pesquisa, mas a **credencial OAuth não**:
- O GitHub nunca devolve o valor de um secret, nem pela API. Daqui não há como ler esses valores.
- O refresh token é a "chave" do canal O Mundo em 30s, com permissão de upload. Para pesquisa basta ler dados públicos, e misturar as duas coisas aumentaria o risco sem nenhum ganho.

## 2. Caminho recomendado: uma chave de API só de leitura, no mesmo projeto

1. No Google Cloud Console, abra o **mesmo projeto** do `canalyoutube`.
2. Vá em **APIs e serviços → Credenciais → Criar credenciais → Chave de API**.
3. Clique em **Restringir chave** e, em *Restrições de API*, marque **somente YouTube Data API v3**.
4. Guarde a chave **no formulário seguro que o Claude abre** (segredo de rede do ambiente). **Nunca cole a chave no chat.**
   - Host: `youtube.googleapis.com`
   - Cabeçalho: `X-goog-api-key`, sem prefixo
5. Pronto. Os scripts rodam com `--proxy-key`.

**Por que o host `youtube.googleapis.com` e não `www.googleapis.com`:** os scripts do `canalyoutube` usam `www.googleapis.com` com OAuth. Guardando a chave só para `youtube.googleapis.com` (que serve a mesma API), ela nunca entra nas chamadas de upload e analytics do outro projeto.

**Cota:** a cota padrão é de 10.000 unidades por dia por projeto, dividida com as leituras do `canalyoutube`. Os uploads têm uma cota separada. Uma rodada completa de pesquisa gasta cerca de 2.100 unidades:

| Script | O que faz | Custo aproximado |
|---|---|---|
| `core/research/verify_channels.py --proxy-key` | Números oficiais dos 16 canais de referência (inscritos, views, ritmo e duração dos uploads recentes) | ~3–5 unidades por canal, cerca de 80 no total |
| `core/research/discover_shorts.py --proxy-key` | Shorts mais vistos dos últimos 180 dias para 2 buscas por canal (`research/discovery_queries.yaml`), com duração, views, likes e comentários | 100 por busca, cerca de 2.020 para 20 buscas |

A saída vai para `research/verified/` e é **dado observado** ✅, que substitui os números de rastreadores de terceiros 📊 nos documentos da Fase 1.

## 3. Limites honestos
- A Data API dá **números públicos**: views (incluem co-views desde 16/11/2026), likes, comentários, duração e data. **Não** dá retenção, "viewed vs. swiped" nem receita de canais de terceiros. Isso só existe na Analytics API dos **nossos** canais, depois do lançamento.
- `search.list` com `videoDuration=short` devolve vídeos com menos de 4 minutos. O script descarta os que têm mais de 180 s, mas duração é só um indicador: não prova que o vídeo é um Short.
- Os resultados servem para estudar **padrões** (gancho, arco, duração, serialização), nunca para copiar títulos, roteiros ou visuais (regra 5).

## 4. Alternativa (se preferir não criar uma chave)
Um workflow de pesquisa **dentro do `canalyoutube`**, usando os secrets OAuth que já existem, gravaria os resultados num commit. Funciona, mas mistura os dois projetos e exige alterar o outro repositório. Por isso não é o caminho recomendado.
