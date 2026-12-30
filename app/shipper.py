"""Forward the Pod's shared event file to this container's standard output."""
import time
from pathlib import Path

log = Path("/logs/chat.log")
print("Watching", log)
while not log.exists():
    time.sleep(0.2)
with log.open() as stream:
    while True:
        line = stream.readline()
        if line:
            print(line.rstrip())
            print("Forwarded 1 line")
        else:
            time.sleep(0.2)
