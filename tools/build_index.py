#!/usr/bin/env python3
"""Fill the list of games in index.html from the folders in this repo.

A folder is a game when it holds an index.html that does not just send the visitor elsewhere. Everything on its card comes from that page's own <head>:

  name         og:title (else <title>), up to the first ": "
  line         og:description (else description)
  picture      og:image
  card colour  theme-color
  status       a Google Play link, or the words "Coming to Android", anywhere in the page

The game that joined the repo last comes first. GitHub runs this on every push to master.
"""
import re
import subprocess
import time
from html import escape
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import quote, unquote, urlparse

ROOT = Path(__file__).resolve().parent.parent
START, END = "<!-- games:start -->", "<!-- games:end -->"
INK, PAPER = "#1D1633", "#FFFFFF"


class Head(HTMLParser):
    """Collects the <meta> values and the first <title> of a page."""

    def __init__(self, text):
        super().__init__()
        self.meta, self.title, self.in_title = {}, "", False
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "meta":
            key = (attrs.get("property") or attrs.get("name") or "").lower()
            self.meta.setdefault(key, (attrs.get("content") or "").strip())
        self.in_title = tag == "title" and not self.title

    def handle_endtag(self, tag):
        self.in_title = False

    def handle_data(self, data):
        if self.in_title:
            self.title += data


def picture(folder, address):
    """The og:image as a path from the root page, or None if the file is not in the folder."""
    path = unquote(urlparse(address).path)
    # A full address may name another home for the site, so keep only what follows the folder's name.
    path = path.split(f"/{folder.name}/", 1)[-1].removeprefix("./")
    if not path or path.startswith("/") or not (folder / path).is_file():
        return None
    return quote(f"{folder.name}/{path}")


def text_colour(background):
    """White or ink, whichever stands out more on the background."""
    def light(colour):
        parts = [int(colour[i:i + 2], 16) / 255 for i in (1, 3, 5)]
        r, g, b = [p / 12.92 if p <= .04045 else ((p + .055) / 1.055) ** 2.4 for p in parts]
        return .2126 * r + .7152 * g + .0722 * b + .05
    back = light(background)
    return PAPER if light(PAPER) / back >= back / light(INK) else INK


def joined(folder):
    """When the game's page was first committed. Now, if it has not been."""
    log = subprocess.run(
        ["git", "log", "--diff-filter=A", "--format=%ct", "--", f"{folder.name}/index.html"],
        cwd=ROOT, capture_output=True, text=True, check=True).stdout.split()
    return int(log[-1]) if log else int(time.time())


def card(folder, first):
    text = (folder / "index.html").read_text(encoding="utf-8")
    head = Head(text)
    name = (head.meta.get("og:title") or head.title.strip()).split(": ")[0]
    name = name or folder.name.replace("-", " ").title()
    line = head.meta.get("og:description") or head.meta.get("description", "")
    colour = head.meta.get("theme-color", "")
    if re.fullmatch(r"#[0-9a-fA-F]{3}", colour):
        colour = "#" + "".join(c * 2 for c in colour[1:])
    if not re.fullmatch(r"#[0-9a-fA-F]{6}", colour):
        colour = INK
    image = picture(folder, head.meta.get("og:image", ""))
    if "play.google.com/store/apps" in text:
        status = "On Google Play"
    elif "coming to android" in text.lower():
        status = "Coming to Android"
    else:
        status = ""

    rows = [f'<li class="game" style="--card: {colour}; --on-card: {text_colour(colour)}">',
            f'  <a href="{quote(folder.name)}/">']
    if image:
        loading = 'fetchpriority="high"' if first else 'loading="lazy"'
        rows.append(f'    <div class="shot"><img src="{escape(image)}" alt="" {loading}></div>')
    rows += ['    <div class="about">', f"      <h2>{escape(name)}</h2>"]
    if line:
        rows.append(f"      <p>{escape(line)}</p>")
    if status:
        rows.append(f'      <p class="status">{status}</p>')
    if first:
        rows.append('      <p class="go">See the game</p>')
    rows += ["    </div>", "  </a>", "</li>"]
    return "\n".join("    " + row for row in rows)


def main():
    folders = []
    for folder in sorted(ROOT.iterdir()):
        if not folder.is_dir() or folder.name.startswith("."):
            continue
        if (folder / "index.html").is_file():
            if 'http-equiv="refresh"' not in (folder / "index.html").read_text(encoding="utf-8"):
                folders.append(folder)
        elif not any(folder.iterdir()):
            # What a folder with its own .git turns into after a push.
            print(f"::warning::{folder.name} is empty. If it is a separate git repo, its files were not pushed.")
    folders.sort(key=joined, reverse=True)

    page = ROOT / "index.html"
    before, rest = page.read_text(encoding="utf-8").split(START)
    after = rest.split(END)[1]
    cards = "\n".join(card(folder, i == 0) for i, folder in enumerate(folders))
    page.write_text(f"{before}{START}\n{cards}\n    {END}{after}", encoding="utf-8")
    print(f"{len(folders)} games: {', '.join(f.name for f in folders)}")


if __name__ == "__main__":
    main()
