#!/usr/bin/env python3
"""Copies sheets/Code.gs into the places that carry it, so they never drift apart:
  - sync-script.js  (the app's "Copy script" button)
  - README.md       (the script under "Share Baby Log between two phones")
Run it after every change to Code.gs:  python3 sheets/embed.py
"""
import json
import os
import re

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
code = open(os.path.join(root, "sheets", "Code.gs"), encoding="utf-8").read().rstrip("\n") + "\n"
assert "```" not in code, "Code.gs must not contain a Markdown code fence"

with open(os.path.join(root, "sync-script.js"), "w", encoding="utf-8") as f:
    f.write("/* Generated from sheets/Code.gs by sheets/embed.py. Don't edit by hand. */\n")
    f.write("window.BABYLOG_SYNC_SCRIPT = " + json.dumps(code, ensure_ascii=True) + ";\n")

readme_path = os.path.join(root, "README.md")
readme = open(readme_path, encoding="utf-8").read()
block = "<!-- SYNC-SCRIPT:START -->\n```javascript\n" + code + "```\n<!-- SYNC-SCRIPT:END -->"
readme, n = re.subn(r"<!-- SYNC-SCRIPT:START -->.*?<!-- SYNC-SCRIPT:END -->", lambda m: block, readme, flags=re.S)
assert n == 1, "README markers not found"
open(readme_path, "w", encoding="utf-8").write(readme)
print("Embedded Code.gs (%d lines) into sync-script.js and README.md" % code.count("\n"))
