"""The three agents of a channel's daily run (P-26, P-30): researcher, writer, reviewer.

Research and writing run on the OpenAI API (openai_drafts.py); the reviewer is Claude. Each gets a fixed brief built from the
channel's own config (niche, audience, tone, pillars, formats, hooks, guardrails) and the network
rules (`python -m core.cli agents brief`). Answers are JSON. Rules the code can check are checked
by code (sources.py, validate()); the reviewer judges the rest.
"""
from __future__ import annotations

import json
import re

from core.agents import retention, variety
from core.production.motion import explainer, film_catalog
from core.production.motion import story as story_film

NETWORK_RULES = """Network rules (non-negotiable):
- Everything published is in English.
- Never invent facts, statistics, quotes, dates or sources. Every factual statement must come from the verified facts you are given.
- Original work only: never copy or closely paraphrase another creator's video, script, title or story. Patterns are fine, content is not.
- No clickbait that the video does not deliver; the title must be true to the video.
- No medical, financial, legal or political advice. No gore, no profanity, no sexual content, nothing aimed at children.
- No real person depicted saying or doing something they did not. Living private people are never the subject.
- Disputed topics use neutral wording and say what is uncertain.
- One clear idea per Short; a viewer should learn or feel one specific thing.
- No links, URLs or website addresses in the title, description or tags: a source is cited by name only."""

# Icons the writer may use (Lucide names). Filtered against the installed set at runtime.
ICON_CHOICES = """sun moon star sparkles rocket satellite orbit telescope earth globe globe-2 map map-pin compass mountain
waves droplet flame snowflake cloud cloud-rain wind zap atom flask-conical microscope dna brain eye heart
lightbulb cpu bot battery-charging plug wifi radio radar smartphone monitor gauge settings cog wrench hammer
ruler scale timer clock hourglass calendar history book-open scroll landmark castle crown sword shield flag
anchor ship plane car train-front bike footprints building building-2 factory house store warehouse
coins dollar-sign banknote piggy-bank chart-line chart-column trending-up trending-down briefcase handshake
users user baby graduation-cap school apple carrot cookie egg fish pizza soup wheat grape cherry candy
coffee wine milk utensils chef-hat leaf tree-pine flower sprout bug bird cat dog rabbit turtle
music mic headphones message-circle quote languages type pen-tool feather text book key lock door-open
skull ghost moon-star candle phone-call phone-missed tv video cassette-tape film camera radio-tower siren
footprints search fingerprint puzzle target trophy medal award gem diamond package gift"""


def icon_choices() -> list[str]:
    names = []
    for n in ICON_CHOICES.split():
        if explainer.has_icon(n) and n not in names:
            names.append(n)
    return names


def brief(cfg: dict, brand: dict) -> str:
    keep = {k: cfg.get(k) for k in ("niche", "subniche", "audience", "value_proposition", "positioning", "personality",
                                     "tone", "differentiator", "pillars", "formats", "hooks", "story_engine", "narration",
                                     "retention", "policy_guardrails")}
    return (f"Channel: {brand.get('name')} ({cfg['id']}), tagline: {brand.get('tagline')}\n"
            f"Channel config (JSON):\n{json.dumps(keep, ensure_ascii=False)}")


MAX_NEW_PROPS = 3           # new drawings the developer codes for one video (P-35)
PROTAGONIST = "Ezra Vale"   # the recurring narrator of the horror channel (owner request 2026-12-16)


def fiction(cfg: dict) -> bool:
    """Only the horror channel tells fiction (its niche says so); "Nonfiction" elsewhere must not match."""
    return bool(re.search(r"(?<!non)(?<!non-)\bfiction\b", str(cfg.get("niche", "")).lower()))


# ---------------------------------------------------------------- researcher

