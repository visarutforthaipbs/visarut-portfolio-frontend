#!/usr/bin/env python3
"""List WordPress items whose English text is missing or out of date.

    python3 scripts/check-english.py

English text lives in src/content/en/*.json, keyed by WordPress id. Each entry stores a
hash of the Thai text and images it was made from; if WordPress no longer matches,
the Thai page has changed since it was translated. Exit code 1 when anything is listed.
"""
import hashlib
import html
import json
import pathlib
import re
import sys
import urllib.request

API = "https://api.sankham.cv/?rest_route=/wp/v2/{}&per_page=100&page={}"
CONTENT = pathlib.Path(__file__).resolve().parent.parent / "src/content/en"
KINDS = {"portfolio": "portfolios", "posts": "posts"}
ACF = ("project_description", "client_name", "project_date")


def source_hash(item):
    """Fingerprint of what a reader sees: words and images, not markup or image sizes."""
    body = item["content"]["rendered"]
    acf = item.get("acf") if isinstance(item.get("acf"), dict) else {}
    words = [item["title"]["rendered"], re.sub(r"<[^>]+>", " ", body), *(str(acf.get(k) or "") for k in ACF)]
    images = re.findall(r'<img[^>]+?src="[^"]*/([^"/]+?)(?:-\d+x\d+)?\.\w+"', body)
    text = " ".join(html.unescape(" ".join(words)).split()) + "|" + ",".join(images)
    return hashlib.sha256(text.encode()).hexdigest()[:12]


def fetch(endpoint):
    items, page = [], 1
    while True:
        with urllib.request.urlopen(API.format(endpoint, page), timeout=60) as r:
            items += json.load(r)
            if page >= int(r.headers.get("X-WP-TotalPages", 1)):
                return items
        page += 1


def main():
    todo = 0
    for name, endpoint in KINDS.items():
        english = json.loads((CONTENT / f"{name}.json").read_text())
        items = fetch(endpoint)
        for item in items:
            entry = english.get(str(item["id"]))
            state = "MISSING" if not entry else "CHANGED" if entry["source"] != source_hash(item) else None
            if state:
                todo += 1
                print(f"{state:8} {name} #{item['id']} {html.unescape(item['title']['rendered'])}")
        gone = set(english) - {str(i["id"]) for i in items}
        if gone:
            print(f"UNUSED   {name} {sorted(gone)} (no longer published in WordPress)")
        print(f"{name}: {len(items)} in WordPress, {len(english)} in English")
    return 1 if todo else 0


if __name__ == "__main__":
    sys.exit(main())
