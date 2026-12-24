# Profile metrics

[Back to the profile](../README.md) · [Artwork and layout](visual-identity.md)

## Account snapshot · 25 December 2026

The featured figures are a dated snapshot of the account. Only aggregate totals appear here.

| Metric | Total | Scope |
| --- | ---: | --- |
| Repositories | 62 | Owned repositories visible to the account, including private repositories and forks. |
| Commits | 1,874 | 1,764 distinct authored commits reachable across branches of owned repositories, plus 110 additional authored commits indexed by GitHub in other owners’ repositories. Each commit SHA counts once. |
| Pull requests | 137 | Authored pull requests across accessible repositories, including private work. |
| Merged PRs | 107 | Merged subset of the 137 authored pull requests. |
| Stars received | 230 | Sum of stargazers on the 62 owned repositories. |

GitHub search can lag behind recent activity. Deleted branches and unindexed work outside owned repositories may be missing. The snapshot is independent of scheduled public refreshes. To replace it, verify the aggregate counts again, update the date and totals here and in the README, and render both `assets/suigetsu/account` SVGs using `render(values, mobile, account=True)` from [the renderer](../scripts/transcendence_stats.py).

## Scheduled public metrics

The [public strip](../assets/transcendence/stats.svg) uses the narrower scope below.

| Metric | What it counts |
| --- | --- |
| Commits | Commits GitHub indexes for the author in [commit search](https://github.com/search?q=author%3Azaidmoen&type=commits). |
| Pull requests | [Public pull requests authored by zaidmoen](https://github.com/search?q=author%3Azaidmoen+type%3Apr+is%3Apublic&type=pullrequests), including open and closed PRs. |
| Merged PRs | [The merged subset](https://github.com/search?q=author%3Azaidmoen+type%3Apr+is%3Apublic+is%3Amerged&type=pullrequests) of those public pull requests. |
| Stars received | Sum of stargazers across public, non-fork repositories owned by zaidmoen. Each repository is counted separately. |

## Refresh schedule

1. [Refresh profile statistics](../.github/workflows/profile-stats.yml) is scheduled daily at 05:23 UTC. It writes the [public snapshot](../assets/stats/github-stats.json), including the collection time, commit count and stars.
2. [Refresh profile metrics](../.github/workflows/transcendence-stats.yml) is scheduled at minute 17 of each hour. It reads the latest committed snapshot, queries both PR counts and renders [desktop](../assets/transcendence/stats.svg) and [mobile](../assets/transcendence/stats-mobile.svg) strips. It only commits changed output.

Both schedules run on the default branch and may be delayed. A failed search leaves the last published pair in place. After a change to the daily export, run the daily workflow first and the hourly workflow second if an immediate refresh is needed. Both use the built-in GitHub token.

Run the offline checks from the repository root with `python3 -B -m unittest discover -s tests -v`. The tests check the current README, the two display sizes, the PR queries and the daily export independently.