def researcher_prompt(cfg: dict, brand: dict, recent: list[str], signals: list[str], n: int, today: str) -> tuple[str, str]:
    system = ("You are the research lead of an original YouTube Shorts channel. You find topics that this channel's "
              "audience will love and you back every fact with a source page that you actually read.\n\n" + NETWORK_RULES)
    if fiction(cfg):
        user = f"""{brief(cfg, brand)}

Today is {today}. Propose {n} premises for ORIGINAL one-minute horror stories for this channel.
- Use the channel's pillars and formats F2-F5 (standalone stories, no multi-episode series).
- Every story is lived and told by the channel's recurring narrator (story_engine.protagonist): a new place
  and night shift each time, the same man. Viewers come back for him.
- Pick premises the film can SHOW with its shots: night places (hallway, stairs, room, door, forest, road,
  house, window, desk, shelves, platform), a note or list of rules, a clock, one found object (tag, bag,
  photo, key, letter, box, mirror, candle, phone), a phone message.
- Every premise must be new: not an existing creepypasta, franchise, film, game, SCP, Backrooms or known urban legend
  character. Public-domain folklore may inspire a setting only if retold in a new story of our own.
- Avoid premises close to these recent titles of ours: {json.dumps(recent[:60])}
{props_rules(cfg)}

Reply with JSON only:
{{"topics": [{{"working_title": "...", "pillar": "...", "format": "F2", "hook": "H1", "premise": "2-3 sentences",
  "wrong_detail": "the small detail that is off", "twist": "the ending that recontextualizes the start",
  "why_it_works": "...", "props": [{{"id": "...", "new": false, "what": "...", "look": "...", "moves": "..."}}]}}]}}"""
        return system, user
    user = f"""{brief(cfg, brand)}

Today is {today}. Find {n} strong topics for this channel's Shorts, each built on facts from reliable pages.
- Prefer primary and official sources (government agencies, space agencies, museums, universities, peer-reviewed
  journals, official company filings) and major reference works. Never social media, video sites, forums or content farms, nor merriam-webster.com (it refuses the fact-check downloads).
- For each topic give 4 to 6 facts (at least 3 must survive the page check). Each fact: a short claim, the exact URL of the page, and a VERBATIM quote of
  20-300 characters copied from that page that proves the claim (it will be checked against the page text, so copy it
  exactly, including numbers). Numbers in the claim must appear in the quote.
- Topics must fit the channel's pillars and formats and deliver its value proposition.
- Do not repeat or closely resemble these recent titles of ours: {json.dumps(recent[:60])}
- What is doing well in the niche right now (titles from other channels, for PATTERNS only; never copy a topic's
  angle, title or script): {json.dumps(signals[:15])}

Reply with JSON only:
{{"topics": [{{"working_title": "...", "pillar": "...", "format": "F1", "hook": "H1", "angle": "the surprising idea in one sentence",
  "why_it_works": "...", "facts": [{{"id": "f1", "claim": "...", "source_url": "https://...", "quote": "..."}}]}}]}}"""
    return system, user


def props_rules(cfg: dict) -> str:
    """What the researcher must hand over for the drawings (P-35): the props each topic needs."""
    api = film_catalog.PROP_API.get(cfg["id"])
    if not api:
        return ""
    return (f"""- Visuals: for each topic list 2 to 5 "props", the concrete things the video must SHOW (objects, machines,
  buildings, creatures, food...). The channel already draws: {", ".join(film_catalog.library(cfg["id"]))}.
  Reuse one of those ids whenever it fits. Otherwise invent a new id (lowercase-hyphen, e.g. "oil-lamp") and
  describe it so a motion designer can draw it in the channel's style without seeing a picture: "look" = the
  silhouette, proportions and main parts in 1-2 sentences; "moves" = what moves or changes on screen. At most 2
  new ids per topic. Never a logo, a brand mark, a real person's face or anything with written text on it.""")


