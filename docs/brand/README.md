# Fase 3 — Branding

> **Status:** proposta para aprovação do dono · **Data:** 2026-12-15 · Decisões: P-14 (nomes), P-15 (sistema de marca)
> Visão geral: [`brand/network-overview.png`](../../brand/network-overview.png)

## 1. Nomes, slogans e handles

| ch01-space | **Starscale** | The universe, in sizes you can feel. | `@starscale` | Cosmic Ruler, Far Measure | [guia](../../channels/ch01-space/brand/guide.pdf) |
| ch02-engineering | **Exploded View** | See inside the things you use every day. | `@explodedview` | Cutaway Club, Three Layers Deep | [guia](../../channels/ch02-engineering/brand/guide.pdf) |
| ch03-business | **The Case Ledger** | One decision. What it cost. What it earned. | `@thecaseledger` | One Decision, Gilt & Onyx | [guia](../../channels/ch03-business/brand/guide.pdf) |
| ch04-futuretech | **Readiness Lab** | How tomorrow's tech works — and how ready it really is. | `@readinesslab` | Not Yet Real, Proto Signal | [guia](../../channels/ch04-futuretech/brand/guide.pdf) |
| ch05-history | **Small Hinges** | Small details. Giant consequences. | `@smallhinges` | Turning Point Archive, The Hinge Files | [guia](../../channels/ch05-history/brand/guide.pdf) |
| ch06-food | **Molecule Kitchen** | Why food does what it does. | `@moleculekitchen` | Inside the Bite, Snack Science Lab | [guia](../../channels/ch06-food/brand/guide.pdf) |
| ch07-maps | **Reveal Atlas** | The world, one map at a time. | `@revealatlas` | One Map Atlas, Red Pin Maps | [guia](../../channels/ch07-maps/brand/guide.pdf) |
| ch08-words | **Root & Route** | Every word is a time machine. | `@rootandroute` | Word Time Machine, Etymon | [guia](../../channels/ch08-words/brand/guide.pdf) |
| ch09-horror | **The 3:12 Archive** | Original horror, recovered after midnight. | `@the312archive` | Marrow Lake Tapes, Static & Bone | [guia](../../channels/ch09-horror/brand/guide.pdf) |
| ch10-psychology | **Brain Bug Lab** | One real experiment — and what it says about you. | `@brainbuglab` | Did It Replicate?, Tiny Mind Lab | [guia](../../channels/ch10-psychology/brand/guide.pdf) |

⚠️ **Nada disto foi verificado ainda:**
- **Handles:** a disponibilidade depende da chave da YouTube Data API. Com ela, `python core/brand/check_handles.py --proxy-key` (ou `YOUTUBE_API_KEY=...`) mostra quais já pertencem a algum canal. A palavra final é a reivindicação do handle no YouTube Studio.
- **Marca registrada:** pesquisar cada nome no USPTO e no EUIPO antes de tornar o nome público. Os sites não estão acessíveis deste ambiente.
- Cada `channels/<id>/brand/brand.yaml` traz o raciocínio do nome e duas alternativas.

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
- **Um símbolo por canal, ligado ao formato:** a régua cósmica (Starscale), a vista explodida em 3 camadas (Exploded View), a bifurcação de decisão (The Case Ledger), o medidor de prontidão (Readiness Lab), a dobradiça com selo (Small Hinges), a molécula-mascote (Molecule Kitchen), o globo com alfinete (Reveal Atlas), o "&", que tem a própria história de origem (Root & Route), o carimbo de tempo 3:12 (The 3:12 Archive) e o cérebro com antenas (Brain Bug Lab).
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
2. Checagem dos handles (precisa da chave da API) e reserva no YouTube Studio.
3. Busca de marca registrada (USPTO/EUIPO).
4. Assinatura sonora de cada canal (Fase 3b: precisa de compositor ou de biblioteca licenciada; não dá para gerar daqui).
