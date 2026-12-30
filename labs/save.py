"""Run inside the app container. Save one demo reply without its invite code."""
import json
import os
from pathlib import Path
from urllib.request import urlopen

request = {"message": "What is a Pod?", "invite": os.environ["INVITE_CODE"]}
with urlopen("http://localhost:8080/api/chat", json.dumps(request).encode(), timeout=5) as response:
    answer = json.load(response)
receipt = f"Answered by {answer['pod']}\n{answer['reply']}\n"
Path("/data/reply").write_text(receipt)
print(receipt)