def scout_prompt(cfg: dict, brand: dict, recent: list[str], signals: list[str], n: int, today: str,
                 web_search: bool = False) -> tuple[str, str]:
    """Step 1 of the OpenAI research (P-30): topics and the pages that hold their facts. The facts
    themselves are copied later from the pages the code downloads, so a page that does not exist
    or does not say it simply yields no fact."""
    system = ("You are the research lead of an original YouTube Shorts channel. You pick topics this channel's "
              "audience will love and you know where the facts are published.\n\n" + NETWORK_RULES)
    how = ("Search the web to find the pages." if web_search else
           "Give pages you are confident exist at that exact URL. The pages will be downloaded; a wrong URL just loses the topic.")
    user = f"""{brief(cfg, brand)}

Today is {today}. Propose {n} strong topics for this channel's Shorts.
- For each topic, 2 to 4 source pages that state its key facts. Prefer primary and official sources (government
  agencies, space agencies, museums, universities, journals, official company pages); an English Wikipedia article
  (https://en.wikipedia.org/wiki/Title) is a fine fallback. Never social media, video sites, forums or content farms.
  {how}
- Topics must fit the channel's pillars and formats and deliver its value proposition.
{props_rules(cfg)}
- Do not repeat or closely resemble these recent titles of ours: {json.dumps(recent[:60])}
- What is doing well in the niche right now (titles from other channels, for PATTERNS only; never copy a topic's
  angle, title or script): {json.dumps(signals[:15])}

Reply with JSON only:
{{"topics": [{{"working_title": "...", "pillar": "...", "format": "F1", "hook": "H1", "angle": "the surprising idea in one sentence",
  "why_it_works": "...", "sources": ["https://...", "https://..."], "props": [{{"id": "...", "new": false, "what": "...", "look": "...", "moves": "..."}}]}}]}}"""
    return system, user


def facts_prompt(cfg: dict, topic: dict, pages: dict[str, str]) -> tuple[str, str]:
    """Step 2: facts copied from the downloaded page text (checked by code against that text)."""
    system = ("You are a fact checker. You copy facts from the page texts you are given, word for word, and never add "
              "anything that is not written there.\n\n" + NETWORK_RULES)
    body = "\n\n".join(f"PAGE {u}\n{x}" for u, x in pages.items())
    user = f"""Topic: {json.dumps({k: topic.get(k) for k in ('working_title', 'angle', 'format')}, ensure_ascii=False)}

From the page texts below ONLY, give 4 to 6 facts that this Short needs. Each fact: a short claim, the page URL, and
a quote of 20-300 characters copied character for character from that page's text that proves the claim. Every number
in the claim must be in the quote. If the pages do not support the topic, return fewer facts; never fill in from memory.

{body}

Reply with JSON only:
{{"facts": [{{"claim": "...", "source_url": "https://...", "quote": "..."}}]}}"""
    return system, user


# ---------------------------------------------------------------- writer

SCENE_HELP = """Scene directions (one per scene, exactly this syntax; the narration of the scene follows it):
  [hook: Headline of 2-5 words ; icon=NAME]            first scene, always
  [icon: NAME | Short label of 1-5 words ; also=NAME,NAME]
  [number: 1,300,000 | what the number counts ; prefix=$ ; suffix=%]   the value must be a verified number
  [compare: Label A | value A | Label B | value B ; unit=km]           values must be verified numbers
  [steps: Item one | Item two | Item three]            2-4 items of 1-4 words
  [date: 1912 | what happened]                         a year or short date
  [quote: Words on screen | who said or wrote it]      only verbatim quotes from the facts (or story lines for fiction)
  [reveal: Payoff in 2-5 words ; icon=NAME]            last scene, always
NAME must be one of: {icons}"""


def film(cfg: dict) -> bool:
    """The channel has its own film language (P-31): its own shots instead of the shared explainer scenes."""
    return film_catalog.has_kit(cfg["id"])


