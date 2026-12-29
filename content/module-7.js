course.modules[7] = {
  "title": "Storage",
  "story": "Trace a missing conversation and prove one file can outlive its Pod.",
  "lessons": [
    {
      "title": "Where did the conversation go?",
      "hook": "Yesterday’s chat disappeared after a Pod replacement. Today the same link still answers new questions. Before changing the route, trace where one test conversation was saved.",
      "tip": "A path like /data tells you where the program looks. Follow the mount’s name down to volumes to find out how long the files live.",
      "docs": [
        "https://kubernetes.io/docs/concepts/storage/volumes/",
        "https://kubernetes.io/docs/concepts/storage/persistent-volumes/"
      ],
      "steps": [
        {
          "title": "Separate delivery from history",
          "body": "A friend opens the right URL and asks a new question. ChaiGPT replies. The request reached an app Pod, so you have a working route for this request. The missing part is a saved conversation. To investigate without touching real messages, reproduce it with one made-up transcript in a test Pod.",
          "source": "Chat window · after a refresh",
          "code": "New message      Hello\nReply            Hi!",
          "output": "Yesterday’s thread    Missing",
          "flow": [
            "Browser",
            "ChaiGPT replies",
            "History empty"
          ],
          "note": "Which file did the practice app write yesterday?",
          "parts": []
        },
        {
          "title": "Follow the file back to its volume",
          "body": "Our test writer saved the line `first-chat` in `/data/chat.txt`. The mount called `history` puts its files under `/data`. Follow the matching name into `volumes`. It uses `emptyDir`, the temporary folder from 2.3. Each Pod gets its own empty folder. If the next request goes to another Pod, that Pod won’t see this file either.",
          "source": "Old test Pod · excerpts under spec",
          "code": "containers:\n- name: writer\n  volumeMounts:\n  - name: history\n    mountPath: /data\nvolumes:\n- name: history\n  emptyDir: {}",
          "output": "",
          "flow": [
            "/data/chat.txt",
            "history",
            "emptyDir"
          ],
          "note": "Same mount path on two different Pods gives no guarantee of shared files.",
          "parts": []
        },
        {
          "title": "Would a container restart erase it?",
          "body": "Make a prediction. The test program crashes, then starts again inside the same Pod. The Pod still owns its temporary volume, so the restarted program can read the saved line. A file left only in the container’s own writable layer would be lost when the container is replaced.",
          "source": "Test A · same Pod",
          "code": "Before restart   /data/chat.txt\nAfter restart    /data/chat.txt",
          "output": "Read back        first-chat",
          "flow": [
            "Pod A",
            "Writer restarts",
            "File remains"
          ],
          "note": "The volume survives a restart within this Pod.",
          "parts": []
        },
        {
          "title": "What changed when the Pod was replaced?",
          "body": "Now the old Pod is removed from its node. Its temporary volume goes too. The replacement gets a new, empty folder even with exactly the same YAML. This is fine for a model we can download again. A unique conversation has no second source unless we saved one. Changing the new Pod cannot recover yesterday’s lost file.",
          "source": "Test B · new Pod",
          "code": "Pod A removed    old history gone\nPod B created    new emptyDir",
          "output": "Read back        File not found",
          "flow": [
            "Pod A removed",
            "Pod B starts",
            "Empty folder"
          ],
          "note": "A replacement restores the app recipe. It cannot reconstruct conversations.",
          "parts": []
        },
        {
          "title": "Choose what must outlive the Pod",
          "body": "For the next test, give the writer storage with a lifetime independent of the Pod. Kubernetes represents that storage with a `PersistentVolume` (PV). Your app asks for it with a `PersistentVolumeClaim` (PVC). Once a claim is paired with a volume, another Pod in the same namespace can use the same claim after the first Pod is gone.",
          "source": "Plan · one writer at a time",
          "code": "Today      Pod A → same claim\nTomorrow   Pod B → same claim",
          "output": "Both use the same backing storage.",
          "flow": [
            "Writer Pod",
            "Claim · PVC",
            "Volume · PV"
          ],
          "note": "Our experiment has one writer. For the live replicas we’ll need a shared source of truth.",
          "parts": []
        }
      ],
      "files": [],
      "recap": [
        [
          "Container restarts in one Pod",
          "emptyDir survives"
        ],
        [
          "Whole Pod replaced",
          "New emptyDir"
        ],
        [
          "Storage request",
          "PVC"
        ],
        [
          "Storage resource",
          "PV"
        ]
      ],
      "next": "You know what has to survive. How do you ask for a small disk without picking a particular machine?"
    },
    {
      "title": "Ask for a disk",
      "hook": "The test writer needs one small disk. You don’t know which worker it will land on. Let the cluster pick storage that the worker can actually use.",
      "tip": "Pending can be expected before the first Pod uses a claim. Check the StorageClass binding mode, then read the claim’s events before changing the request.",
      "docs": [
        "https://kubernetes.io/docs/concepts/storage/storage-classes/",
        "https://kubernetes.io/docs/concepts/storage/dynamic-provisioning/",
        "https://kubernetes.io/docs/concepts/storage/persistent-volumes/",
        "https://kubernetes.io/docs/concepts/storage/volumes/"
      ],
      "steps": [
        {
          "title": "Check what the lab offers",
          "body": "Use only the disposable local cluster named `chaigpt-lab` from Setup. Check `kubectl config current-context` against Setup before making changes. Stop if it differs. A `StorageClass` describes a kind of storage and how to provide it. `get storageclass` lists your choices. Replace the example `lab-disk` with your lab’s actual class. If none is available or costs are possible, follow on screen.",
          "source": "Practice terminal · selected columns",
          "code": "kubectl get storageclass",
          "output": "NAME       VOLUMEBINDINGMODE\nlab-disk   WaitForFirstConsumer",
          "flow": [
            "StorageClass",
            "lab-disk",
            "Wait for Pod"
          ],
          "note": "Use the default namespace of your disposable chaigpt-lab profile for both storage lessons. Check that history-lab and chat-history are unused.",
          "parts": [
            [
              "get storageclass",
              "List storage classes across the cluster."
            ],
            [
              "VOLUMEBINDINGMODE",
              "See whether storage can be bound immediately or waits for a Pod."
            ]
          ]
        },
        {
          "title": "Name the request",
          "body": "Create `history-claim.yaml`. A `PersistentVolumeClaim` requests storage. This one is named `chat-history`. Under `spec`, replace `lab-disk` with a class you actually have. If your class is marked (default), you can omit the entire `storageClassName` line. A provisioner can create a new volume to meet the request. This is called dynamic provisioning.",
          "source": "history-claim.yaml · first half",
          "code": "apiVersion: v1\nkind: PersistentVolumeClaim\nmetadata:\n  name: chat-history\nspec:\n  storageClassName: lab-disk",
          "output": "",
          "flow": [
            "chat-history",
            "lab-disk",
            "Provisioner"
          ],
          "note": "A claim can also pair with a suitable existing volume.",
          "parts": []
        },
        {
          "title": "How much storage, and who writes?",
          "body": "Continue inside `spec`, lining up `accessModes` and `resources` with `storageClassName`. The dash adds one requested mode. `ReadWriteOnce` allows read-write mounting on one node at a time. Several Pods on that same node may still use it. Under `resources.requests`, `storage: 1Gi` asks for at least one gibibyte, or 1,024 MiB.",
          "source": "history-claim.yaml · second half",
          "code": "  accessModes:\n  - ReadWriteOnce\n  resources:\n    requests:\n      storage: 1Gi",
          "output": "",
          "flow": [
            "1 GiB requested",
            "ReadWriteOnce",
            "One node"
          ],
          "note": "This mode does not enforce one writer Pod. Our lab chooses to run only one.",
          "parts": []
        },
        {
          "title": "Submit the claim by itself",
          "body": "Confirm the context is `chaigpt-lab` and the namespace is `default`. Use the file in My Kit with the class change from step 2. `apply` submits the request and `-f` names its file. Creation confirms that the claim exists. Has it been paired with storage yet?",
          "source": "Practice terminal",
          "code": "kubectl apply -f history-claim.yaml",
          "output": "persistentvolumeclaim/chat-history created",
          "flow": [
            "YAML file",
            "API server",
            "Claim created"
          ],
          "note": "Replace lab-disk first. Immediate binding is normal with some default classes.",
          "parts": [
            [
              "apply",
              "Create or update the claim defined in the file."
            ],
            [
              "-f history-claim.yaml",
              "Read the storage request saved locally."
            ]
          ]
        },
        {
          "title": "The claim says Pending. Is it broken?",
          "body": "`pvc` is short for `PersistentVolumeClaim`. `get pvc chat-history` reads this request. `Pending` means it hasn’t bound to a volume yet. Remember `WaitForFirstConsumer`? The first consumer is a Pod that uses the claim. Waiting lets Kubernetes consider where the Pod can run before choosing storage. An immediate class might already show `Bound`.",
          "source": "Practice terminal · excerpt",
          "code": "kubectl get pvc chat-history",
          "output": "NAME           STATUS    VOLUME\nchat-history   Pending",
          "flow": [
            "Claim exists",
            "No Pod yet",
            "Waiting"
          ],
          "note": "If it stays Pending after the Pod appears, inspect the claim’s events.",
          "parts": [
            [
              "get pvc",
              "Read storage claims in this namespace."
            ],
            [
              "chat-history",
              "Show only this named claim."
            ],
            [
              "STATUS",
              "Pending means unbound. Bound means a volume has been assigned."
            ]
          ]
        },
        {
          "title": "Connect a practice Pod to the claim",
          "body": "Start `history-pod.yaml`. The Pod `history-lab` has one container named `writer`. The small BusyBox image includes file tools. `command` starts `sleep` with `3600` seconds so we can run commands inside. Under `volumes`, `claimName` points to the existing claim. The Pod calls that volume `history`. The matching `volumeMounts` entry makes it available at `/data` inside the container. The lab permits this image and has a writable mount.",
          "source": "history-pod.yaml · under spec",
          "code": "  containers:\n  - name: writer\n    image: busybox:1.37\n    command: [\"sleep\", \"3600\"]\n    volumeMounts:\n    - name: history\n      mountPath: /data\n  volumes:\n  - name: history\n    persistentVolumeClaim:\n      claimName: chat-history",
          "output": "",
          "flow": [
            "/data",
            "history",
            "chat-history"
          ],
          "note": "The full file in My Kit includes the Pod header. The program still uses /data.",
          "parts": []
        },
        {
          "title": "Give the scheduler a consumer",
          "body": "Save the complete Pod file from My Kit. Run `apply -f history-pod.yaml` in the same namespace as the claim. The scheduler can now consider the writer’s placement. The provisioner supplies storage, the claim binds, and the node can mount the volume before it starts the container. That can take time.",
          "source": "Practice terminal",
          "code": "kubectl apply -f history-pod.yaml",
          "output": "pod/history-lab created",
          "flow": [
            "Pod submitted",
            "Claim binds",
            "Disk mounted"
          ],
          "note": "The response says the Pod was created. Next, verify the disk and the writer.",
          "parts": [
            [
              "apply",
              "Submit the Pod that uses the existing claim."
            ],
            [
              "-f history-pod.yaml",
              "Read the full writer Pod configuration."
            ]
          ]
        },
        {
          "title": "Read the binding and the events",
          "body": "`describe pvc chat-history` shows which volume the claim got and what happened while it waited. Here `Bound` and `Volume` identify the pairing. `Used By` shows the Pod referencing it. If your claim is still waiting, look under Events for a missing storage class, provisioning errors or a wait for a Pod. Keep this claim for the next lesson.",
          "source": "Practice terminal · excerpt",
          "code": "kubectl describe pvc chat-history",
          "output": "Status:      Bound\nVolume:      pvc-82ae\nAccess Modes: RWO\nUsed By:     history-lab\nEvents:\n  Normal  ProvisioningSucceeded",
          "flow": [
            "chat-history",
            "Bound",
            "pvc-82ae"
          ],
          "note": "RWO abbreviates ReadWriteOnce. Your generated volume name will differ.",
          "parts": [
            [
              "describe pvc",
              "Show details and recent events for a claim."
            ],
            [
              "chat-history",
              "Inspect this storage request, not the Pod."
            ]
          ]
        }
      ],
      "files": [
        [
          "history-claim.yaml",
          "apiVersion: v1\nkind: PersistentVolumeClaim\nmetadata:\n  name: chat-history\nspec:\n  storageClassName: lab-disk  # Replace with your class or omit this line for the default.\n  accessModes:\n  - ReadWriteOnce\n  resources:\n    requests:\n      storage: 1Gi"
        ],
        [
          "history-pod.yaml",
          "apiVersion: v1\nkind: Pod\nmetadata:\n  name: history-lab\nspec:\n  containers:\n  - name: writer\n    image: busybox:1.37\n    command: [\"sleep\", \"3600\"]\n    volumeMounts:\n    - name: history\n      mountPath: /data\n  volumes:\n  - name: history\n    persistentVolumeClaim:\n      claimName: chat-history"
        ]
      ],
      "recap": [
        [
          "Storage option",
          "StorageClass"
        ],
        [
          "Request in the namespace",
          "chat-history"
        ],
        [
          "One node at a time",
          "ReadWriteOnce"
        ],
        [
          "Storage assigned",
          "Bound"
        ]
      ],
      "next": "Keep the writer Pod and claim for 7.3. Can you leave a message for a replacement Pod and prove it reads the same bytes?"
    },
    {
      "title": "Prove the file survives",
      "hook": "Your claim is Bound. Before trusting it with anything valuable, write a made-up line, replace only the writer Pod and read that line again.",
      "tip": "Check which object a delete command targets. Deleting the practice Pod leaves its separate claim in place. Deleting a claim can lead to the underlying storage being deleted.",
      "docs": [
        "https://kubernetes.io/docs/concepts/storage/persistent-volumes/",
        "https://kubernetes.io/docs/concepts/storage/storage-classes/",
        "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_exec/",
        "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_wait/"
      ],
      "steps": [
        {
          "title": "Wait for the writer",
          "body": "Continue with the disposable lab from 7.2. `wait` pauses until the named Pod meets a condition. `--for=condition=Ready` asks for readiness, and `--timeout=90s` limits how long your terminal waits. If the command times out, the Pod still exists. Stop and check its Events and the claim before writing. Nothing here needs live chat data.",
          "source": "Practice terminal",
          "code": "kubectl wait --for=condition=Ready pod/history-lab --timeout=90s",
          "output": "pod/history-lab condition met",
          "flow": [
            "history-lab",
            "Ready",
            "Writer available"
          ],
          "note": "This Pod only runs a sleeping test container. Readiness here lets us start the file test.",
          "parts": [
            [
              "wait",
              "Watch the named object until the requested condition is met."
            ],
            [
              "--for=condition=Ready",
              "Wait for the Pod’s Ready condition to become true."
            ],
            [
              "pod/history-lab",
              "Resource type and name separated by a slash."
            ],
            [
              "--timeout=90s",
              "Give up waiting after 90 seconds without deleting the Pod."
            ]
          ]
        },
        {
          "title": "Write one harmless marker",
          "body": "Use a POSIX shell or PowerShell. `exec` runs a command in the Pod’s only container. After `--`, `sh -c` tells its shell to run the quoted text. The single quotes keep your laptop from interpreting `>>`. Inside the container, `echo` prints a line and `>>` appends it to the file, creating it if needed. Use only fake text on this fresh lab volume.",
          "source": "Practice terminal",
          "code": "kubectl exec history-lab -- sh -c 'echo first-chat >> /data/chat.txt'",
          "output": "",
          "flow": [
            "first-chat",
            "/data/chat.txt",
            "pvc-82ae"
          ],
          "note": "Before writing, run kubectl config current-context and match it to Setup’s chaigpt-lab context. Stop on a mismatch. The write itself prints nothing.",
          "parts": [
            [
              "exec history-lab",
              "Run a command in the only container of this Pod."
            ],
            [
              "--",
              "End kubectl options."
            ],
            [
              "sh -c",
              "Run the quoted script in the container’s shell."
            ],
            [
              "echo first-chat",
              "Produce one line of test text."
            ],
            [
              ">> /data/chat.txt",
              "Append the line to the mounted volume without replacing earlier contents."
            ]
          ]
        },
        {
          "title": "Read it before deleting anything",
          "body": "Run `cat` inside `history-lab` to print the file contents. Compare the result with the line you wrote. If it’s missing, check that `/data` is the mount path and `claimName` is `chat-history`. Don’t proceed to the replacement test until this read works.",
          "source": "Practice terminal",
          "code": "kubectl exec history-lab -- cat /data/chat.txt",
          "output": "first-chat",
          "flow": [
            "Writer A",
            "Read file",
            "first-chat"
          ],
          "note": "This proves the first Pod can read the file. We still need a second Pod.",
          "parts": [
            [
              "exec history-lab",
              "Choose the running practice Pod."
            ],
            [
              "-- cat /data/chat.txt",
              "Run cat in the container to read the mounted file."
            ]
          ]
        },
        {
          "title": "Remove only the disposable Pod",
          "body": "Run `kubectl config current-context` again. Proceed only in Setup’s disposable chaigpt-lab cluster and the same practice namespace. `delete pod history-lab` removes the standalone writer. It won’t return by itself. The separately created `chat-history` claim stays bound. What will a new Pod read if it uses that claim?",
          "source": "Practice terminal · removes the lab Pod",
          "code": "kubectl delete pod history-lab",
          "output": "pod \"history-lab\" deleted",
          "flow": [
            "Writer A gone",
            "Claim remains",
            "Disk remains"
          ],
          "note": "Do not delete the PVC. The next Pod needs it.",
          "parts": [
            [
              "delete pod",
              "Stop and remove one Pod from the current namespace."
            ],
            [
              "history-lab",
              "Target only the throwaway practice Pod created in 7.2."
            ]
          ]
        },
        {
          "title": "Start a new Pod with the old claim",
          "body": "Reapply `history-pod.yaml` from 7.2. The `-f` flag points to the Pod file only. Although the Pod has the same name, this is a new object. Its `claimName` still points to `chat-history`. The new container only runs `sleep`, so it can’t have written the marker itself.",
          "source": "Practice terminal",
          "code": "kubectl apply -f history-pod.yaml",
          "output": "pod/history-lab created",
          "flow": [
            "Writer B",
            "chat-history",
            "pvc-82ae"
          ],
          "note": "Wait for the new Pod before reading. Do not run the write command again.",
          "parts": [
            [
              "apply",
              "Create a fresh Pod because the old one was removed."
            ],
            [
              "-f history-pod.yaml",
              "Use the saved Pod file that still references chat-history."
            ]
          ]
        },
        {
          "title": "Allow time to attach the disk",
          "body": "Run the same `wait` command on this new Pod. The node must be able to mount the existing volume. If it times out, check the Pod’s events for mount or scheduling errors before continuing. A successful wait confirms that the replacement writer is ready.",
          "source": "Practice terminal",
          "code": "kubectl wait --for=condition=Ready pod/history-lab --timeout=90s",
          "output": "pod/history-lab condition met",
          "flow": [
            "Writer B",
            "Mount /data",
            "Ready"
          ],
          "note": "Only the Pod changed. We never edited the claim.",
          "parts": [
            [
              "wait --for=condition=Ready",
              "Wait for this new Pod to report Ready."
            ],
            [
              "pod/history-lab",
              "Select the replacement using its reused name."
            ],
            [
              "--timeout=90s",
              "Limit the wait to 90 seconds."
            ]
          ]
        },
        {
          "title": "Read the same line without rewriting it",
          "body": "`exec` now targets the replacement. After `--`, `cat` reads the same path. Seeing `first-chat` proves the line survived this Pod replacement. For the live app, many replicas need consistent history at once. ChaiGPT will use a shared database for that. This one-writer experiment only tests persistence.",
          "source": "Practice terminal",
          "code": "kubectl exec history-lab -- cat /data/chat.txt",
          "output": "first-chat",
          "flow": [
            "Writer B",
            "Same disk",
            "first-chat"
          ],
          "note": "A persistent volume alone provides neither a backup nor coordination between writers.",
          "parts": [
            [
              "exec history-lab",
              "Choose the new Pod with the same name."
            ],
            [
              "-- cat /data/chat.txt",
              "Print the marker without modifying the file."
            ]
          ]
        },
        {
          "title": "Know what cleanup would remove",
          "body": "With permission, `get pv` lists cluster-wide volumes. Find the volume from 7.2. Its reclaim policy applies after claim removal. `Delete` can remove the backing storage too. `Retain` leaves it for an administrator. The replacement Pod and PVC still exist. Keep the disposable profile through Module 9. Then follow 0.2 to remove the entire local lab. If you already retired it, repeat 0.1 before starting 9.1.",
          "source": "Practice terminal · selected columns",
          "code": "kubectl get pv",
          "output": "NAME       RECLAIM POLICY   STATUS\npvc-82ae   Delete           Bound",
          "flow": [
            "Claim released",
            "Policy · Delete",
            "Disk at risk"
          ],
          "note": "Confirm the cluster name before cleanup. The diagram predicts what deleting the claim could do. Do not delete the claim as a test.",
          "parts": [
            [
              "get pv",
              "List PersistentVolumes across the cluster, subject to your permissions."
            ],
            [
              "RECLAIM POLICY",
              "Read the storage disposition after the claim is released."
            ]
          ]
        }
      ],
      "files": [],
      "recap": [
        [
          "Leave a marker",
          "echo with >>"
        ],
        [
          "Read without writing",
          "cat"
        ],
        [
          "Keep data across Pods",
          "Reuse the PVC"
        ],
        [
          "After claim release",
          "Reclaim policy"
        ]
      ],
      "next": "A teammate repeats the experiment. Their claim waits, their Pod moves, and they ask which object is safe to remove. What would you tell them?"
    }
  ],
  "quiz": {
    "hook": "Before ending the lab, a teammate sends three snapshots from a separate practice run. Trace the file through each one.",
    "questions": [
      {
        "q": "The writer crashed and restarted inside the same Pod. Its test line was still there. The line vanished only after a new Pod took over. Which volume explains both results?",
        "o": [
          "A new disk shared by both writers.",
          "An emptyDir owned by the first Pod.",
          "A single claim reused by both Pods.",
          "A Service selecting the new writer."
        ],
        "a": 1,
        "why": "An emptyDir belongs to one Pod. It survives a container restart in that Pod, but a replacement receives fresh storage.",
        "review": 1,
        "source": "Writer log",
        "code": "Same Pod, restarted    first-chat\nNew Pod, same path     missing",
        "flow": [
          "Old Pod",
          "New Pod",
          "File missing"
        ],
        "note": "Both containers opened /data/chat.txt."
      },
      {
        "q": "A new claim is Pending. The class waits for a consumer and no Pod references the claim. What should your teammate do next?",
        "o": [
          "Delete the storage class.",
          "Change the app’s Service port.",
          "Keep creating more claims.",
          "Create the planned Pod that references this claim."
        ],
        "a": 3,
        "why": "This class waits for a Pod before binding storage. A Pod that references the claim gives the scheduler the information needed to choose suitable storage.",
        "review": 2,
        "source": "Claim report",
        "code": "Class    WaitForFirstConsumer\nClaim    Pending\nUsed By  <none>",
        "flow": [
          "Claim",
          "No consumer",
          "Pending"
        ],
        "note": "The practice provisioner is installed and healthy."
      },
      {
        "q": "You need to repeat the replacement test without losing the marker. Which action keeps the original storage request?",
        "o": [
          "Delete only the practice Pod and recreate it with the same claimName.",
          "Delete the claim and recreate it with the same name.",
          "Change the new Pod to use emptyDir.",
          "Mount a new claim at the old path."
        ],
        "a": 0,
        "why": "Keep the original claim bound. Deleting it may delete the disk under this reclaim policy. Reusing a path or creating a new claim with the same name cannot guarantee the same data.",
        "review": 3,
        "source": "Practice storage",
        "code": "Claim      chat-history\nVolume     pvc-82ae\nPolicy     Delete",
        "flow": [
          "history-lab",
          "chat-history",
          "pvc-82ae"
        ],
        "note": "Preserve the binding while changing the writer."
      }
    ],
    "next": "The live app now keeps chat history in a shared database. At 3 AM the old transcripts are intact, but new requests time out. Where do you look first?"
  }
};
