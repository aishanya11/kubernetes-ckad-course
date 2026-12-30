course.modules[8] = {
  "title": "Debugging",
  "story": "A 3 AM timeout sends you from a Pod row to a memory spike and a safer health checks.",
  "lessons": [
    {
      "title": "Which Pod lost the reply?",
      "hook": "3 AM. Your friend can open saved chats. A Pod accepted the next question, then the app crashed before it sent a reply. Which container failed, and why?",
      "tip": "Before you delete a failing Pod, record its name, restart count and recent events. The replacement gets a new identity.",
      "docs": [
        "https://kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/",
        "https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/",
        "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_describe/",
        "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_events/"
      ],
      "steps": [
        {
          "title": "Trace one missing reply",
          "body": "The Service, `chat-api`, sent the request to a ready Pod. After the crash, readiness can steer new requests away, but it can’t replay the interrupted one. We’ll inspect the `chat` namespace from Module 5. These are saved examples from the incident. You don’t need a live cluster.",
          "source": "Incident report · 03:00",
          "code": "03:00:00  Request accepted\n03:00:02  App exited\n03:00:30  Client timed out",
          "output": "",
          "flow": [
            "Ready Pod",
            "Request accepted",
            "Reply interrupted"
          ],
          "note": "The Service can steer future requests to healthy copies.",
          "parts": []
        },
        {
          "title": "Find the right group of Pods",
          "body": "Use `-n chat` to select the namespace. Filter by the Service’s label selector, `app=chaigpt`. The second Pod has one ready container and six restarts. Start there. Copy its full name from the first column.",
          "source": "Incident replay · selected fields",
          "code": "kubectl get pods -n chat -l app=chaigpt",
          "output": "NAME                      READY  STATUS    RESTARTS\nchaigpt-6b758d97cb-tm5xh  2/2    Running   0\nchaigpt-6b758d97cb-w2p9x  1/2    Running   6",
          "flow": [
            "2 containers",
            "1 ready",
            "6 restarts"
          ],
          "note": "Restarts are a clue. The count alone can’t tell you which request failed.",
          "parts": [
            [
              "get pods",
              "List Pods and their current status."
            ],
            [
              "-n chat",
              "Look in the chat namespace used for this incident."
            ],
            [
              "-l app=chaigpt",
              "Only include Pods with this label."
            ]
          ]
        },
        {
          "title": "Which container keeps restarting?",
          "body": "Each Pod has an app and a log shipper. `describe` breaks the Pod row into container sections. Read each `Restart Count`. The shipper has been stable. All six restarts belong to `app`. Its current process is running, but it hasn’t passed readiness.",
          "source": "Incident replay · selected fields",
          "code": "kubectl describe pod chaigpt-6b758d97cb-w2p9x -n chat",
          "output": "app:\n  State: Running\n  Ready: False\n  Restart Count: 6\nlog-shipper:\n  Ready: True\n  Restart Count: 0",
          "flow": [
            "Pod w2p9x",
            "app · 6 restarts",
            "shipper · 0"
          ],
          "note": "The diagram uses the last five characters of the Pod name to save space.",
          "parts": [
            [
              "describe pod",
              "Show the configuration, container states and recent events of one Pod."
            ],
            [
              "chaigpt-6b758d97cb-w2p9x",
              "The full Pod name from the NAME column. Use the actual name in your own cluster."
            ],
            [
              "-n chat",
              "Look in the chat namespace used for this incident."
            ]
          ]
        },
        {
          "title": "Why did Kubernetes wait before retrying?",
          "body": "An event is a report about an object. Here the node started the app several times and then spaced the attempts farther apart. You may see `CrashLoopBackOff` during that wait. This describes the retry delay. It still leaves us asking what stopped the process.",
          "source": "Incident replay · selected fields",
          "code": "kubectl events -n chat --for pod/chaigpt-6b758d97cb-w2p9x",
          "output": "Normal    Started  Started container app\nWarning   BackOff  Back-off restarting failed container app",
          "flow": [
            "Start",
            "Exit",
            "Wait before retry"
          ],
          "note": "Recent events can expire. The Events section in describe is another place to look.",
          "parts": [
            [
              "events",
              "List recent reports from Kubernetes."
            ],
            [
              "-n chat",
              "Look in the chat namespace used for this incident."
            ],
            [
              "--for pod/chaigpt-6b758d97cb-w2p9x",
              "Filter to one object using its type and name."
            ]
          ]
        },
        {
          "title": "Look one run further back",
          "body": "Return to the `app` section of the same description. `State` tells you what’s happening now. `Last State` tells you how the previous run ended. `OOMKilled` means the system killed the process because it ran out of available memory. We need more evidence before deciding why.",
          "source": "Same Pod description · app",
          "code": "State:       Running\nLast State:  Terminated\n  Reason:    OOMKilled\n  Exit Code: 137",
          "output": "",
          "flow": [
            "Previous run",
            "Out of memory",
            "New run starts"
          ],
          "note": "Exit code 137 alone can have other causes. Look at the reason too.",
          "parts": []
        }
      ],
      "files": [],
      "recap": [
        [
          "Find affected copies",
          "get pods"
        ],
        [
          "Locate the container",
          "describe"
        ],
        [
          "See retry delays",
          "events"
        ],
        [
          "Read its previous exit",
          "Last State"
        ]
      ],
      "next": "The app is running again. Can you still read the last thing the old process printed?"
    },
    {
      "title": "What happened before the crash?",
      "hook": "You have one clue from the app container. Its last run ended with OOMKilled. The new run starts cleanly, so its first log lines look fine. How do you get back to the failure?",
      "tip": "Capture previous logs promptly. Another restart can replace the evidence. Avoid pasting private chat content into an incident report.",
      "docs": [
        "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_logs/",
        "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_rollout/kubectl_rollout_history/",
        "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_rollout/kubectl_rollout_undo/",
        "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_rollout/kubectl_rollout_status/",
        "https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/"
      ],
      "steps": [
        {
          "title": "Read the current attempt",
          "body": "Use the Pod name from 8.1. The flag `-c app` selects the program serving chats. `--tail=20` asks for at most the last twenty lines. These messages come from the new process. A clean start doesn’t explain the previous exit.",
          "source": "Incident replay · selected fields",
          "code": "kubectl logs chaigpt-6b758d97cb-w2p9x -n chat -c app --tail=20",
          "output": "03:04:01  Starting ChaiGPT\n03:04:03  Loading model",
          "flow": [
            "App · run 7",
            "Loading model",
            "No failure yet"
          ],
          "note": "The log shipper has its own output.",
          "parts": [
            [
              "logs",
              "Read the output a container printed."
            ],
            [
              "chaigpt-6b758d97cb-w2p9x",
              "The full Pod name from the NAME column. Use the actual name in your own cluster."
            ],
            [
              "-n chat",
              "Look in the chat namespace used for this incident."
            ],
            [
              "-c app",
              "Read ChaiGPT’s container instead of the log shipper."
            ],
            [
              "--tail=20",
              "Show up to twenty recent lines."
            ]
          ]
        },
        {
          "title": "Ask for the previous attempt",
          "body": "Keep the same Pod and container. Add `--previous` to read the last terminated instance if its logs are still available. Here the app reports the size of its history cache, the data it keeps in memory to answer faster. The report ends while it loads old chats.",
          "source": "Incident replay · selected fields",
          "code": "kubectl logs chaigpt-6b758d97cb-w2p9x -n chat -c app --previous --tail=20",
          "output": "03:03:34  Reading all histories\n03:03:36  Cache size 3 GiB\n03:03:38  Loading next batch",
          "flow": [
            "App · run 6",
            "Cache growing",
            "Output stops"
          ],
          "note": "A process killed abruptly may never print an error.",
          "parts": [
            [
              "logs",
              "Read the output a container printed."
            ],
            [
              "chaigpt-6b758d97cb-w2p9x",
              "The full Pod name from the NAME column. Use the actual name in your own cluster."
            ],
            [
              "-n chat",
              "Look in the chat namespace used for this incident."
            ],
            [
              "-c app",
              "Read ChaiGPT’s container instead of the log shipper."
            ],
            [
              "--previous",
              "Read the previous instance of this container in the same Pod."
            ],
            [
              "--tail=20",
              "Keep just the final twenty lines."
            ]
          ]
        },
        {
          "title": "How much memory could the app use?",
          "body": "From the `app` section of `describe`, compare the request with the limit. The scheduler uses the 3 GiB request when placing the Pod. The app can use more. Under memory pressure, exceeding the 4 GiB limit can get it killed. A 3 GiB cache leaves only about 1 GiB for everything else, including our 2 GiB model.",
          "source": "Pod description · app",
          "code": "Limits:\n  memory: 4Gi\nRequests:\n  memory: 3Gi",
          "output": "",
          "flow": [
            "4 GiB limit",
            "3 GiB cache",
            "1 GiB left"
          ],
          "note": "Gi is Kubernetes notation for gibibytes. The cache is only part of total usage.",
          "parts": []
        },
        {
          "title": "Find a release you know worked",
          "body": "The incident notebook says revision 11 passed the chat test. Revision 12 enabled loading every history on startup. A revision records a Deployment’s Pod template. Compare it to the rollout history before choosing a recovery step.",
          "source": "Incident replay · selected fields",
          "code": "kubectl rollout history deployment/chaigpt -n chat",
          "output": "REVISION  CHANGE-CAUSE\n11        <none>\n12        <none>",
          "flow": [
            "11 · healthy",
            "12 · new cache",
            "Restarts begin"
          ],
          "note": "History supplies the revision numbers. The release notes tell us what changed.",
          "parts": [
            [
              "rollout history",
              "List retained revisions for this workload."
            ],
            [
              "deployment/chaigpt",
              "Select the Deployment by type and name."
            ],
            [
              "-n chat",
              "Look in the chat namespace used for this incident."
            ]
          ]
        },
        {
          "title": "Restore the last working template",
          "body": "In this replay, revision 12 changed the app’s startup settings in the Pod template. Reverting the Deployment to revision 11 brings back the earlier settings. It does not restore database contents or rewind changes inside a separate ConfigMap. The shared database from Module 7 keeps the saved chats.",
          "source": "Replay only · changes the Deployment",
          "code": "kubectl rollout undo deployment/chaigpt -n chat --to-revision=11",
          "output": "deployment.apps/chaigpt rolled back",
          "flow": [
            "Template 11",
            "Replacement Pods",
            "Warm up"
          ],
          "note": "This changes the running Deployment. Revision 11 belongs only to this example.",
          "parts": [
            [
              "rollout undo",
              "Start a rollback by restoring a retained Pod template."
            ],
            [
              "deployment/chaigpt",
              "Select the Deployment by type and name."
            ],
            [
              "-n chat",
              "Look in the chat namespace used for this incident."
            ],
            [
              "--to-revision=11",
              "Choose the known working revision."
            ]
          ]
        },
        {
          "title": "Wait for the rollout",
          "body": "Wait for replacement Pods to become available. `--timeout=20m` lets this example rollout take up to twenty minutes before the terminal stops waiting. A timeout doesn’t cancel the rollout. Once it succeeds, test a chat too.",
          "source": "Incident replay · selected fields",
          "code": "kubectl rollout status deployment/chaigpt -n chat --timeout=20m",
          "output": "deployment \"chaigpt\" successfully rolled out",
          "flow": [
            "Restore template",
            "Pods start",
            "Rollout complete"
          ],
          "note": "The rollout result and the chat test answer different questions.",
          "parts": [
            [
              "rollout status",
              "Follow progress until the rollout completes or waiting ends."
            ],
            [
              "deployment/chaigpt",
              "Select the Deployment by type and name."
            ],
            [
              "-n chat",
              "Look in the chat namespace used for this incident."
            ],
            [
              "--timeout=20m",
              "Wait for up to twenty minutes."
            ]
          ]
        },
        {
          "title": "Repeat the original request",
          "body": "Use `-l` to pick the chat Pods again. The new names belong to replacements. Both containers in each sample Pod are ready. Repeat the check after a minute to see whether restarts are climbing. Then try the actions your friend reported. Here an old chat opens and a new question gets a reply.",
          "source": "Incident replay · selected fields",
          "code": "kubectl get pods -l app=chaigpt -n chat",
          "output": "NAME                      READY  STATUS   RESTARTS\nchaigpt-5f867d8558-np6rh  2/2    Running  0\nchaigpt-5f867d8558-dp8z5  2/2    Running  0",
          "flow": [
            "Restarts stable",
            "History opens",
            "Reply arrives"
          ],
          "note": "A ready Pod is useful evidence. Confirm the result with a real chat.",
          "parts": [
            [
              "get pods",
              "List Pods and their current status."
            ],
            [
              "-n chat",
              "Look in the chat namespace used for this incident."
            ],
            [
              "-l app=chaigpt",
              "Only include Pods with this label."
            ]
          ]
        }
      ],
      "files": [],
      "recap": [
        [
          "Current run",
          "logs"
        ],
        [
          "Last run",
          "--previous"
        ],
        [
          "Scheduling budget",
          "request"
        ],
        [
          "Memory ceiling",
          "limit"
        ],
        [
          "Restore a template",
          "rollout undo"
        ]
      ],
      "next": "The rollback bought time. With the cache fixed, how can you give a slow model time to load without sending chats too early?"
    },
    {
      "title": "Slow, busy or stuck?",
      "hook": "By morning, ChaiGPT loads only recent chats. In this production incident, startup takes 75 seconds. Your new teammate suggests restarting any copy that fails to reply for 30 seconds. What would that do during startup?",
      "tip": "Ask whether restarting this container would help. A busy app may need a break from traffic. Restarting every copy during a shared outage can make recovery harder.",
      "docs": [
        "https://kubernetes.io/docs/concepts/workloads/pods/probes/",
        "https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/",
        "https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/",
        "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_get/"
      ],
      "steps": [
        {
          "title": "Test the fix away from live traffic",
          "body": "My Kit has a standalone Pod named `warmup-test`. Its local test image includes a model and three HTTP paths built into the app. Without the `app=chaigpt` label, the Service won’t route live traffic to it. A probe is an optional check the node’s kubelet makes on a container.",
          "source": "warmup-test.yaml · excerpt",
          "code": "metadata:\n  name: warmup-test\n  namespace: chat\nspec:\n  containers:\n  - name: app\n    image: chaigpt:v3-fixed",
          "output": "",
          "flow": [
            "Test Pod",
            "No matching label",
            "No live traffic"
          ],
          "note": "The built-in test model lets us focus on one container.",
          "parts": []
        },
        {
          "title": "Set a budget from measurements",
          "body": "Tests with the smaller cache stayed below 3 GiB. We request 3 GiB of memory and half a CPU for this container. `500m` means 500 thousandths of a CPU. The scheduler uses requests when placing the Pod. The CPU limit allows up to two CPUs and can slow the app when it wants more. Exceeding the memory limit can lead to another OOM kill.",
          "source": "warmup-test.yaml · under app",
          "code": "resources:\n  requests:\n    cpu: 500m\n    memory: 3Gi\n  limits:\n    cpu: \"2\"\n    memory: 4Gi",
          "output": "",
          "flow": [
            "Request 3 GiB",
            "Peak measured",
            "Limit 4 GiB"
          ],
          "note": "In the file, line up resources and all three probes with image under the app container.",
          "parts": []
        },
        {
          "title": "Give startup time to finish",
          "body": "The kubelet sends an HTTP GET to `/started` on port 8080. The app returns 503 while warming up and 200 when loaded. `periodSeconds` sets the interval. `failureThreshold` sets how many consecutive failures trigger action. Here 24 tries, five seconds apart, allow about two minutes. Other probes wait for startup to succeed.",
          "source": "warmup-test.yaml · under app",
          "code": "startupProbe:\n  httpGet:\n    path: /started\n    port: 8080\n  periodSeconds: 5\n  failureThreshold: 24",
          "output": "",
          "flow": [
            "0 s · loading",
            "75 s · 200",
            "Checks enabled"
          ],
          "note": "HTTP probes accept 200 through 399. Repeated startup failure triggers a restart here.",
          "parts": []
        },
        {
          "title": "Let a busy app sit out",
          "body": "After startup, the kubelet asks `/ready` every five seconds whether the app can accept a chat. One failed check makes this example container unready. In a live Pod behind our Service, that normally takes it out of rotation for new requests. It can finish current work and rejoin after a successful check.",
          "source": "warmup-test.yaml · under app",
          "code": "readinessProbe:\n  httpGet:\n    path: /ready\n    port: 8080\n  periodSeconds: 5\n  failureThreshold: 1",
          "output": "",
          "flow": [
            "Queue full",
            "Readiness fails",
            "Pause traffic"
          ],
          "note": "A failed readiness check alone does not restart the app.",
          "parts": []
        },
        {
          "title": "Restart only when the app is stuck",
          "body": "The app’s `/live` path checks whether it can still process work. After three consecutive failures, ten seconds apart, the kubelet stops this container. This Pod’s default restart policy starts a fresh instance. The Pod keeps its name.",
          "source": "warmup-test.yaml · under app",
          "code": "livenessProbe:\n  httpGet:\n    path: /live\n    port: 8080\n  periodSeconds: 10\n  failureThreshold: 3",
          "output": "",
          "flow": [
            "App frozen",
            "3 failed checks",
            "App restarts"
          ],
          "note": "A database outage alone should not make every healthy app restart.",
          "parts": []
        },
        {
          "title": "Read the evidence after the fix",
          "body": "Use `--watch` to see changes as they happen. This replay shows a 75-second startup and a busy queue. The local demo loads its small model before opening the port, then returns HTTP 200 on all three checks. At 90 seconds a burst fills the queue and readiness drops. By 110 seconds the queue clears and the app is ready again. RESTARTS stayed at zero. Press `Ctrl+C` to stop watching. The Pod keeps running.",
          "source": "Test replay · observer’s notes",
          "code": "kubectl get pod warmup-test -n chat --watch",
          "output": "TIME    READY  RESTARTS\n 15s    0/1    0\n 80s    1/1    0\n 90s    0/1    0\n110s    1/1    0",
          "flow": [
            "Warm up",
            "Busy",
            "Ready again"
          ],
          "note": "TIME is elapsed time recorded by the observer. kubectl prints updates when the Pod changes.",
          "parts": [
            [
              "get pod warmup-test",
              "Read the test Pod’s current state."
            ],
            [
              "-n chat",
              "Look in the chat namespace."
            ],
            [
              "--watch",
              "Keep printing changes until you press Ctrl+C."
            ]
          ]
        }
      ],
      "files": [
        [
          "warmup-test.yaml",
          "apiVersion: v1\nkind: Pod\nmetadata:\n  name: warmup-test\n  namespace: chat\nspec:\n  containers:\n  - name: app\n    image: chaigpt:v3-fixed\n    resources:\n      requests:\n        cpu: 500m\n        memory: 3Gi\n      limits:\n        cpu: \"2\"\n        memory: 4Gi\n    startupProbe:\n      httpGet:\n        path: /started\n        port: 8080\n      periodSeconds: 5\n      failureThreshold: 24\n    readinessProbe:\n      httpGet:\n        path: /ready\n        port: 8080\n      periodSeconds: 5\n      failureThreshold: 1\n    livenessProbe:\n      httpGet:\n        path: /live\n        port: 8080\n      periodSeconds: 10\n      failureThreshold: 3"
        ]
      ],
      "recap": [
        [
          "Has startup finished?",
          "startupProbe"
        ],
        [
          "Accept new chats?",
          "readinessProbe"
        ],
        [
          "Restart a stuck app?",
          "livenessProbe"
        ]
      ],
      "next": "Your teammate takes the next shift. Can they pick the right evidence before restarting anything?"
    }
  ],
  "quiz": {
    "hook": "Your teammate saved two snapshots before the rollback and a queue test from the next morning. Replay each decision using the evidence available at the time.",
    "questions": [
      {
        "q": "A Pod shows Running, but one of its two containers keeps restarting. What tells your teammate which container it is?",
        "o": [
          "The Service port",
          "Each container’s Restart Count in describe",
          "The total number of replicas",
          "The name of the storage volume"
        ],
        "a": 1,
        "why": "The Pod row combines restarts. In the description, compare app and log-shipper separately. Then inspect Last State for the failing one.",
        "review": 1,
        "source": "Before rollback · saved Pod list",
        "code": "READY  STATUS   RESTARTS\n1/2    Running  6",
        "flow": [
          "One Pod",
          "Two containers",
          "Six restarts"
        ],
        "note": "A combined count can hide the culprit."
      },
      {
        "q": "The app had just restarted. Which command could you have run then to see its previous output?",
        "o": [
          "kubectl get pods -n chat",
          "kubectl logs chaigpt-6b758d97cb-w2p9x -n chat -c log-shipper",
          "kubectl logs chaigpt-6b758d97cb-w2p9x -n chat -c app",
          "kubectl logs chaigpt-6b758d97cb-w2p9x -n chat -c app --previous"
        ],
        "a": 3,
        "why": "Choose `-c app` and `--previous` while the original Pod and its last logs still exist. After the rollback, a replacement Pod can’t show that old container’s output.",
        "review": 2,
        "source": "Before rollback · saved app output",
        "code": "chaigpt-6b758d97cb-w2p9x\n03:04:01  Starting ChaiGPT",
        "flow": [
          "Old process",
          "Restart",
          "Fresh output"
        ],
        "note": "You need the run before this one."
      },
      {
        "q": "The model has finished loading. The app is healthy but its queue is full for 20 seconds. Which change lets it finish its current work without taking new requests?",
        "o": [
          "Have /ready return 503 until there is room.",
          "Have /live fail until the container restarts.",
          "Delete the Pod each time the queue fills.",
          "Increase the startup check’s time budget."
        ],
        "a": 0,
        "why": "A readiness failure lets the Service route new requests to other ready Pods. The current process keeps working and can become ready again.",
        "review": 3,
        "source": "Next morning · saved queue test",
        "code": "/started   200\n/live      200\nQueue      full",
        "flow": [
          "Startup done",
          "Queue full",
          "Work continues"
        ],
        "note": "The app can recover without losing its place."
      }
    ],
    "next": "Your teammate can explain the outage. Now let them take the keyboard in a separate practice cluster."
  }
};