def scene_rules(cfg: dict) -> tuple[str, str, str]:
    """(scene order rule, what the picture is, the scene list) for the writer and the reviewer."""
    if film(cfg):
        ch, close = cfg["id"], " or ".join(f"[{k}: ...]" for k in film_catalog.closings(cfg["id"]))
        order = (f"Scene 1 is the hook: open on the most striking shot for the first sentence. The story ends on a {close} "
                 f"shot (the payoff), and after it comes the [{film_catalog.FOLLOW}: ...] scene. Never use the same shot kind twice in a row "
                 "unless the picture changes completely")
        look = (f"The video is drawn in code in this channel's own film language: {film_catalog.LOOK[ch]}. Each shot is a "
                "moving scene, not a slide: choose the shot that SHOWS the action of the sentence, and keep on-screen text to "
                "a few words (the narration carries the explanation). There are NO photos, real footage or third-party "
                "images. Never say \"this image\", \"this photo\", \"look at this\"")
        help_ = ("Shot directions (one per scene, exactly this syntax `[kind: arg | arg ; key=value]`, never \"=\" inside an "
                 "argument; the narration of the scene follows it). Kinds of this channel:\n" + film_catalog.help_text(ch))
        api = film_catalog.PROP_API.get(ch)
        if api:
            help_ += (f"\nProps: the topic's \"props\" are the things this video shows. Put a prop's id in `{api['key']}=` of the "
                      f"shots that show it ({api['shots']}). Use only ids from the topic's props or from what the channel already "
                      f"draws ({', '.join(film_catalog.library(ch))}); a new id is drawn by the developer before the review.")
        return order, look, help_
    return ("Scene 1 is a hook scene, the last is a reveal scene",
            "The video is motion graphics made in code: icons, numbers, type, bars and steps. There are NO photos, footage, maps\n"
            "  or third-party images, whatever the channel brief says about imagery. Never say \"this image\", \"this photo\",\n"
            "  \"look at this\"; describe things in words, and let the scene types show them",
            SCENE_HELP.format(icons=", ".join(icon_choices())))


def writer_prompt(cfg: dict, brand: dict, topic: dict, words: tuple[int, int], feedback: list[str] | None,
                  previous: dict | None) -> tuple[str, str]:
    is_fic = fiction(cfg)
    order, look, scene_help = scene_rules(cfg)
    system = ("You are the head writer of an original YouTube Shorts channel. You write narration that sounds great read "
              "aloud by one narrator, and you direct the on-screen motion graphics scene by scene.\n\n" + NETWORK_RULES)
    facts = "" if is_fic else ("Verified facts (the ONLY facts you may state; cite their ids):\n" +
                               json.dumps([{k: f[k] for k in ("id", "claim", "quote", "source_url")} for f in topic["facts"]],
                                          ensure_ascii=False))
    opening_json = '"question": "...", "answer": "...", "talk": "...", "shape": "...", "opening": {"kind": "...", "text": "..."}, ' if film(cfg) else ""
    fix = ""
    if feedback:
        fix = ("\n\nThe reviewer sent the previous draft back. Fix every point, keep what worked:\n- " + "\n- ".join(feedback) +
               "\nPrevious draft:\n" + json.dumps(previous, ensure_ascii=False))
    user = f"""{brief(cfg, brand)}

Topic (from the researcher): {json.dumps({k: v for k, v in topic.items() if k != 'facts'}, ensure_ascii=False)}
{facts}

Write one Short.
- Narration: {words[0]}-{words[1]} words in total, in the channel's tone and narration direction. First sentence is the hook
  (use the channel hook template named in "hook"). Short spoken sentences. Write numbers as digits ("1.3 million", "109").
  End with a line that pays off the hook{'. Never say "this is fiction" or "true story": the description labels it and the film closes on the channel end title' if is_fic else ''}.
- {"7 to 10" if film(cfg) else "5 to 8"} scenes. {order}. Pick the scene type that SHOWS what the narration
  says at that moment. Every on-screen word or number must also be spoken in that scene's narration.
- {'No facts are needed: it is an original story. No real people, brands or places presented as real events.' + chr(10) + '  The narrator is ' + PROTAGONIST + ', in first person. He says his own name at least once, and wherever the story shows or speaks his name (a tag, a note, a voice, a message) it is written ' + PROTAGONIST + ', never "my name".' if is_fic else 'Every factual sentence must be supported by the verified facts; list the fact ids you used.'}
- Title: under 70 characters, curiosity without deceit, no hashtags, no all-caps words.
- Description: 1-2 sentences in English describing the video. Credit nothing: there is no third-party material.
- {look}.
- Every number of 10 or more (or with decimals) that you show or say must appear in a verified fact, as written there
  or rounded. Do not compute new figures (ratios, "26 times", differences): unverifiable arithmetic is not allowed.

{scene_help}
{chr(10) + variety.prompt(cfg, variety.past(cfg["id"])) + chr(10) if film(cfg) else ""}
Reply with JSON only:
{{"title": "...", {opening_json}"format": "{topic.get('format', 'F1')}", "hook": "{topic.get('hook', 'H1')}", "pillar": "...",
  "unique_insight": "the one idea only this video has, in one sentence of 8+ words",
  "description": "1-2 sentences, NO links, URLs or website addresses (sources are added by name later)", "tags": ["...", "..."], "fact_ids": ["f1"],
  "scenes": [{{"direction": "[{'kind' if film(cfg) else 'hook'}: ...]", "narration": "..."}}]}}{fix}"""
    return system, user


