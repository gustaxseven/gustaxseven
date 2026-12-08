#!/usr/bin/env python3
"""Read the publicly visible GitHub calendar, including anonymized private activity."""
import json
import re
import sys
from html.parser import HTMLParser
from urllib.request import Request, urlopen

USERNAME = "gustaxseven"
LEVELS = ("NONE", "FIRST_QUARTILE", "SECOND_QUARTILE", "THIRD_QUARTILE", "FOURTH_QUARTILE")


class CalendarParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.cells = {}
        self.labels = {}
        self.current_label = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "td" and "data-date" in attrs and "data-level" in attrs:
            self.cells[attrs["id"]] = (attrs["data-date"], int(attrs["data-level"]))
        elif tag == "tool-tip" and attrs.get("for"):
            self.current_label = attrs["for"]
            self.labels[self.current_label] = ""

    def handle_data(self, data):
        if self.current_label:
            self.labels[self.current_label] += data

    def handle_endtag(self, tag):
        if tag == "tool-tip":
            self.current_label = None


request = Request(
    f"https://github.com/users/{USERNAME}/contributions",
    headers={"User-Agent": "GitHub-Profile-Calendar/1.0", "Accept-Language": "en-US,en;q=0.9"},
)
with urlopen(request, timeout=30) as response:
    parser = CalendarParser()
    parser.feed(response.read().decode("utf-8"))

days = []
for cell_id, (date, level) in parser.cells.items():
    label = parser.labels.get(cell_id, "").strip()
    match = re.match(r"^([\d,]+) contributions? on ", label)
    if match:
        count = int(match.group(1).replace(",", ""))
    elif label.startswith("No contributions on "):
        count = 0
    else:
        raise ValueError(f"Missing or unrecognized calendar label for {date}: {label!r}")
    if not 0 <= level < len(LEVELS) or (count == 0) != (level == 0):
        raise ValueError(f"Invalid contribution level for {date}")
    days.append({"date": date, "contributionCount": count, "contributionLevel": LEVELS[level], "color": ""})

days.sort(key=lambda day: day["date"])
if not 350 <= len(days) <= 371 or len({day["date"] for day in days}) != len(days):
    raise ValueError(f"Unexpected calendar size or duplicate dates: {len(days)}")
total = sum(day["contributionCount"] for day in days)
if total == 0:
    raise ValueError("GitHub returned an empty calendar; preserving the last published graph")
print(f"Read {len(days)} public calendar days; {total} contributions", file=sys.stderr)
json.dump(days, sys.stdout)
