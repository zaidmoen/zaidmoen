import json, os, urllib.request, pathlib, html
USER = "zaidmoen"
def get(path):
    req = urllib.request.Request("https://api.github.com/"+path, headers={"Authorization":"Bearer "+os.environ["GH_TOKEN"],"Accept":"application/vnd.github+json","User-Agent":"profile-stats"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)
repos=[]
for page in range(1,1000):
    batch=get(f"users/{USER}/repos?per_page=100&page={page}")
    repos.extend(batch)
    if len(batch)<100: break
else: raise RuntimeError("Pagination limit")
def count(query):
    from urllib.parse import quote
    data=get("search/issues?q="+quote(query))
    if data.get("incomplete_results"): raise RuntimeError("Incomplete search")
    return data["total_count"]
metrics=[("Public repositories",len(repos)),("Public stars",sum(r["stargazers_count"] for r in repos)),("Public PRs",count(f"author:{USER} type:pr")),("Merged public PRs",count(f"author:{USER} type:pr is:merged"))]
root=pathlib.Path("assets/transcendence")
root.mkdir(parents=True,exist_ok=True)
for mobile in (False,True):
    w,h=(480,300) if mobile else (960,160)
    parts=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}"><rect x="1" y="1" width="{w-2}" height="{h-2}" rx="16" fill="#100d19" stroke="#655080"/><text x="24" y="30" fill="#c9b5ed" font-family="sans-serif" font-size="13" letter-spacing="3">PUBLIC ENGINEERING METRICS</text>']
    for i,(label,value) in enumerate(metrics):
        x=24+(i%(2 if mobile else 4))*(228 if mobile else 234)
        y=80+(i//2*112 if mobile else 0)
        parts.append(f'<text x="{x}" y="{y}" fill="#f4efff" font-family="sans-serif" font-weight="bold" font-size="30">{value:,}</text><text x="{x}" y="{y+26}" fill="#c9b5ed" font-family="sans-serif" font-size="14">{html.escape(label)}</text>')
    parts.append('</svg>')
    (root/("stats-mobile.svg" if mobile else "stats.svg")).write_text("".join(parts),encoding="utf-8")