# ---------------------------------------------------------------- reviewer

def reviewer_prompt(cfg: dict, brand: dict, topic: dict, draft: dict, problems: list[str]) -> tuple[str, str]:
    is_fic = fiction(cfg)
    system = ("You are the strict final reviewer of an original YouTube Shorts channel. Nothing is published unless you "
              "pass it. You protect the audience, the channel's identity and its eligibility for monetization.\n\n" + NETWORK_RULES)
    facts = "Fiction: there are no facts to check; check originality instead (no existing story, franchise or legend copied)." \
        if is_fic else "Verified facts:\n" + json.dumps(topic["facts"], ensure_ascii=False)
    user = f"""{brief(cfg, brand)}

{facts}

{scene_rules(cfg)[2] if film(cfg) else ""}

{variety.prompt(cfg, variety.past(cfg["id"], skip_title=str(draft.get("title", "")))) if film(cfg) else ""}

Draft (JSON): {json.dumps(draft, ensure_ascii=False)}
Problems found by the automatic checks: {json.dumps(problems)}

Score each 1-10 and decide:
- accuracy: every factual statement is supported by the verified facts (fiction: nothing presented as a real event)
- originality: our own angle and words, not a copy of a known video or story; not mass-produced filler
- hook: the first sentence makes this audience stay
- clarity: one idea, easy to follow when heard once; numbers make sense
- brand_fit: tone, pillar, format and value proposition of THIS channel
- policy: YouTube policies and the network rules (title true to the video, no advice, no gore/profanity)
- visuals: each scene direction shows what is being said at that moment; on-screen words are spoken; shots vary and
  tell the story with action, not slides of text
- retention: watch it as a stranger with a thumb on the screen. In "watch", for 3, 8, 15 and 25 seconds and the end, say what that
  viewer is waiting for at that moment, in one line. If at any of them the honest answer is "nothing" or "they already know",
  it scores below 7. Then answer its "talk" line yourself: if you would not bother, or everybody would say the same, write a better one.
  The film must also be clearly different from the channel's last ones
You are also the editor, and there is no second round (P-30). Accuracy fixes are small edits. For retention, fix it yourself with a free hand:
rewrite the narration from the first word, drop facts, reorder scenes, change shots, title, opening, question and answer until you
would stay to the end yourself, using only the verified facts. Rewrite whenever the draft reads like an encyclopedia entry or gives the
answer away early; most first drafts do. Every problem that starts with "too similar:" or "loses viewers:" must be gone. Score the FIXED draft. Never add a fact,
a number or a source that is not in the verified facts. Verdict "pass" if the fixed draft is ready to publish;
"reject" if it needs something the facts do not give or the topic itself is wrong.

Reply with JSON only (with "draft": the full fixed draft, the same JSON shape as above, or null if unchanged):
{{"verdict": "pass|reject", "scores": {{"accuracy": 0, "originality": 0, "hook": 0, "clarity": 0, "brand_fit": 0,
  "policy": 0, "visuals": 0, "retention": 0}}, "watch": {{"3": "...", "8": "...", "15": "...", "25": "...", "end": "..."}}, "issues": ["..."], "edits": ["what you changed"], "draft": null}}"""
    return system, user


