#!/usr/bin/env python3
"""Export visible public page copy from the existing server-rendered website."""
import argparse
import json
import re
from datetime import date
from html.parser import HTMLParser
from pathlib import Path
from urllib.request import urlopen


class PageText(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.title = ""
        self.description = ""
        self.in_title = False
        self.in_main = False
        self.skip = 0
        self.capture = None
        self.parts = []
        self.blocks = []
        self.links = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "title":
            self.in_title = True
        if tag == "meta" and attrs.get("name") == "description":
            self.description = attrs.get("content", "")
        if tag == "main":
            self.in_main = True
        if not self.in_main:
            return
        if tag in {"nav", "svg", "script", "style"}:
            self.skip += 1
        if self.skip:
            return
        if tag in {"h1", "h2", "h3", "p", "li", "summary"}:
            # Step lists contain headings and paragraphs; capture the inner copy only.
            self.capture = tag
            self.parts = []
            self.links = []
        if tag == "a" and self.capture and attrs.get("href", "").startswith("https://www.regelhulp.nl/"):
            self.links.append(attrs["href"])
        if tag == "br" and self.capture:
            self.parts.append(" ")

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False
        if self.in_main and tag in {"nav", "svg", "script", "style"} and self.skip:
            self.skip -= 1
            return
        if not self.skip and tag == self.capture:
            text = re.sub(r"\s+", " ", "".join(self.parts)).strip()
            if tag == "summary":
                text = re.sub(r"\s*\+$", "", text).strip()
            if text:
                prefix = "### " if tag in {"h1", "h2", "h3", "summary"} else "- " if tag == "li" else ""
                self.blocks.append(prefix + text)
                for link in dict.fromkeys(self.links):
                    self.blocks.append(f"[Landelijke bron bij deze uitleg]({link})")
            self.capture = None
        if tag == "main":
            self.in_main = False

    def handle_data(self, data):
        if self.in_title:
            self.title += data
        if self.in_main and not self.skip and self.capture:
            self.parts.append(data)


def get_text(url):
    with urlopen(url, timeout=30) as response:
        if response.status != 200:
            raise RuntimeError(f"Unexpected status for {url}: {response.status}")
        return response.read().decode("utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", default="http://127.0.0.1:3000")
    parser.add_argument("--output", type=Path, default=Path(__file__).resolve().parents[1] / "reports/websiteteksten.md")
    args = parser.parse_args()
    routes = json.loads(get_text(args.base + "/manus-routes.json"))["routes"]
    document = [
        "# Zorgkompas Groep — alle websiteteksten",
        f"**Manus AI · {date.today().isoformat()}**",
        "Dit is een bijgewerkte tekstexport van de werkelijk servergerenderde pagina’s, inclusief de actuele vacatures, MBO- en HBO-stages en de inhoudsaanvulling over begeleid wonen, aanmelden en de overgang naar 18+. Gedeelde header, kwaliteitsstrook en footer zijn weggelaten. Metadata staan bij iedere pagina. Dit is geen bewijs van juridische goedkeuring of actuele certificering.",
    ]
    for route in routes:
        path = route["path"]
        page = PageText()
        page.feed(get_text(args.base + path))
        if not page.title or not page.blocks:
            raise RuntimeError(f"No complete text returned for {path}")
        document.extend([
            "---", f"## {page.title}",
            f"**Pad:** `{path}`\n\n**SEO-titel:** {page.title}\n\n**Meta description:** {page.description}",
            *page.blocks,
        ])
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text("\n\n".join(document) + "\n", encoding="utf-8")
    print(f"Export complete: {len(routes)} pages → {args.output}")


if __name__ == "__main__":
    main()
