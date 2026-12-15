# Fase 3 — Branding

> **Status:** proposta para aprovação do dono · **Data:** 2026-12-15 · Decisões: P-16 (nomes verificados, substitui P-14), P-15 (sistema de marca)
> Visão geral: [`brand/network-overview.png`](../../brand/network-overview.png)

## 1. Nomes, slogans e handles

| Canal | Nome | Slogan | Handle | Alternativas | Primeira proposta (descartada) | Guia |
|---|---|---|---|---|---|---|
| ch01-space | **Astroruler** | The universe, in sizes you can feel. | `@astroruler` ✅ | Span of Light, Far Measure | ~~Starscale~~ | [guia](../../channels/ch01-space/brand/guide.pdf) |
| ch02-engineering | **Three Layer View** | See inside the things you use every day. | `@threelayerview` ✅ | Exploder Lab, Part by Part Lab | ~~Exploded View~~ | [guia](../../channels/ch02-engineering/brand/guide.pdf) |
| ch03-business | **Fork Ledger** | One decision. What it cost. What it earned. | `@forkledger` ✅ | Decision Desk, One Call Ledger | ~~The Case Ledger~~ | [guia](../../channels/ch03-business/brand/guide.pdf) |
| ch04-futuretech | **Readiness Meter** | How tomorrow's tech works — and how ready it really is. | `@readinessmeter` ✅ | How Ready Is It, Prototype Meter | ~~Readiness Lab~~ | [guia](../../channels/ch04-futuretech/brand/guide.pdf) |
| ch05-history | **Pivotal Minute** | Small details. Giant consequences. | `@pivotalminute` ✅ | Big Doors History, Turning Point Minute | ~~Small Hinges~~ | [guia](../../channels/ch05-history/brand/guide.pdf) |
| ch06-food | **Flavor Molecule** | Why food does what it does. | `@flavormolecule` ✅ | Flavor Molecule Lab, Bite of Science | ~~Molecule Kitchen~~ | [guia](../../channels/ch06-food/brand/guide.pdf) |
| ch07-maps | **Pin & Reveal** | The world, one map at a time. | `@pinandreveal` ✅ | Pin Reveal Maps, Pin & Reveal Atlas | ~~Reveal Atlas~~ | [guia](../../channels/ch07-maps/brand/guide.pdf) |
| ch08-words | **Word Wayfarer** | Every word is a time machine. | `@wordwayfarer` ✅ | The Word Route, Word Origin Trail | ~~Root & Route~~ | [guia](../../channels/ch08-words/brand/guide.pdf) |
| ch09-horror | **After Three Twelve** | Original horror, recovered after midnight. | `@afterthreetwelve` ✅ | Marrow Lake Tapes, Marrow Lake Archive | ~~The 3:12 Archive~~ | [guia](../../channels/ch09-horror/brand/guide.pdf) |
| ch10-psychology | **Buggy Brain Lab** | One real experiment — and what it says about you. | `@buggybrainlab` ✅ | Mind Bug Minute, The Bias Bug | ~~Brain Bug Lab~~ | [guia](../../channels/ch10-psychology/brand/guide.pdf) |

✅ **Verificado em 2026-12-15 pela YouTube Data API:** nenhum canal usa o handle preferido e a busca não achou canal com o mesmo nome. A primeira rodada de nomes colidia com canais existentes; alguns eram ativos no mesmo nicho, como "Reveal Atlas", um canal de mapas com 56 vídeos, e "Small Hinges", existente desde 2014. Os dados estão em `research/verified/handles_2026-12-15.json` e `name_search_2026-12-15.json`.

⚠️ **Ainda falta:**
- A palavra final sobre o handle é a reivindicação no YouTube Studio: o YouTube pode reservar ou recusar um handle livre na API. Os handles alternativos estavam livres, mas o nome deles não foi buscado.
- Pesquisar marca registrada no USPTO e no EUIPO antes de tornar os nomes públicos.

## 2. Arquivos por canal (`channels/<id>/brand/`)

| Arquivo | Uso | Especificação |
|---|---|---|
| `avatar.png` | Foto do canal | 800 × 800; símbolo dentro do recorte circular |
| `banner.jpg` | Banner do canal | 2560 × 1440, < 6 MB; logo e slogan dentro da área segura de 1546 × 423 (visível em todos os aparelhos) |
| `watermark.png` | Marca-d'água de vídeo | 150 × 150, PNG transparente, uma cor |
| `shorts-title-card.jpg` | Modelo de card de título do Short | 1080 × 1920; topo e base livres para a interface dos Shorts |
| `logo-mark.svg` / `.png` | Símbolo | SVG sem dependência de fonte (texto em contornos); PNG 1024 px transparente |
| `logo-horizontal.svg` / `.png` | Símbolo + nome, cores da marca | Fundo transparente |
| `logo-horizontal-alt.svg` / `.png` | Versão de uma cor para o fundo de contraste | Fundo transparente |
| `logo-on-brand.png` | Prévia do logo sobre o fundo da marca | 1600 × 600 |
| `guide.pdf` | Guia de identidade visual | 6 páginas: capa, logo, cores, tipografia, aplicações, regras |

As medidas seguem a Central de Ajuda do YouTube para imagem do canal, banner e marca-d'água. Vale reconferir os limites no momento do upload, porque o YouTube muda essas telas com frequência.

## 3. Princípios do sistema
- **Um símbolo por canal, ligado ao formato:** a régua cósmica (Astroruler), a vista em 3 camadas (Three Layer View), a bifurcação de decisão (Fork Ledger), o medidor de prontidão (Readiness Meter), a dobradiça com selo (Pivotal Minute), a molécula-mascote (Flavor Molecule), o globo com alfinete (Pin & Reveal), o "&" com sua rota (Word Wayfarer), o carimbo de tempo 3:12 (After Three Twelve) e o cérebro com antenas (Buggy Brain Lab).
- **Só a paleta do canal:** a da Fase 2, uma cor de destaque por canal.
- **Tipografia livre:** todas as fontes são SIL OFL 1.1, menos Special Elite (Apache 2.0). Lista em [`brand/FONTS.md`](../../brand/FONTS.md).
- **Tudo original:** nenhum logo, personagem ou elemento visual de outro criador. Nada de imagem de banco nos logos.

## 4. Como regenerar
```bash
pip install -r requirements.txt
python core/brand/fetch_fonts.py     # baixa as fontes da Google Fonts API (não vão para o git)
python core/brand/build.py           # gera todos os arquivos dos 10 canais
python -m pytest -q                  # confere tamanhos, limites de upload, SVGs e guias
```
Os símbolos estão em `core/brand/identities.py` e os layouts em `core/brand/build.py`. Para mudar um nome ou slogan, edite `channels/<id>/brand/brand.yaml` e rode o build.

## 5. Pendências antes de publicar
1. Aprovação dos nomes pelo dono (ou escolha das alternativas).
2. Reserva dos handles no YouTube Studio (a checagem pela API já foi feita).
3. Busca de marca registrada (USPTO/EUIPO).
4. Assinatura sonora de cada canal (Fase 3b: precisa de compositor ou de biblioteca licenciada; não dá para gerar daqui).
