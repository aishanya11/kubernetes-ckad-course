course.modules[3] = {
  "title": "Workloads",
  "story": "Choose who manages each Pod.",
  "lessons": [
    {
      "title": "Who runs what?"
    },
    {
      "title": "Pods that come back",
      "hook": "At 3 AM one live v2 Pod disappears. By breakfast there are five again, but one name is new. Let’s replay the incident on the practice Deployment from 3.1.",
      "tip": "Check the Pod name before and after the test. A restart changes a container inside the same Pod. A replacement has a new Pod identity.",
      "docs": [
        "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/",
        "https://kubernetes.io/docs/concepts/workloads/controllers/replicaset/",
        "https://kubernetes.io/docs/concepts/overview/working-with-objects/labels/",
        "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_get/",
        "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_scale/",
        "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_delete/"
      ],
      "steps": [
        {
          "title": "Find the instruction that survived the Pod",
          "body": "Open the `app.yaml` example from 1.3 in My Kit. `metadata.name` names the Deployment, not any of its Pods. Under `spec`, `replicas: 5` gives the target. The `selector` describes which labels to look for. Here `matchLabels` asks for the key `app` with value `chaigpt`. Where do the Pods get that label?",
          "code": "apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: chaigpt\nspec:\n  replicas: 5\n  selector:\n    matchLabels:\n      app: chaigpt",
          "output": "",
          "flow": [
            "Deployment · chaigpt",
            "Target · 5 Pods",
            "Current · 4 Pods"
          ],
          "note": "The Deployment still exists.",
          "source": "app.yaml · first half",
          "parts": []
        },
        {
          "title": "Read the recipe for a replacement",
          "body": "The `template` sits alongside `selector` under the Deployment’s `spec`. Inside the template, `metadata.labels` puts that tag on each new Pod. The inner `spec` describes what runs inside it. The dash starts a container entry. Its name identifies the container and `image` chooses v2. A replacement uses this stored recipe, even with your laptop off. The memory request is the same 2 GiB example from 1.3.",
          "code": "  template:\n    metadata:\n      labels:\n        app: chaigpt\n    spec:\n      containers:\n        - name: chaigpt\n          image: chaigpt:v2\n          resources:\n            requests:\n              memory: 2Gi",
          "output": "",
          "flow": [
            "template.metadata.labels",
            "app = chaigpt",
            "New Pod gets this label"
          ],
          "note": "The two label entries must agree.",
          "source": "app.yaml · second half",
          "parts": []
        },
        {
          "title": "Find the object between the Deployment and Pods",
          "body": "The Deployment manages a ReplicaSet for this version of the template. The ReplicaSet controller creates missing Pods. Why keep this middle layer? During an update the Deployment can shrink one set and grow another. For now, `deploy`, `rs` and `pods` request all three resource types. The diagram follows just the chat app.",
          "code": "kubectl get deploy,rs,pods",
          "output": "Deployment  chaigpt        5/5 ready\nReplicaSet  chaigpt-7d4b9  5 desired\nPod         chaigpt-7d4b9-x2k8p",
          "flow": [
            "Deployment · target 5",
            "ReplicaSet · maintains 5",
            "Five v2 Pods"
          ],
          "note": "Selected rows from the practice cluster.",
          "source": "Example terminal",
          "parts": [
            [
              "get",
              "Show a snapshot in the current namespace."
            ],
            [
              "deploy,rs,pods",
              "Ask for Deployments, ReplicaSets and Pods together. Commas separate types."
            ]
          ]
        },
        {
          "title": "Can one label tell you who owns a Pod?",
          "body": "Kubernetes adds `pod-template-hash` to distinguish Pods from different versions of the recipe. This ReplicaSet’s selector includes that extra label. Kubernetes also records the owning controller on the Pod. A manually created Pod with just `app=chaigpt` would not match this full selector.",
          "code": "kubectl get pods --show-labels",
          "output": "chaigpt-7d4b9-x2k8p\napp=chaigpt,pod-template-hash=7d4b9",
          "flow": [
            "Deployment · app=chaigpt",
            "ReplicaSet · also checks template hash",
            "Pod · owner recorded"
          ],
          "note": "Example labels for one Pod.",
          "source": "Example terminal",
          "parts": [
            [
              "get pods",
              "List Pods in this namespace."
            ],
            [
              "--show-labels",
              "Include a column of key=value tags."
            ]
          ]
        },
        {
          "title": "Pick one practice Pod for the replay",
          "body": "The lowercase letter `-l` filters the list by label. It changes only what you see. The filter can show Pods from several versions or even an unrelated Pod with the same label. For this example use the isolated practice cluster with the five copies from 3.1. Pick a candidate and check its owner next.",
          "code": "kubectl get pods -l app=chaigpt",
          "output": "NAME                    READY\nchaigpt-7d4b9-x2k8p     1/1\nchaigpt-7d4b9-ht7fz     1/1",
          "flow": [
            "All practice Pods",
            "Filter · app=chaigpt",
            "Matching Pods only"
          ],
          "note": "Two rows shown. Names vary.",
          "source": "Example terminal",
          "parts": [
            [
              "get pods",
              "List Pods."
            ],
            [
              "-l",
              "Keep rows matching the following label selector."
            ],
            [
              "app=chaigpt",
              "Match the app key with value chaigpt."
            ]
          ]
        },
        {
          "title": "Check the owner before deleting anything",
          "source": "Practice terminal · excerpt",
          "code": "kubectl describe pod chaigpt-7d4b9-x2k8p",
          "output": "Controlled By: ReplicaSet/chaigpt-7d4b9",
          "flow": [
            "Candidate Pod",
            "Controlled By",
            "ReplicaSet/chaigpt-7d4b9"
          ],
          "note": "Stop if the owner or cluster differs.",
          "body": "Use the name from your practice list. Find the Controlled By line in the Pod details. Compare it with the ReplicaSet name from step 3. A matching app label alone is not enough evidence. Only continue in the disposable practice cluster with the expected owner.",
          "parts": [
            [
              "describe pod",
              "Read details of a Pod."
            ],
            [
              "chaigpt-7d4b9-x2k8p",
              "Replace this example with the full practice Pod name."
            ]
          ]
        },
        {
          "title": "Delete only the selected practice Pod",
          "body": "Use the actual generated name in a disposable practice cluster. `delete pod` removes that one Pod, leaving its ReplicaSet intact. The controller detects the gap and requests a new Pod. The old Pod can still be shutting down when the replacement appears. The standalone demo in 2.4 had no such controller.",
          "code": "kubectl delete pod chaigpt-7d4b9-x2k8p",
          "output": "pod \"chaigpt-7d4b9-x2k8p\" deleted",
          "flow": [
            "5 active Pods",
            "4 left · target still 5",
            "ReplicaSet creates 1 Pod"
          ],
          "note": "Practice example only. This interrupts that Pod.",
          "source": "Example terminal",
          "parts": [
            [
              "delete pod",
              "Remove one Pod in the current namespace."
            ],
            [
              "chaigpt-7d4b9-x2k8p",
              "Example name from the previous step. Never target the live app."
            ]
          ]
        },
        {
          "title": "Prove it was replaced",
          "body": "Run the same filter again. The new name and short age are evidence of a replacement. The new Pod exists before its container is ready. If startup is healthy, run the command again to see `1/1`. A Pod that still exists but is unready doesn’t automatically trigger an extra copy.",
          "code": "kubectl get pods -l app=chaigpt",
          "output": "NAME                    READY  AGE\nchaigpt-7d4b9-mh7pf     0/1    2s\nchaigpt-7d4b9-ht7fz     1/1    3h",
          "flow": [
            "Old suffix · x2k8p",
            "New suffix · mh7pf",
            "0/1 → 1/1 after startup"
          ],
          "note": "Example rows · AGE measures time since creation.",
          "source": "Example terminal",
          "parts": [
            [
              "get pods",
              "Read a fresh snapshot."
            ],
            [
              "-l app=chaigpt",
              "Filter by label."
            ]
          ]
        },
        {
          "title": "What if the target itself changes?",
          "body": "A new group joins the demo. `scale` changes the live Deployment target. With five active Pods, the ReplicaSet needs three more. Verify with `kubectl get deployment chaigpt` from 1.3. Look for `8/8` under READY. After practice, repeat the scale command with `--replicas=5` to restore five. Your local YAML file never changed.",
          "code": "kubectl scale deployment chaigpt --replicas=8",
          "output": "deployment.apps/chaigpt scaled",
          "flow": [
            "5 running",
            "Target changes to 8",
            "3 more requested"
          ],
          "note": "Scaling leaves the image unchanged.",
          "source": "Example terminal",
          "parts": [
            [
              "scale deployment",
              "Change the desired replica count of a Deployment."
            ],
            [
              "chaigpt",
              "Choose the Deployment by name."
            ],
            [
              "--replicas",
              "Set the new total to eight, rather than adding eight."
            ]
          ]
        }
      ],
      "files": [],
      "recap": [
        [
          "Desired number",
          "replicas"
        ],
        [
          "Recipe for each Pod",
          "template"
        ],
        [
          "Tags to match",
          "selector"
        ],
        [
          "Maintains this set of Pods",
          "ReplicaSet"
        ]
      ],
      "next": "Your five copies are back. The beta chat import has a different problem. If it finishes successfully, what should stop it from running again?"
    },
    {
      "title": "Jobs and CronJobs",
      "hook": "The beta import script finishes and exits. A teammate suggests putting it in a Deployment like the chat app. Would you want that script to start again every time it finishes?",
      "tip": "A completed Job can leave a Pod behind. Read COMPLETIONS before deciding that a stopped container indicates a failure.",
      "docs": [
        "https://kubernetes.io/docs/concepts/workloads/controllers/job/",
        "https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/",
        "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_logs/",
        "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_create/kubectl_create_job/"
      ],
      "steps": [
        {
          "title": "Give the importer a finish line",
          "body": "In 3.1 you created an import Job with a shortcut. Here is a file for a fresh rehearsal in an empty practice namespace. Don’t submit the same import twice. `batch/v1` is the API version for Jobs and CronJobs. The Job’s name is `import-chats`. The default goal is one successful completion. `backoffLimit: 2` bounds failure retries, so a broken script won’t retry forever.",
          "code": "apiVersion: batch/v1\nkind: Job\nmetadata:\n  name: import-chats\nspec:\n  backoffLimit: 2",
          "output": "",
          "flow": [
            "Job · import-chats",
            "One successful run needed",
            "Stop after success"
          ],
          "note": "Practice YAML · fictional scripts.",
          "source": "import.yaml · top",
          "parts": []
        },
        {
          "title": "Decide what happens after a crash",
          "body": "Under `template.spec`, `restartPolicy: Never` means the node won’t restart a failed container inside this Pod. The Job can still create a new Pod to retry. `command` is a list of the program and its arguments. This runs `python import.py` from our tools image. Make retries safe by skipping chat IDs already imported.",
          "code": "  template:\n    spec:\n      restartPolicy: Never\n      containers:\n      - name: import\n        image: chaigpt-tools:v1\n        command: [\"python\", \"import.py\"]",
          "output": "",
          "flow": [
            "Attempt 1 · Pod fails",
            "Job waits and retries",
            "Attempt 2 · Pod succeeds"
          ],
          "note": "One successful completion can take several attempts.",
          "source": "import.yaml · under spec",
          "parts": []
        },
        {
          "title": "Submit the rehearsal file",
          "body": "Save the complete file from My Kit. `apply` submits it to Kubernetes and `-f` selects the local file. Creation tells you the API accepted the Job. You still need to check what the script did.",
          "code": "kubectl apply -f import.yaml",
          "output": "job.batch/import-chats created",
          "flow": [
            "import.yaml",
            "Job · import-chats",
            "Pod starts the script"
          ],
          "note": "Skip creation if the 3.1 Job already exists.",
          "source": "Example terminal",
          "parts": [
            [
              "apply",
              "Submit the desired object."
            ],
            [
              "-f import.yaml",
              "Read this local file."
            ]
          ]
        },
        {
          "title": "Did the import finish?",
          "body": "Read `COMPLETIONS` as successful finishes divided by the goal. In a Pod listing, READY measured running containers ready for traffic. Here we want the script to finish. A completed import can show a Pod with zero ready containers.",
          "code": "kubectl get jobs",
          "output": "NAME           COMPLETIONS\nimport-chats   1/1",
          "flow": [
            "0/1 · waiting for success",
            "Script exits successfully",
            "1/1 · goal met"
          ],
          "note": "Selected columns.",
          "source": "Example terminal",
          "parts": [
            [
              "get jobs",
              "List Jobs in the current namespace."
            ]
          ]
        },
        {
          "title": "Check what the script actually did",
          "body": "The script reports that it skipped three chats already present. `job/` tells kubectl to find a Pod belonging to the named Job. If there were several attempts, inspect individual Pod logs to distinguish them. This example assumes the completed Pod is still available.",
          "code": "kubectl logs job/import-chats",
          "output": "Imported 240 chats\nSkipped 3 existing IDs",
          "flow": [
            "Job name",
            "Selected Pod",
            "Printed import summary"
          ],
          "note": "Example script output.",
          "source": "Example terminal",
          "parts": [
            [
              "logs",
              "Read printed container output."
            ],
            [
              "job/import-chats",
              "Find a Pod for this Job by name."
            ]
          ]
        },
        {
          "title": "Run a different task every night",
          "body": "We also need to remove expired test chats. Save `cronjob.yaml` in a fresh practice environment. Read the schedule as minute 0, hour 2, every day, month and day of week. `timeZone` makes that UTC. `Forbid` skips a scheduled start if the same CronJob’s previous run is still active. `jobTemplate.spec` nests a Job recipe here. Its Pod runs `cleanup.py` instead of the importer.",
          "code": "apiVersion: batch/v1\nkind: CronJob\nmetadata:\n  name: nightly-cleanup\nspec:\n  schedule: \"0 2 * * *\"\n  timeZone: \"Etc/UTC\"\n  concurrencyPolicy: Forbid\n  jobTemplate:\n    spec:\n      backoffLimit: 2",
          "output": "",
          "flow": [
            "02:00 UTC",
            "CronJob creates a Job",
            "Job starts a cleanup Pod"
          ],
          "note": "The complete file is in My Kit.",
          "source": "cronjob.yaml · top",
          "parts": []
        },
        {
          "title": "Register the schedule",
          "body": "This file uses the same name as the CronJob in 3.1. Applying it updates that schedule if present. Existing Jobs keep their original instructions. Check `kubectl get cronjobs` for the schedule and last scheduled time. Use `get jobs` for the outcome of a run.",
          "code": "kubectl apply -f cronjob.yaml",
          "output": "cronjob.batch/nightly-cleanup created",
          "flow": [
            "Schedule saved",
            "Next matching time",
            "A fresh Job"
          ],
          "note": "Use the file instead of the 3.1 shortcut.",
          "source": "Example terminal",
          "parts": [
            [
              "apply",
              "Create or update the schedule."
            ],
            [
              "-f cronjob.yaml",
              "Read the full file from this directory."
            ]
          ]
        },
        {
          "title": "Test without waiting until tomorrow",
          "body": "This runs a real cleanup if the image and data exist. Use an isolated rehearsal with test chats only. `--from` copies the current Job recipe. Verify the new row in `kubectl get jobs` and inspect `kubectl logs job/test-run`. The manual Job does not move the next scheduled time.",
          "code": "kubectl create job test-run --from=cronjob/nightly-cleanup",
          "output": "job.batch/test-run created",
          "flow": [
            "nightly-cleanup recipe",
            "Separate Job · test-run",
            "Nightly schedule unchanged"
          ],
          "note": "Only use disposable test data.",
          "source": "Example terminal",
          "parts": [
            [
              "create job test-run",
              "Create an independent Job with this unused name."
            ],
            [
              "--from",
              "Use the named CronJob as the source of its instructions."
            ]
          ]
        }
      ],
      "files": [
        [
          "import.yaml",
          "apiVersion: batch/v1\nkind: Job\nmetadata:\n  name: import-chats\nspec:\n  backoffLimit: 2\n  template:\n    spec:\n      restartPolicy: Never\n      containers:\n      - name: import\n        image: chaigpt-tools:v1\n        command: [\"python\", \"import.py\"]"
        ],
        [
          "cronjob.yaml",
          "apiVersion: batch/v1\nkind: CronJob\nmetadata:\n  name: nightly-cleanup\nspec:\n  schedule: \"0 2 * * *\"\n  timeZone: \"Etc/UTC\"\n  concurrencyPolicy: Forbid\n  jobTemplate:\n    spec:\n      backoffLimit: 2\n      template:\n        spec:\n          restartPolicy: Never\n          containers:\n          - name: cleanup\n            image: chaigpt-tools:v1\n            command: [\"python\", \"cleanup.py\"]"
        ]
      ],
      "recap": [
        [
          "One finish",
          "Job"
        ],
        [
          "Container stays stopped",
          "Never"
        ],
        [
          "Repeated Jobs",
          "CronJob"
        ],
        [
          "Avoid overlap within this schedule",
          "Forbid"
        ]
      ],
      "next": "You’ve tested the night shift. Can you make the same decisions when launch plans change?"
    }
  ],
  "quiz": {
    "hook": "Launch rehearsal is almost over. One worker joins, a Pod vanishes, and the cleanup window changes. What would you do before handing over the shift?",
    "questions": [
      {
        "q": "The new worker has no collector. Which object should maintain one on each eligible worker as the cluster grows?",
        "o": [
          "A four-replica Deployment",
          "A DaemonSet",
          "A one-time Job",
          "A nightly CronJob"
        ],
        "a": 1,
        "why": "A DaemonSet follows eligible nodes. A replica count alone does not guarantee one Pod per node.",
        "review": 1,
        "source": "Monitoring coverage",
        "code": "Workers 1–3   covered\nWorker 4      missing",
        "flow": [
          "3 workers",
          "A fourth joins",
          "Coverage gap"
        ],
        "note": "The number of workers can change."
      },
      {
        "q": "One chat Pod is deleted. A new Pod appears while the Deployment still says five. Which object directly created the replacement?",
        "o": [
          "The deleted Pod",
          "The cleanup Job",
          "The ReplicaSet",
          "The log shipper"
        ],
        "a": 2,
        "why": "The Deployment manages the ReplicaSet. Its controller saw four active Pods against a target of five and created a replacement from the template.",
        "review": 2,
        "source": "Practice Pod names",
        "code": "Before  chaigpt-7d4b9-x2k8p\nAfter   chaigpt-7d4b9-mh7pf",
        "flow": [
          "5 requested",
          "4 active",
          "New name appears"
        ],
        "note": "The template has not changed."
      },
      {
        "q": "Cleanup must now begin at 01:30 UTC daily. Which schedule belongs in the file?",
        "o": [
          "30 1 * * *",
          "1 30 * * *",
          "0 1 * * *",
          "30 2 * * *"
        ],
        "a": 0,
        "why": "The first field is the minute and the second is the hour. Keep the three stars for every day and the explicit UTC time zone.",
        "review": 3,
        "source": "cronjob.yaml · current",
        "code": "schedule: \"0 2 * * *\"\ntimeZone: \"Etc/UTC\"",
        "flow": [
          "Current · 02:00",
          "Move 30 minutes earlier",
          "Every day"
        ],
        "note": "Keep the same time zone."
      }
    ],
    "next": "The import is complete. Five v2 copies are answering chats. How do you introduce v3 without stopping all five?"
  }
};
