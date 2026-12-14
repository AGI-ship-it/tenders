"""Export the global guidance from the design-system-builder skill to JSON.

Only the global, product-neutral content is taken from the skill: design principles,
accessibility rules, usage guidance per component type and pattern guidance.
Colours, tokens and components come from this app (src/app/globals.css, src/components).

Run:  python3 design-system/scripts/export-guidelines.py <skill>/scripts
Writes design-system/src/content/guidelines.json
"""
import json
import pathlib
import sys

skill_scripts = pathlib.Path(sys.argv[1]).expanduser().resolve()
sys.path.insert(0, str(skill_scripts))

import accessibility  # noqa: E402
import catalog  # noqa: E402
import principles  # noqa: E402

# Numbers in the skill text describe its starter controls; restate them for this app's components.
APP_FACTS = {
    "Our controls are 36 px high by default.": "Our buttons are 36 px high by default and 40 px for page actions.",
    "Minimum target 44 × 44 px (40 px in compact density).": "Targets are at least 24 × 24 px (WCAG 2.2 AA); use lg (40 px) for page actions and 44 px on touch screens.",
    "36 px high (comfortable), 32 px compact, 44 px spacious": "36 px (default), 32 px (sm), 40 px (lg, page actions), 48 px (xl)",
}


def fix(text):
    for old, new in APP_FACTS.items():
        text = text.replace(old, new)
    return text


def rows(items):
    return [[fix(c) for c in r] for r in items]


out = {
    "source": "design-system-builder skill, global guidance only",
    "principles": {
        "lead": principles.LEAD,
        "intro": principles.INTRO,
        "items": [
            {"name": i["name"], "icon": i["icon"], "tagline": i["tagline"], "summary": i["summary"],
             "guidelines": [list(g) for g in i["guidelines"]]}
            for i in principles.ITEMS
        ],
    },
    "accessibility": {
        "lead": accessibility.LEAD,
        "context": accessibility.CONTEXT,
        "qualities": [{"icon": q[0], "name": q[1], "text": q[2]} for q in accessibility.QUALITIES],
        "areas": [
            {"slug": a[0], "name": a[1], "icon": a[2], "who": a[4], "rules": rows(a[5])}
            for a in accessibility.AREAS
        ],
        "type": rows(accessibility.TYPE_ROWS),
        "contrast": rows(accessibility.CONTRAST_ROWS),
        "targets": rows(accessibility.TARGET_ROWS),
        "stages": [{"name": s[0], "icon": s[1], "items": s[2]} for s in accessibility.STAGES],
        "tools": rows(accessibility.TOOLS),
    },
    "components": {
        p["slug"]: {
            "title": p["title"],
            "when": [fix(x) for x in p.get("when", [])],
            "do": [fix(x) for x in p.get("do", [])],
            "dont": [fix(x) for x in p.get("dont", [])],
            "a11y": [fix(x) for x in p.get("a11y", [])],
            "keys": rows(p.get("keys", [])),
        }
        for p in catalog.PAGES
    },
    # Pattern guidance from the skill's Patterns pages (portal.py), text only.
    "patterns": {
        "forms": {
            "lead": "Collect information with clear labels, simple steps and helpful errors.",
            "do": ["One question or topic per page for long flows.", "Labels above fields; hints under labels.",
                   "Validate on submit, not while typing.", "Show an error summary at the top and an error at each field."],
            "dont": ["Don't use placeholders as labels.", "Don't ask for data you already have."],
        },
        "dashboards": {
            "lead": "Show what needs attention first, then detail on demand.",
            "do": ["Lead with 3–6 key numbers.", "Each widget answers one question.", "Link every number to its detail."],
            "dont": ["Don't fill the screen with charts nobody uses.", "Don't auto-refresh while people read."],
        },
        "ai": {
            "lead": "Make AI help visible, checkable and under the user's control.",
            "do": ["Label AI-generated content.", "Show sources.", "Let people edit, undo and give feedback.",
                   "Offer suggested prompts.", "Show a stop button while generating."],
            "dont": ["Don't present AI output as fact without sources.", "Don't apply AI changes without confirmation.",
                     "Don't give the assistant a human persona."],
        },
        "errors": {
            "lead": "Prevent errors first. When they happen, say what went wrong and how to fix it.",
            "do": ["Say what happened and what to do next.", "Keep the user's input.", "Move focus to the error summary on submit."],
            "dont": ["Don't blame the user.", "Don't show error codes alone.", "Don't use a toast for errors that need action."],
        },
        "loading": {
            "lead": "Keep people informed while things load.",
            "do": ["Under 300 ms: show nothing.", "300 ms – 2 s: skeleton or spinner.", "Over 2 s: progress with a label.",
                   "Over 10 s: let people leave and notify them."],
            "dont": ["Don't block the whole screen for a small update.", "Don't animate when reduced motion is on."],
        },
    },
}

dest = pathlib.Path(__file__).resolve().parent.parent / "src" / "content" / "guidelines.json"
dest.parent.mkdir(parents=True, exist_ok=True)
dest.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n")
print("wrote", dest, "components:", len(out["components"]))
