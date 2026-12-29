# How we teach Kubernetes

Use these principles when writing a lesson and when reviewing someone else’s work.

1. **Continue the story.** Start with the last observable outcome. Keep the Pod names, image versions, cluster, ports and file names consistent. Explain any change. End with a question the next lesson answers.
2. **Give each lesson one job.** State what the learner can do by the end. Split different problems into smaller lessons. Give each step one decision or observation. Remove repeated setup and conclusions.
3. **Show the problem before naming the tool.** Let the reader predict what happens. Introduce the simplest explanation, show a concrete example, then name the Kubernetes concept. Say when a feature is optional.
4. **Trace the evidence.** Use the same file, label, port or request across the diagram, YAML and terminal. Show what changes, what stays put and why. Avoid diagrams that merely repeat the heading.
5. **Make commands teachable.** Explain the target, flags, indentation and expected output. Distinguish excerpts from complete files. Identify prerequisites, fictional images, destructive actions and safe cleanup. Include a way to check the result.
6. **Check facts against upstream documentation.** Link relevant Kubernetes references. Distinguish defaults, examples and guarantees. Teach through ChaiGPT in short, plain sentences.
7. **Test decisions, not trivia.** Ask the learner to solve a new incident using only prior teaching. Map each answer to a lesson, explain the evidence and let learners review and retry.
8. **Keep the whole course usable.** Update My Kit, Journey, navigation and saved progress together. Check mobile, desktop, keyboard, both themes, reload and backtracking. Avoid relying on colour alone.
9. **Review as a first-time reader.** A second reader should follow the course in order. Flag unexplained jumps, stale references, unsafe examples and missing feedback. Re-test after fixes.
10. **Publish small, reviewed changes.** Check links, examples and tests. Keep personal notes, private identifiers and credentials out of public files and commit metadata.
