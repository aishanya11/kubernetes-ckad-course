"""Sample the Linux load average visible to this container."""
import os
import socket
import time

while True:
    print(f"collector={socket.gethostname()} load_1m={os.getloadavg()[0]:.2f}")
    time.sleep(30)
