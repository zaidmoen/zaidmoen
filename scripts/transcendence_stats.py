"""Render the public profile strip from the daily export and public PR search."""
import json
from pathlib import Path

from update_stats import search_count

ROOT = Path(__file__).resolve().parents[1]
SNAPSHOT = ROOT / "assets/stats/github-stats.json"
OUTPUT = ROOT / "assets/transcendence"
ICONS = (
    "M2 12h5m10 0h5 M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0",
    "M5 7v10 M19 17V9q0-4-4-4h-4m3-3-3 3 3 3 M7.5 5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0 M7.5 19a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0 M21.5 19a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0",
    "M5 7v10 M5 7q2 6 11 6 M7.5 5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0 M7.5 19a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0 M21.5 13a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0",
    "M12 2l3 6.4 7 1-5 5 1.2 7L12 18l-6.2 3.4L7 14.4l-5-5 7-1Z",
)


def collect(snapshot):
    if snapshot["user"] != "zaidmoen":
        raise ValueError("Unexpected snapshot owner")
    query = "author:zaidmoen type:pr is:public"
    opened = search_count("/search/issues", query)
    merged = search_count("/search/issues", query + " is:merged")
    if merged > opened:
        raise ValueError("Inconsistent PR counts")
    return (snapshot["public_commits"], opened, merged, snapshot["stars"])


def render(values, mobile=False, *, account=False):
    columns = 2 if mobile else 4
    w, h = (520, 280) if mobile else (1040, 146)
    labels = ("Commits", "Pull requests", "Merged PRs", "Stars received")
    scope = "GitHub account snapshot" if account else "Public GitHub metrics"
    title = scope + " · " + " · ".join(
        f"{n:,} {label}" for n, label in zip(values, labels)
    )
    parts = [f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-labelledby="title">
<title id="title">{title}</title>
<defs>
  <linearGradient id="edge"><stop stop-color="#21132f"/><stop offset=".5" stop-color="#c16aff"/><stop offset="1" stop-color="#21132f"/></linearGradient>
  <radialGradient id="ink" cy="1" r=".85"><stop stop-color="#241036"/><stop offset="1" stop-color="#08060b"/></radialGradient>
</defs>
<rect width="100%" height="100%" fill="url(#ink)"/>
<path d="M0 1H{w}M0 {h-1}H{w}" stroke="url(#edge)" stroke-width="2"/>"""]
    if mobile:
        parts.append('<path d="M22 140H498" stroke="#583a6d"/>')
    for index, (value, label, icon) in enumerate(zip(values, labels, ICONS)):
        x = (index % columns) * 260
        y = (index // columns) * 140 + (0 if mobile else 3)
        divider = '<path d="M0 30V110" stroke="#583a6d"/>' if x else ""
        parts.append(f"""<g transform="translate({x} {y})">
  {divider}
  <path d="{icon}" transform="translate(32 42) scale(1.24)" fill="none" stroke="#d798ff" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="80" y="74" fill="#fff8ef" font-family="Georgia, 'Times New Roman', serif" font-size="55">{value:,}</text>
  <text x="80" y="104" fill="#e0d5eb" font-family="Arial, sans-serif" font-size="21">{label}</text>
</g>""")
    return "\n".join(parts + ["</svg>\n"])


def main():
    values = collect(json.loads(SNAPSHOT.read_text(encoding="utf-8")))
    OUTPUT.mkdir(parents=True, exist_ok=True)
    for suffix in ("", "-mobile"):
        (OUTPUT / f"stats{suffix}.svg").write_text(
            render(values, mobile=bool(suffix)), encoding="utf-8"
        )


if __name__ == "__main__":
    main()
