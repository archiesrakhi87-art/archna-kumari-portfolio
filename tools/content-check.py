"""Compare the visible text, numbers and links of each page with main.

Usage: python -I tools/content-check.py [BASE_REF]   (default: main)

Prints every text segment, number and link that was added or removed.
Moving text around does not show up; changing a word does.
"""
import re, subprocess, sys
from collections import Counter
from html.parser import HTMLParser

PAGES = ["public/index.html", "public/punchpilot.html"]

class Grab(HTMLParser):
    def __init__(self):
        super().__init__(); self.skip = 0; self.text = []; self.links = []; self.buf = []
    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style"): self.skip += 1
        a = dict(attrs)
        for k in ("href", "src", "poster"):
            if a.get(k): self.links.append(a[k])
        if tag in ("br",): self.buf.append(" ")
        if tag in ("p", "li", "div", "h1", "h2", "h3", "h4", "td", "th", "figcaption", "span", "b", "a", "small", "summary", "code"):
            self.flush()
    def handle_endtag(self, tag):
        if tag in ("script", "style"): self.skip -= 1
        self.flush()
    def handle_data(self, d):
        if not self.skip: self.buf.append(d)
    def flush(self):
        t = re.sub(r"\s+", " ", "".join(self.buf)).strip()
        if t: self.text.append(t)
        self.buf = []

def parse(html):
    g = Grab(); g.feed(html); g.flush()
    joined = " ".join(g.text)
    nums = re.findall(r"\d+(?:[./:]\d+)*", joined)
    return set(g.text), Counter(nums), set(g.links)

def main():
    base = sys.argv[1] if len(sys.argv) > 1 else "main"
    for page in PAGES:
        old = subprocess.run(["git", "show", f"{base}:{page}"], capture_output=True, text=True, check=True).stdout
        new = open(page, encoding="utf-8").read()
        (ot, on, ol), (nt, nn, nl) = parse(old), parse(new)
        print(f"===== {page}")
        oj, nj = " ".join(sorted(ot)), " ".join(sorted(nt))
        removed = sorted(t for t in ot - nt if t not in nj)
        added = sorted(t for t in nt - ot if t not in oj)
        print(f"-- text removed ({len(removed)})"); [print("  -", t) for t in removed]
        print(f"-- text added ({len(added)})"); [print("  +", t) for t in added]
        lost_nums = sorted(set(on) - set(nn)); new_nums = sorted(set(nn) - set(on))
        print(f"-- numbers no longer on the page: {lost_nums}")
        print(f"-- numbers new on the page: {new_nums}")
        print(f"-- links removed: {sorted(ol - nl)}")
        print(f"-- links added: {sorted(nl - ol)}")

if __name__ == "__main__":
    main()
