"""Run from app/ with python3 -B -m unittest."""
import json
import unittest
from pathlib import Path

from retrieval import answer, train


class ChatTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        model = train(json.loads(Path("answers.json").read_text()))
        cls.model = json.loads(json.dumps(model))

    def test_course_questions(self):
        for question, expected in [
            ("How do I make masala chai?", "cardamom"),
            ("What is a Pod?", "Kubernetes schedules"),
            ("What is a Service?", "stable address"),
            ("Tell me about deployments", "ReplicaSet"),
            ("Why does green tea taste bitter?", "80 °C"),
            ("xyz", "I know tea recipes"),
        ]:
            with self.subTest(question=question):
                self.assertIn(expected, answer(self.model, question, [], "v2"))

    def test_order_recall_is_per_chat(self):
        question = "What did I order?"
        first = ["I ordered masala chai."]
        second = ["I ordered green tea."]
        self.assertEqual(answer(self.model, question, first, "v3"), "Masala chai.")
        self.assertEqual(answer(self.model, question, second, "v3"), "Green tea.")
        self.assertIn("first", answer(self.model, question, [], "v3"))
        self.assertIn("v2", answer(self.model, question, first, "v2"))
        self.assertEqual(answer(self.model, question, first, "v3.1"), "")
        self.assertEqual(answer(self.model, question, second, "v3-fixed"), "Green tea.")
