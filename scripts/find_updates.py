"""Finds what was most recently added to each main page, from the Git history.

Writes data/updates.json, which the "Page last updated" box reads. Only new pages
and photos added or swapped into a gallery count, so design tweaks and typo fixes
don't show up.
GitHub runs this on every deploy. To refresh it on your computer after a commit:

    python scripts/find_updates.py
"""
import difflib
import json
import re
import subprocess
from pathlib import Path

SECTIONS = ["academia", "art-and-poetry", "photography"]
ROOT = Path(__file__).resolve().parent.parent


def git(*args):
    result = subprocess.run(
        ["git", "-c", "core.quotepath=off", *args],
        cwd=ROOT, capture_output=True, encoding="utf-8", errors="replace", check=True,
    )
    return result.stdout


def title_of(text, path):
    match = re.search(r"""^title\s*[=:]\s*["']?(.*?)["']?\s*$""", text, re.M)
    return match[1] if match and match[1] else Path(path).stem


def photos_in(text):
    """Photo names in a gallery, without the file type."""
    names = set()
    for gallery in re.findall(r"\{\{<\s*gallery(.*?)>\}\}", text, re.S):
        for name in re.findall(r"([^/\"\s][^/\"]*)\.(?:jpe?g|png|webp)", gallery, re.I):
            names.add(name.lower())
    return names


def is_same_photo(name, others):
    """True if a photo is among the others. "wphoto" is a copy of "photo"."""
    return name in others or f"w{name}" in others or (name[0] == "w" and name[1:] in others)


def words_of(text):
    """The words of a page, without the settings at the top."""
    return re.sub(r"\A(\+\+\+|---).*?^\1", "", text, flags=re.S | re.M).split()


def is_renamed(item):
    """True if the page as it is today was already on the site under another name."""
    now = words_of((ROOT / f"content{item['page']}.md").read_text(encoding="utf-8"))
    return any(
        difflib.SequenceMatcher(None, now, old, autojunk=False).ratio() > 0.8
        for old in item["older"]
    )


def updates_for(section):
    log = git("log", "--reverse", "--no-merges", "-M", "--name-status",
              "--format=@%H %cs", "--", f"content/{section}")
    seen_pages, seen_titles = set(), set()
    galleries = {}  # the photos on each page, as of the commit being read
    seen_words = {}
    by_date = {}
    for block in log.split("@")[1:]:
        header, *changes = block.strip().splitlines()
        commit, date = header.split()
        added = []
        photos_before = set().union(*galleries.values())
        for change in filter(None, changes):
            status, *paths = change.split("\t")
            path = paths[-1]
            if status[0] in "DR":
                galleries.pop(paths[0], None)
            if status == "D" or not path.endswith(".md") or path.endswith("_index.md"):
                continue
            text = git("show", f"{commit}:{path}")
            if re.search(r"^draft\s*[=:]\s*true", text, re.M):
                continue
            title, photos = title_of(text, path), photos_in(text)
            is_new_page = not (path in seen_pages or paths[0] in seen_pages or title in seen_titles)
            new_photos = [p for p in photos if not is_same_photo(p, photos_before)]
            seen_pages.add(path)
            seen_titles.add(title)
            galleries[path] = photos
            seen_words[path] = words_of(text)
            page = path.removeprefix("content").removesuffix(".md")
            if is_new_page:
                added.append({"page": page, "title": title, "photos": 0,
                              "older": [w for p, w in seen_words.items() if p != path]})
            elif new_photos:
                added.append({"page": page, "title": title, "photos": len(new_photos)})
        for item in added:
            day = by_date.setdefault(date, {})
            if item["page"] in day:
                if day[item["page"]]["photos"]:
                    day[item["page"]]["photos"] += item["photos"]
            else:
                day[item["page"]] = item
    return by_date


def main():
    updates = {}
    for section in SECTIONS:
        by_date = updates_for(section)
        # The newest day whose pages still exist
        for date in sorted(by_date, reverse=True):
            items = [i for i in by_date[date].values()
                     if (ROOT / f"content{i['page']}.md").exists()
                     and (i["photos"] or not is_renamed(i))]
            if items:
                updates[section] = {
                    "date": date,
                    "items": [{"page": i["page"], "photos": i["photos"]} for i in items],
                }
                break
    out = ROOT / "data" / "updates.json"
    out.parent.mkdir(exist_ok=True)
    out.write_text(json.dumps(updates, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    for section, update in updates.items():
        print(section, update["date"], update["items"])


if __name__ == "__main__":
    main()