PASS_MIN = {"accuracy": 8, "policy": 9, "originality": 7, "hook": 7, "clarity": 7, "brand_fit": 7, "visuals": 7, "retention": 7}


def passes(review: dict) -> bool:
    sc = review.get("scores") or {}
    return review.get("verdict") == "pass" and all(float(sc.get(k, 0)) >= v for k, v in PASS_MIN.items())


# ---------------------------------------------------------------- mechanical checks

DIRECTION = re.compile(r"^\[([a-z]+):\s*(.*?)\]$")
ALLOWED = {"hook", "icon", "number", "compare", "steps", "date", "quote", "reveal"}


def validate(draft: dict, cfg: dict, topic: dict, words: tuple[int, int]) -> tuple[dict, list[str]]:
    """Repairs what is safe to repair (unknown icon -> a known one) and lists what is not."""
    problems: list[str] = []
    told = bool(film(cfg) and draft.get("film"))      # a story film (P-48): its scenes are [story: what we see]
    if told:
        problems += story_film.film_problems(cfg["id"], str(draft["film"]))
    history = variety.past(cfg["id"], skip_title=str(draft.get("title", ""))) if film(cfg) else []
    if film(cfg):   # the opening line and the subscribe call are never missing (P-43)
        draft = variety.repair(draft, cfg, history)
    scenes = draft.get("scenes") or []
    story = [s for s in scenes if not str(s.get("direction", "")).strip().startswith(f"[{film_catalog.FOLLOW}:")]
    if not 4 <= len(story) <= 11:
        problems.append(f"{len(story)} scenes (need 5-10)")
    icons = set(icon_choices())
    facts = {f["id"]: f for f in topic.get("facts", [])}
    fact_numbers = set()
    for f in facts.values():
        fact_numbers |= {n.replace(",", "") for n in re.findall(r"\d+(?:[.,]\d+)*", f["quote"] + " " + f["claim"])}
    fixed = []
    for k, sc in enumerate(scenes):
        d = str(sc.get("direction", "")).strip()
        narr = " ".join(str(sc.get("narration", "")).split())
        m = DIRECTION.match(d)
        bad = (not m) or (None if m.group(1) in ("story", film_catalog.FOLLOW) else "a story film has only [story: ...] scenes") if told else (not m) or (film_catalog.check(cfg["id"], m.group(1)) if film(cfg) else (None if m.group(1) in ALLOWED else "x"))
        if bad:
            problems.append(f"scene {k + 1}: bad direction {d[:60]!r}" + (f" ({bad})" if film(cfg) and m else ""))
        else:
            kind, body = m.group(1), m.group(2)
            if told:
                pass
            elif film(cfg):
                if "=" in body.split(";")[0]:
                    problems.append(f"scene {k + 1}: '=' inside an argument (use ; key=value)")
                if k == len(story) - 1 and kind not in film_catalog.closings(cfg["id"]):
                    problems.append(f"last scene must be a {' or '.join(film_catalog.closings(cfg['id']))} shot (before the subscribe call)")
                # shot schema (P-31): repair names the kit can draw, flag what the shot cannot show
                body, _notes, bad_args = film_catalog.review(cfg["id"], kind, body)
                problems += [f"scene {k + 1}: {x}" for x in bad_args]
            else:
                if k == 0 and kind != "hook":
                    problems.append("scene 1 must be a hook scene")
                if k == len(scenes) - 1 and kind != "reveal":
                    problems.append("last scene must be a reveal scene")

            def fix_icon(name: str) -> str:
                name = name.strip()
                if name in icons:
                    return name
                problems.append(f"scene {k + 1}: icon {name!r} not available (replaced)")
                return "sparkles"
            if not film(cfg):
                body = re.sub(r"(icon=)([a-z0-9-]+)", lambda mm: mm.group(1) + fix_icon(mm.group(2)), body)
                body = re.sub(r"(also=)([a-z0-9,\- ]+)", lambda mm: mm.group(1) + ",".join(fix_icon(x) for x in mm.group(2).split(",") if x.strip()), body)
            if kind == "icon" and not film(cfg):
                first = body.split("|")[0].split(";")[0].strip()
                body = body.replace(first, fix_icon(first), 1) if first else body
            if not fiction(cfg):
                # every figure on screen or spoken must come from a verified fact (rule 2): counts under 10
                # ("3 steps") are free, anything else (even correct arithmetic) needs a fact that states it
                # film shots also print key=value text (ratio=, gain=, from=), so every part of the direction counts
                spoken = (" ".join(re.sub(r"^[a-z]+=", "", x.strip()) for x in re.split(r"[;|]", body)
                                   if x.strip().split("=")[0] not in film_catalog.UNSHOWN) if film(cfg) else body.split(";")[0]) + " " + narr
                shown = {n.replace(",", "") for n in re.findall(r"\d+(?:[.,]\d+)*", spoken)}
                missing = {n for n in shown if _counts(n) and not supported(n, fact_numbers)}
                if missing:
                    problems.append(f"scene {k + 1}: numbers {sorted(missing)} are not in the verified facts")
            d = f"[{kind}: {body}]"
        if not narr:
            problems.append(f"scene {k + 1}: no narration")
        fixed.append({"direction": d, "narration": narr})
    draft = {**draft, "scenes": fixed}
    if told and not fiction(cfg):      # the labels the film hangs in the picture are claims too
        shown = {n.replace(",", "") for x in story_film.labels(str(draft["film"])) for n in re.findall(r"\d+(?:[.,]\d+)*", x)}
        missing = sorted(n for n in shown if _counts(n) and not supported(n, fact_numbers))
        if missing:
            problems.append(f"film labels: numbers {missing} are not in the verified facts")
    if film(cfg) and not told and film_catalog.PROP_API.get(cfg["id"]):
        # every drawing the film asks for exists or was described by the researcher (P-35)
        described = {str(p.get("id", "")).lower().strip() for p in topic.get("props") or [] if isinstance(p, dict)}
        new = film_catalog.missing_props(cfg["id"], [s["direction"] for s in fixed])
        for p in new:
            if p not in described:
                problems.append(f"prop {p!r} is neither drawn by the channel nor described in the topic's props")
        if len(new) > MAX_NEW_PROPS:
            problems.append(f"{len(new)} new props (at most {MAX_NEW_PROPS} per video)")
    if film(cfg):
        problems += variety.problems(draft, cfg, history) + retention.problems(draft, cfg)
        text = draft["opening"]["text"]
        missing = [] if fiction(cfg) else sorted(n for n in {x.replace(",", "") for x in re.findall(r"\d+(?:[.,]\d+)*", text)} if _counts(n) and not supported(n, fact_numbers))
        if missing:
            problems.append(f"opening line: numbers {missing} are not in the verified facts")
    n = sum(len(re.findall(r"[A-Za-z0-9']+", s["narration"])) for s in fixed if not s["direction"].startswith(f"[{film_catalog.FOLLOW}:"))
    if not words[0] * 0.85 <= n <= words[1] * 1.15:
        problems.append(f"narration is {n} words (target {words[0]}-{words[1]})")
    title = str(draft.get("title", ""))
    if not 10 <= len(title) <= 90 or "#" in title:
        problems.append(f"title length/characters not allowed: {title!r}")
    text = title + " " + " ".join(s["narration"] for s in fixed)
    if sum(1 for ch in text if ord(ch) > 127 and ch not in "’‘“”—–…×°") > 3:
        problems.append("non-English characters in title or narration")
    if fiction(cfg):
        story = " ".join(s["narration"] for s in fixed)
        if PROTAGONIST.lower() not in story.lower():
            problems.append(f"the narrator {PROTAGONIST} never says his name")
        if re.search(r"\bmy name\b", " ".join(s["direction"] for s in fixed), re.I):
            problems.append(f"on-screen text says 'my name': write {PROTAGONIST}")
        if re.search(r"\b(this is|it's|it is) (a )?(work of )?fiction\b|\btrue story\b", story, re.I):
            problems.append("narration labels the story (fiction / true story): the description does that")
    if not fiction(cfg):
        used = [i for i in draft.get("fact_ids") or [] if i in facts]
        if not used:
            problems.append("no verified fact ids cited")
    from core.youtube.publish import has_link, strip_links   # owner rule 2026-12-16: no links in metadata
    for k in ("title", "description"):
        if has_link(str(draft.get(k) or "")):
            draft[k] = strip_links(str(draft[k]))
            problems.append(f"{k} had a link; removed (sources are cited by name in the description)")
    draft["tags"] = [t for t in (draft.get("tags") or []) if not has_link(str(t))]
    said = (" ".join(s["narration"] for s in fixed) + " " + " ".join(s["direction"] for s in fixed)).lower()
    # in fiction a photo or a clip is part of the story, not a claim about the video's imagery
    if (NO_IMAGERY.search(said) and not fiction(cfg)) or re.search(r"\b(imagery|image|photo|footage)\b", str(draft.get("description", "")), re.I):
        problems.append("refers to images/photos/footage: the video is motion graphics only (no imagery to show or credit)")
    fmt_ids = {f["id"] for f in cfg.get("formats", [])}
    hook_ids = {h["id"] for h in cfg.get("hooks", [])}
    if draft.get("format") not in fmt_ids:
        draft["format"] = topic.get("format") if topic.get("format") in fmt_ids else sorted(fmt_ids)[0]
    if draft.get("hook") not in hook_ids:
        draft["hook"] = topic.get("hook") if topic.get("hook") in hook_ids else sorted(hook_ids)[0]
    return draft, problems


