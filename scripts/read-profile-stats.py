#!/usr/bin/env python3
"""Fetch public GitHub profile metrics for the generated profile card."""
import json
import os
import sys
from datetime import datetime, timezone
from urllib.request import Request, urlopen

USERNAME = "gustaxseven"
API = "https://api.github.com"


def get_json(path):
    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "gustaxseven-profile-card/1.0",
        "X-GitHub-Api-Version": "2022-11-28",
    }
    token = os.environ.get("GITHUB_TOKEN")
    if token:
        headers["Authorization"] = f"Bearer {token}"
    request = Request(
        f"{API}/{path}",
        headers=headers,
    )
    with urlopen(request, timeout=30) as response:
        return json.load(response)


user = get_json(f"users/{USERNAME}")
if user.get("login", "").lower() != USERNAME.lower():
    raise RuntimeError("GitHub returned a different profile than requested")

repositories = []
page = 1
while True:
    batch = get_json(f"users/{USERNAME}/repos?type=owner&per_page=100&page={page}")
    if not isinstance(batch, list):
        raise RuntimeError("GitHub returned an unexpected repository list")
    repositories.extend(batch)
    if len(batch) < 100:
        break
    page += 1

repo_count = len(repositories)
reported_repo_count = int(user.get("public_repos", -1))
if repo_count != reported_repo_count:
    raise RuntimeError(
        f"Repository list was incomplete: API reports {reported_repo_count}, fetched {repo_count}"
    )

stars = sum(int(repo.get("stargazers_count", 0)) for repo in repositories)
followers = int(user.get("followers", 0))
if min(repo_count, stars, followers) < 0:
    raise RuntimeError("GitHub returned a negative metric")

result = {
    "username": USERNAME,
    "public_repos": repo_count,
    "stars": stars,
    "followers": followers,
    "updated_at": datetime.now(timezone.utc).date().isoformat(),
}
print(json.dumps(result, ensure_ascii=False))
print(
    f"Public metrics for {USERNAME}: {repo_count} repositories, {stars} stars, {followers} followers",
    file=sys.stderr,
)
