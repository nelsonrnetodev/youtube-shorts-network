"""Render channel configs into human-readable strategy docs.

    python -m core.channels.render_strategy

Writes docs/channel-strategy/<id>.md for every channel plus docs/channel-strategy/README.md.
Docs are GENERATED: edit channels/<id>/config/channel.yaml, then re-run.
"""
from __future__ import annotations

from pathlib import Path

from core.channels.channel_config import ROOT, channel_dirs, load, validate

OUT = ROOT / "docs" / "channel-strategy"
HEADER = "<!-- GENERATED from channels/{id}/config/channel.yaml — do not edit by hand -->\n"


def bullets(items) -> str:
    return "\n".join(f"- {i}" for i in items)


def render(c: dict) -> str:
    a, s = c["aesthetic"], c["sonic"]
    out = [HEADER.format(id=c["id"])]
    name = (f"{c['working_name']} (proposto, aguardando aprovação)" if c.get("working_name") else f"`{c['codename']}`")
    out += [
        f"# {c['id']} — {c['niche']}",
        "",
        f"**Nome:** {name} · **Handle:** {c.get('handle') or 'a verificar (proposta em brand/brand.yaml)'} · **Onda:** {c['wave']} · **Papel:** {c['role']}",
        "",
        "## 1. Posicionamento",
        "| Campo | Definição |",
        "|---|---|",
        f"| Nicho | {c['niche']} |",
        f"| Subnicho | {c['subniche']} |",
        f"| Público-alvo | {c['audience']['primary']} — {', '.join(c['audience']['geo'])} |",
        f"| Proposta de valor | {c['value_proposition']} |",
        f"| Posicionamento | {' '.join(c['positioning'].split())} |",
        f"| Personalidade | {', '.join(c['personality'])} |",
        f"| Tom | {c['tone']} |",
        f"| Diferencial | {' '.join(c['differentiator'].split())} |",
        f"| Potencial de viralização | {c['viral_potential']['score']}/5 — {c['viral_potential']['why']} |",
        f"| Potencial de monetização | {c['monetization_potential']['score']}/5 |",
        "",
        "**Psicografia do público**",
        bullets(c["audience"]["psychographics"]),
        "",
        "**Fontes de receita**",
        bullets(c["monetization_potential"]["streams"]),
        "",
        "**Concorrentes e referências** (números a verificar via API oficial)",
        bullets(
            f"{x['name']}" + (f" ([{x['handle']}](https://www.youtube.com/{x['handle']}))" if x.get("handle") else "")
            for x in c["competitors"]
        ),
        "",
        bullets(c.get("references_format", [])),
        "",
        "## 2. Identidade visual (base para a Fase 3)",
        f"**Estética:** {a['style']}",
        "",
        "| Cor | Hex | Uso |",
        "|---|---|---|",
        *[f"| {p['name']} | `{p['hex']}` | {p['role']} |" for p in a["palette"]],
        "",
        f"- **Tipografia:** display {a['typography']['display']}; texto {a['typography']['text']}",
        f"- **Imagens:** {a['imagery']}",
        f"- **Movimento:** {a['motion']}",
        f"- **Thumbnails:** {a['thumbnail']}",
        f"- **Música:** {s['music']}",
        f"- **Efeitos sonoros:** {s['sfx']}",
        f"- **Assinatura sonora:** {s['signature']}",
        "",
        "## 3. Pilares de conteúdo",
        *[f"{i}. **{p['name']}** — {p['description']}" for i, p in enumerate(c["pillars"], 1)],
        "",
        "## 4. Formatos recorrentes e estrutura de roteiro",
    ]
    for f in c["formats"]:
        out += [
            f"### {f['id']} · {f['name']} ({f['type']}, {f['duration']})",
            " → ".join(f["structure"]),
            "",
        ]
    se = c["story_engine"]
    out += [
        "### Motor de história (todo Short é uma história curta completa)",
        f"- **Protagonista:** {se['protagonist']}",
        f"- **Arco:** {' → '.join(se['arc'])}",
        f"- **Serialização:** {se['serialization']}",
        f"- **Verdade/ficção:** {se['truth']}",
        "",
        "## 5. Modelos de gancho (EN)",
        "| ID | Padrão | Exemplo |",
        "|---|---|---|",
        *[f"| {h['id']} | {h['pattern']} | \"{h['example']}\" |" for h in c["hooks"]],
        "",
        "## 6. 10 ideias iniciais",
        "| # | Título (EN) | Pilar | Formato | Ângulo |",
        "|---|---|---|---|---|",
        *[f"| {i} | {x['title']} | {x['pillar']} | {x['format']} | {x['angle']} |" for i, x in enumerate(c["ideas"], 1)],
        "",
        "## 7. Direção de narração",
        f"- **Voz:** {c['narration']['voice']}",
        f"- **Ritmo:** {c['narration']['pace_wpm']} palavras/min",
        bullets(c["narration"]["direction"]),
        "",
        "## 8. Direção de edição",
        bullets(c["editing"]["rules"]),
        "",
        "## 9. Estratégia de retenção",
        bullets(c["retention"]),
        "",
        "## 10. Estratégia de CTA",
        f"- **Shorts:** {c['cta']['shorts']}",
        f"- **Comunidade:** {c['cta']['community']}",
        "",
        "## 11. Estratégia de crescimento",
        bullets(c["growth"]),
        "",
        "## 12. Cadência",
        f"- **Lançamento:** {c['cadence']['launch']}",
        f"- **Crescimento:** {c['cadence']['grow']}",
        f"- **Escala:** {c['cadence']['scale']}",
        "",
        "## 13. Guardrails de política (bloqueiam publicação)",
        bullets(c["policy_guardrails"]),
        "",
    ]
    return "\n".join(out)


def render_index(cfgs: list[dict]) -> str:
    rows = [
        "<!-- GENERATED — do not edit by hand -->",
        "# Estratégia por canal",
        "",
        "Gerado a partir de `channels/<id>/config/channel.yaml`. Estratégia da rede: [`00-network-strategy.md`](00-network-strategy.md).",
        "",
        "| Canal | Nicho | Papel | Onda | Estética | Formato-assinatura |",
        "|---|---|---|---|---|---|",
    ]
    for c in cfgs:
        rows.append(
            f"| [{c['id']}]({c['id']}.md) | {c['niche']} | {c['role']} | {c['wave']} | {c['aesthetic']['style']} | {c['formats'][0]['name']} |"
        )
    return "\n".join(rows) + "\n"


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    cfgs = []
    for d in channel_dirs():
        cfg = load(d)
        errs = validate(cfg, d.name)
        if errs:
            raise SystemExit("\n".join(errs))
        cfgs.append(cfg)
        (OUT / f"{cfg['id']}.md").write_text(render(cfg), encoding="utf-8")
    (OUT / "README.md").write_text(render_index(cfgs), encoding="utf-8")
    print(f"Rendered {len(cfgs)} channel docs into {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
