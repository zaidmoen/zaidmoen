# Profile maintenance

The active profile uses self-contained SVGs in `assets/signal/`. See the [visual identity guide](visual-identity.md) for build instructions.

## Statistics

The daily **Refresh profile statistics** workflow uses GitHub's REST API and the built-in `GITHUB_TOKEN`. No personal token or paid service is needed. It is scheduled for **05:23 UTC**; GitHub may delay scheduled runs. The Terminal Analytics dashboard shows the actual last successful refresh, not a live counter. Its five metric cards, monthly bar chart (current month outlined as partial) and repository-language distribution are available in the expandable Activity section. The peak month is the highest completed month; it excludes the current partial month. Monthly counts use default-branch history from the per-repository commits endpoint. The rolling 365-day calendar is collected in the same API pass, and shows active days, the longest consecutive active-day streak and the busiest day. Its colors represent daily counts: 0, 1–2, 3–5, 6–10 and 11+. The daily calendar excludes private, forked and other-owned repositories, PRs, issues and reviews; it is deliberately not labeled as GitHub's full contribution graph. Dates are UTC. Older snapshots without daily history display a clear pending-refresh message instead of simulated activity.

| Metric | Definition |
| --- | --- |
| Original repositories | Public repositories owned by `zaidmoen`, excluding forks; archived repositories are included. |
| Stars received | Sum of stars on those original repositories. |
| Followers | The public follower count on the account. |
| Public commits | Commits returned by GitHub commit search for author `zaidmoen` in repositories visible publicly. |
| Commits · last 12 months | Commits authored by `zaidmoen` in owned, public, original repositories during the latest 12 calendar months. |
| Repository languages | One detected primary language per public original repository. Percentages use repositories with a detected language as the denominator. Repositories with no language are reported separately. These percentages are not proficiency, time spent, or lines of code. |
| Commit activity | Public authored commits in owned original repositories, grouped by month for the latest 12 calendar months. The current month is partial; zero months are retained. It is not a full contributions graph because private and forked repositories are excluded. |

The compact snapshot is saved in `assets/stats/github-stats.json`. API errors or incomplete search results cause the job to fail without publishing a partial refresh. Previous cards remain available with their original timestamp. GitHub search indexing can lag new commits.

### Run locally

```bash
python3 -X utf8 -m unittest discover -s tests -v
python3 scripts/update_stats.py
```

Python 3.10+ is enough; the generator uses only the standard library. A `GH_TOKEN` environment variable is optional locally and raises the GitHub API rate limit. Never put a token in the repository.

Render the committed snapshot without a network request:

```bash
python3 scripts/update_stats.py --from-snapshot assets/stats/github-stats.json
```

To refresh manually, open **Actions → Refresh profile statistics → Run workflow**. If the schedule is disabled by GitHub after repository inactivity, re-enable it there. A protected default branch may reject the bot's push; do not weaken protection to make the job run. In that case, change the refresh workflow to open a PR for generated assets.

## Artwork and links

The profile links to APEX FlowGuard, Library Release Orchestrator, MergeWitness and TelecomGuard AI. Each diagram has a description, direct repository link and mobile and still variants. The artwork uses no external services, remote fonts or client-side scripts. Older artwork is retained for reference.

The public commit calendar stays visible. Expand the summary beneath it for the overview, monthly activity and language breakdown.

Sources: [GitHub REST repository API](https://docs.github.com/en/rest/repos/repos#list-repositories-for-a-user), [GitHub commit search API](https://docs.github.com/en/rest/search/search#search-commits), [scheduled workflows](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule), [workflow token permissions](https://docs.github.com/en/actions/reference/authentication-in-a-workflow), and [reduced-motion preference](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion).
