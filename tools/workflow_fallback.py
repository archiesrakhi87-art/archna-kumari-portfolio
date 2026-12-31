"""Print the no-JS node list for one workflow file (pasted into index.html).

Usage: python -I tools/workflow_fallback.py public/workflows/NAME.json
"""
import html, json, sys

LABEL = {"scheduleTrigger": "schedule", "manualTrigger": "manual", "formTrigger": "form", "webhook": "webhook",
         "set": "set", "jira": "Jira", "code": "code", "if": "if", "agent": "AI agent", "lmChatGroq": "Groq model",
         "mcpClientTool": "MCP client tool", "gmail": "Gmail", "httpRequest": "HTTP request"}

d = json.load(open(sys.argv[1], encoding="utf-8"))
out = []
for n in d["nodes"]:
    t = n["type"].split(".")[-1]
    cls = "trigger" if ("Trigger" in t or t == "webhook") else ("ai" if "langchain" in n["type"] else "")
    c = f' class="{cls}"' if cls else ""
    out.append(f'<li{c}>{html.escape(n["name"])}<small>{LABEL.get(t, t)}</small></li>')
print("\n".join(out))
