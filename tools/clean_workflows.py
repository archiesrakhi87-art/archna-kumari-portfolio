"""Copy n8n workflow exports into public/workflows/ with private bits removed.

Usage: python -I tools/clean_workflows.py SRC_DIR public/workflows

Removes pinned run data, webhook ids, credential references and instance
metadata, then refuses to write a file that still looks like it holds an
email address (other than example.com), a token, or a real Jira site.
"""
import json, pathlib, re, sys

DROP_TOP = {"pinData", "meta", "id", "versionId", "staticData", "triggerCount", "shared", "tags"}
DROP_NODE = {"credentials", "webhookId"}
BAD = [
    re.compile(r"[A-Za-z0-9._%+-]+@(?!example\.com)[A-Za-z0-9.-]+\.[A-Za-z]{2,}"),
    re.compile(r"https://(?!your-site)[a-z0-9-]+\.atlassian\.net"),
    re.compile(r"(?i)(api[_-]?key|token|password)\"\s*:\s*\"[^\"]{8,}\""),
    re.compile(r"(gsk|sk|ghp|xox[bp])_[A-Za-z0-9]{10,}"),
    re.compile(r"docs\.google\.com/spreadsheets/d/[A-Za-z0-9_-]{20,}"),
]

def clean(d):
    for k in list(d):
        if k in DROP_TOP:
            d.pop(k)
    for n in d.get("nodes", []):
        for k in DROP_NODE:
            n.pop(k, None)
    return d

def main(src, out):
    out = pathlib.Path(out); out.mkdir(parents=True, exist_ok=True)
    for f in sorted(pathlib.Path(src).glob("*.json")):
        d = clean(json.loads(f.read_text(encoding="utf-8")))
        text = json.dumps(d, ensure_ascii=False, separators=(",", ":"))
        hits = [m.group(0) for p in BAD for m in p.finditer(text)]
        if hits:
            sys.exit(f"{f.name}: refusing to publish, found {hits[:3]}")
        (out / f.name).write_text(text, encoding="utf-8")
        print(f"{f.name}: {len(d['nodes'])} nodes, {len(text)} bytes")

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
