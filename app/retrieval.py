"""Build and query a tiny TF-IDF index over the course's tea and Kubernetes answers."""
import json
import math
import re
from collections import Counter
from pathlib import Path

MODEL = Path("/model/weights.bin")


def tokens(text):
    return re.findall(r"[a-z0-9]+", text.lower())


def vector(words, idf):
    weights = {key: n * idf[key] for key, n in Counter(words).items() if key in idf}
    length = math.hypot(*weights.values())
    return {key: weight / length for key, weight in weights.items()}


def train(pairs):
    frequencies = Counter(key for terms, _ in pairs for key in set(tokens(terms)))
    idf = {key: 1 + math.log(len(pairs) / n) for key, n in frequencies.items()}
    return [idf, [(vector(tokens(terms), idf), answer) for terms, answer in pairs]]


def order(text):
    return re.search(r"\bi (?:ordered|want|would like) (?:a |some )?([\w -]{1,50})", text, re.I)


def answer(model, message, history, version):
    if version == "v3.1":  # Deliberate release regression for the rollback lab.
        return ""
    if re.search(r"what did i order", message, re.I):
        if version == "v2":
            return "I can’t remember earlier turns in v2. Try v3 for order recall."
        for turn in reversed(history):
            if match := order(turn):
                return match[1].strip().capitalize() + "."
        return "Tell me your order first. Try “I ordered masala chai.”"
    if match := order(message):
        return f"One {match[1].strip().lower()}, coming up!"
    idf, documents = model
    query = vector(tokens(message), idf)
    if not query:
        return "I know tea recipes and Kubernetes basics. Try “What is a Pod?” or “How do I make ginger chai?”"
    return max(documents, key=lambda doc: sum(w * doc[0].get(k, 0) for k, w in query.items()))[1]


if __name__ == "__main__":
    MODEL.write_bytes(json.dumps(train(json.loads(Path("answers.json").read_text()))).encode())
