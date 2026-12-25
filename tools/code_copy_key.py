#!/usr/bin/env python3
"""For the code-copy job only: put the copy's key and address into the job's environment, masked, never printed (doc 131)."""
import json
import os
import pathlib
import sys
import urllib.request

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from governance import copyproof  # noqa: E402

if os.environ.get("ADDRESS_OF"):
    url = f"https://api.cloudflare.com/client/v4/accounts/{os.environ['CF_ACCOUNT']}/pages/projects/{os.environ['ADDRESS_OF']}"
    with urllib.request.urlopen(urllib.request.Request(url, headers={"Authorization": f"Bearer {os.environ['CF_TOKEN']}", "User-Agent": "code-copy"}), timeout=30) as r:  # noqa: S310
        line = "COPY_URL=https://" + json.load(r)["result"]["subdomain"]
else:
    key = copyproof.cloud_key(True, name="CODE_COPY_KEY")
    if not key:
        sys.exit("The key could not be kept, so no copy is made.")
    print(f"::add-mask::{key}")
    line = "CODE_COPY_KEY=" + key
with open(os.environ["GITHUB_ENV"], "a", encoding="utf-8") as f:
    f.write(line + "\n")
