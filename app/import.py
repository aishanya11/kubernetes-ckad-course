"""Import generated samples into a disposable SQLite database in this container."""
import sqlite3

with sqlite3.connect("/tmp/chats.db") as db:
    db.execute("CREATE TABLE IF NOT EXISTS chats (id INTEGER PRIMARY KEY, message TEXT)")
    # Three existing IDs simulate a retry after an interrupted first attempt.
    db.executemany("INSERT OR IGNORE INTO chats VALUES (?, 'Hello')", [(1,), (2,), (3,)])
    rows = [(i, f"Chai order {i}") for i in range(1, 244)]
    imported = db.executemany("INSERT OR IGNORE INTO chats VALUES (?, ?)", rows).rowcount
    print(f"Imported {imported} chats")
    print(f"Skipped {len(rows) - imported} existing IDs")