NO_IMAGERY = re.compile(r"\b(this|that|the|first|an?)\s+(image|photo|photograph|picture|painting|footage|clip|shot)s?\b"
                        r"|\blook (again )?at (this|that|the)\b")


def _counts(n: str) -> bool:
    """A figure that needs a source: 10 and above, or any decimal."""
    try:
        return "." in n or float(n) >= 10
    except ValueError:
        return True


def supported(shown: str, fact_numbers: set[str]) -> bool:
    """A number on screen is supported if a verified fact has it, possibly rounded (1%) and/or
    written in thousands, millions or billions (2,166,086 km² -> "2.17 million")."""
    try:
        n = float(shown)
    except ValueError:
        return False
    for f in fact_numbers:
        try:
            v = float(f)
        except ValueError:
            continue
        for scale in (1, 1e3, 1e6, 1e9, 1e12):
            target = n * scale
            if v == target or (v and abs(target - v) / abs(v) <= 0.01):
                return True
    return False


def word_target(cfg: dict, fmt_id: str) -> tuple[int, int]:
    """Words for the format's duration at the channel's pace, or the short length every film must keep (retention.SECONDS)."""
    pace = [float(x) for x in re.findall(r"\d+", str((cfg.get("narration") or {}).get("pace_wpm", "150")))] or [150.0]
    wpm = sum(pace) / len(pace)
    fmt = next((f for f in cfg.get("formats", []) if f["id"] == fmt_id), {})
    secs = [float(x) for x in re.findall(r"\d+", str(fmt.get("duration", "40-55s")))] or [40.0, 55.0]
    lo, hi = retention.seconds(cfg["id"]) if film(cfg) else (max(35.0, min(secs)), min(65.0, max(secs)))   # a film is as short as its story allows (P-44)
    return int(wpm * lo / 60), int(wpm * hi / 60)
