"""Demonstrate retention on sample records local to this CronJob run."""
import sqlite3

with sqlite3.connect(":memory:") as db:
    db.execute("CREATE TABLE chats (id INTEGER PRIMARY KEY, created DATE)")
    db.executemany("INSERT INTO chats (created) VALUES (date('now', ?))",
                   [(f"-{days} days",) for days in range(45)])
    deleted = db.execute("DELETE FROM chats WHERE created < date('now', '-30 days')")
    print(f"Deleted {deleted.rowcount} sample chats older than 30 days")
