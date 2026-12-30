course.modules[4] = {
  "title": "Rollouts",
  "story": "Move live chats from v2 to v3 and rehearse a rollback when a later build breaks replies.",
  "lessons": [
    {
      "title": "Make room for v3",
      "hook": "The beta chats are in. Your friend likes the v3 demo and asks to switch everyone over. Five v2 Pods are answering chats. What happens if all five stop while the new models download?",
      "tip": "A change under spec.template starts a new rollout. Changing only replicas changes the count. Look for the indentation before deciding which will happen.",
      "docs": [
        "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/",
        "https://kubernetes.io/docs/concepts/workloads/pods/probes/",
        "https://kubernetes.io/docs/concepts/workloads/pods/init-containers/"
      ],
      "steps": [
        {
          "title": "Keep one seat free for the first download",
          "body": "A rollout replaces Pods made from an old recipe with Pods made from a new one. Each new v3 Pod needs time to download its model. If all five v2 Pods stop first, who answers incoming chats? Let’s keep five serving and start one extra Pod. In the local lab, the setup container copies a small model, so you might see the rollout finish much faster.",
          "source": "Rehearsal plan",
          "code": "Before    v2 v2 v2 v2 v2\nDuring    v2 v2 v2 v2 v2  + v3\nAfter     v3 v3 v3 v3 v3",
          "output": "",
          "flow": [
            "5 serving",
            "1 starting",
            "5 updated"
          ],
          "note": "The extra Pod needs spare space on a worker.",
          "parts": []
        },
        {
          "title": "Tell Kubernetes how many it may replace",
          "body": "Open `release-v2.yaml` in My Kit. Under the Deployment’s `spec`, `replicas` is our normal target. `strategy` describes how to change versions. `RollingUpdate` replaces Pods in batches. Its settings go one level deeper, under `rollingUpdate`. `maxSurge: 1` permits one extra active Pod. `maxUnavailable: 0` tells the rollout to keep five available before it removes old capacity. A separate machine failure can still interrupt service.",
          "source": "release-v2.yaml · Deployment settings",
          "code": "spec:\n  replicas: 5\n  strategy:\n    type: RollingUpdate\n    rollingUpdate:\n      maxSurge: 1\n      maxUnavailable: 0",
          "output": "",
          "flow": [
            "5 available",
            "6 active at most",
            "Retire one old Pod"
          ],
          "note": "Terminating Pods can still use resources as they shut down.",
          "parts": []
        },
        {
          "title": "What counts as ready to chat?",
          "body": "Recall the gap between Running and Ready in 2.2. Our app has a small HTTP endpoint, a URL it answers on port `8080`. It returns `503` while loading and `200` once it can answer. A `readinessProbe` tells the node to ask that question. Put it under the `app` container, alongside `image`. `httpGet` requests the specified path and port. `periodSeconds` sets the usual interval. A failed readiness check keeps the Pod unready. It doesn’t restart the app.",
          "source": "release-v2.yaml · app container",
          "code": "      - name: app\n        image: chaigpt:v2\n        readinessProbe:\n          httpGet:\n            path: /ready\n            port: 8080\n          periodSeconds: 5",
          "output": "",
          "flow": [
            "GET /ready",
            "503 · wait",
            "200 · ready"
          ],
          "note": "A readiness check is only as useful as what the app checks.",
          "parts": []
        },
        {
          "title": "Start the five-copy rehearsal",
          "body": "Assume a fresh, empty namespace called `chat` is selected in a separate practice cluster. A namespace groups resources. In My Kit, `release-v2.yaml` calls the container `app` instead of `chaigpt` from 1.3, matching 3.2. The Deployment is still named `chaigpt`. `apply` sends the desired configuration to Kubernetes. `-f` selects the local file. Here it creates our rehearsal Deployment.",
          "source": "Practice terminal · example",
          "code": "kubectl apply -f release-v2.yaml",
          "output": "deployment.apps/chaigpt created",
          "flow": [
            "release-v2.yaml",
            "Deployment",
            "v2 ReplicaSet"
          ],
          "note": "Creation confirms the request was accepted. Pods may still be starting.",
          "parts": [
            [
              "apply",
              "Create the resource or apply changes to an existing one."
            ],
            [
              "-f release-v2.yaml",
              "Read the complete practice Deployment file in this folder."
            ]
          ]
        },
        {
          "title": "Wait for a clean starting point",
          "body": "Use `get deployment` to ask for the current state of the Deployment named `chaigpt`. `READY` compares ready Pods with the target. `UP-TO-DATE` counts Pods built from the current template. `AVAILABLE` counts those ready for long enough to serve. We didn’t require an extra waiting period, so a ready Pod can become available immediately. Check again if fewer than five are available.",
          "source": "Practice terminal · example",
          "code": "kubectl get deployment chaigpt",
          "output": "NAME      READY   UP-TO-DATE   AVAILABLE\nchaigpt   5/5     5            5",
          "flow": [
            "5 requested",
            "5 ready",
            "5 available"
          ],
          "note": "All five Pods still use v2.",
          "parts": [
            [
              "get deployment",
              "Show a snapshot of Deployment state."
            ],
            [
              "chaigpt",
              "Choose our named Deployment in the current namespace."
            ]
          ]
        }
      ],
      "files": [
        [
          "release-v2.yaml",
          "apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: chaigpt\nspec:\n  replicas: 5\n  strategy:\n    type: RollingUpdate\n    rollingUpdate:\n      maxSurge: 1\n      maxUnavailable: 0\n  selector:\n    matchLabels:\n      app: chaigpt\n  template:\n    metadata:\n      labels:\n        app: chaigpt\n    spec:\n      containers:\n      - name: app\n        image: chaigpt:v2\n        readinessProbe:\n          httpGet:\n            path: /ready\n            port: 8080\n          periodSeconds: 5"
        ]
      ],
      "recap": [
        [
          "Replace Pods in batches",
          "RollingUpdate"
        ],
        [
          "Allow an extra active Pod",
          "maxSurge"
        ],
        [
          "Limit lost capacity",
          "maxUnavailable"
        ],
        [
          "Ask the app if it can serve",
          "readinessProbe"
        ]
      ],
      "next": "The rehearsal is ready. Which parts of the v3 Pod from 2.4 need to move into this Deployment?"
    },
    {
      "title": "Follow a rolling update",
      "hook": "The first rehearsal request comes in. “Can’t we just change v2 to v3?” Remember what the downloader and the log shipper did in Module 2.",
      "tip": "A rollout can complete even if the app returns the wrong answers. Send a real test question after checking Kubernetes status.",
      "docs": [
        "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/",
        "https://kubernetes.io/docs/concepts/storage/volumes/",
        "https://kubernetes.io/docs/concepts/workloads/pods/probes/"
      ],
      "steps": [
        {
          "title": "Move the whole Pod recipe",
          "body": "In 2.4, `v3.yaml` described one Pod. In `release-v3.yaml`, the Deployment still owns the count and strategy. Inside `spec.template.spec`, replace the old container list with the Pod’s setup, containers and volumes. Keep the `app: chaigpt` template label and selector. Leave out the standalone Pod’s name. The ReplicaSet gives each new Pod its own name.",
          "source": "release-v3.yaml · setup inside template",
          "code": "  template:\n    metadata:\n      labels:\n        app: chaigpt\n    spec:\n      initContainers:\n      - name: get-model\n        image: get-model:v1\n        volumeMounts:\n        - name: model\n          mountPath: /model",
          "output": "",
          "flow": [
            "Deployment",
            "Pod template",
            "get-model first"
          ],
          "note": "A new Pod starts with a fresh model directory.",
          "parts": []
        },
        {
          "title": "Reconnect both folders",
          "body": "Use the `app` image tagged `v3` and keep the readiness check from 4.1. The downloader and app both mount the `model` volume. The app and shipper both mount `logs`. Each Pod has its own pair of temporary folders. Changing the image alone would have left v3 looking for a model that nobody downloaded. Compare the full files in My Kit before applying.",
          "source": "release-v3.yaml · inside app",
          "code": "      - name: app\n        image: chaigpt:v3\n        readinessProbe:\n          httpGet:\n            path: /ready\n            port: 8080\n          periodSeconds: 5\n        volumeMounts:\n        - name: model\n          mountPath: /model\n        - name: logs\n          mountPath: /logs",
          "output": "",
          "flow": [
            "get-model",
            "app reads /model",
            "shipper reads /logs"
          ],
          "note": "The app writes each chat log to /logs.",
          "parts": []
        },
        {
          "title": "Send the new recipe",
          "body": "`apply` reads `release-v3.yaml` after `-f`. Its name and namespace point to the same Deployment. The updated Pod template creates a new revision, a numbered version of the recipe. The Deployment manages a new ReplicaSet for v3 alongside the v2 one. Existing containers keep their original image.",
          "source": "Practice terminal · example",
          "code": "kubectl apply -f release-v3.yaml",
          "output": "deployment.apps/chaigpt configured",
          "flow": [
            "1 Deployment",
            "2 ReplicaSets",
            "5 old + 1 new"
          ],
          "note": "Both versions can run at the same time.",
          "parts": [
            [
              "apply",
              "Apply the changed Deployment specification."
            ],
            [
              "-f release-v3.yaml",
              "Use the full v3 template including both volumes and the downloader."
            ]
          ]
        },
        {
          "title": "See which version is still working",
          "body": "`get rs` lists ReplicaSets. `-l app=chaigpt` filters by the label from 3.2. The older set has five ready Pods. The newer set wants one and has created one, but it’s still loading. When the first v3 Pod is available, the Deployment can reduce the old count by one and ask for another v3 Pod. The suffixes identify different templates, not version numbers.",
          "source": "Practice terminal · example",
          "code": "kubectl get rs -l app=chaigpt",
          "output": "NAME                DESIRED  CURRENT  READY\nchaigpt-7d4b9       5        5        5\nchaigpt-689cf       1        1        0",
          "flow": [
            "v2 · 5 ready",
            "v3 · 0 of 1 ready",
            "Wait for v3"
          ],
          "note": "Snapshot while the first model downloads. Names vary.",
          "parts": [
            [
              "get rs",
              "List ReplicaSets in the current namespace."
            ],
            [
              "-l app=chaigpt",
              "Show only resources carrying the label app=chaigpt."
            ]
          ]
        },
        {
          "title": "Wait for the last replacement",
          "body": "`rollout status` watches the update. `deployment/chaigpt` combines the resource type with its name. By default this command waits. `--timeout=20m` limits this watch to twenty minutes. If the timer expires, the update can keep running. Check the Pods before deciding what to do. In our rehearsal the fifth new Pod becomes available and the old set scales to zero.",
          "source": "Practice terminal · example",
          "code": "kubectl rollout status deployment/chaigpt --timeout=20m",
          "output": "deployment \"chaigpt\" successfully rolled out",
          "flow": [
            "5 updated",
            "5 available",
            "0 old running"
          ],
          "note": "Send a test chat before approving the release.",
          "parts": [
            [
              "rollout status",
              "Watch the current update until completion or an error."
            ],
            [
              "deployment/chaigpt",
              "Select the Deployment named chaigpt."
            ],
            [
              "--timeout=20m",
              "Stop waiting after twenty minutes. This does not cancel the rollout."
            ]
          ]
        },
        {
          "title": "Try the same chat twice",
          "body": "Ask “What did I order?” after telling ChaiGPT you ordered masala chai. Repeat on a second session. The v3 model remembers the drink and keeps the sessions separate. With the practice run verified, the team repeats this release for the five live copies.",
          "source": "Two test sessions",
          "code": "Chat A  I ordered masala chai.\nChat B  I ordered green tea.\nBoth    What did I order?",
          "output": "A       Masala chai.\nB       Green tea.",
          "flow": [
            "Ready",
            "Test passed",
            "Live on v3"
          ],
          "note": "The rehearsal checked a real chat, beyond the readiness URL.",
          "parts": []
        }
      ],
      "files": [
        [
          "release-v3.yaml",
          "apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: chaigpt\nspec:\n  replicas: 5\n  strategy:\n    type: RollingUpdate\n    rollingUpdate:\n      maxSurge: 1\n      maxUnavailable: 0\n  selector:\n    matchLabels:\n      app: chaigpt\n  template:\n    metadata:\n      labels:\n        app: chaigpt\n    spec:\n      initContainers:\n      - name: get-model\n        image: get-model:v1\n        volumeMounts:\n        - name: model\n          mountPath: /model\n      containers:\n      - name: app\n        image: chaigpt:v3\n        readinessProbe:\n          httpGet:\n            path: /ready\n            port: 8080\n          periodSeconds: 5\n        volumeMounts:\n        - name: model\n          mountPath: /model\n        - name: logs\n          mountPath: /logs\n      - name: log-shipper\n        image: log-shipper:v1\n        volumeMounts:\n        - name: logs\n          mountPath: /logs\n      volumes:\n      - name: model\n        emptyDir: {}\n      - name: logs\n        emptyDir: {}"
        ]
      ],
      "recap": [
        [
          "New Pod recipe",
          "New revision"
        ],
        [
          "Compare old and new counts",
          "get rs"
        ],
        [
          "Follow the replacement",
          "rollout status"
        ],
        [
          "Test actual replies",
          "Send a chat"
        ]
      ],
      "next": "Tomorrow’s tiny update only changes the app image. What if the new Pods are ready but the answers are wrong?"
    },
    {
      "title": "Undo a bad release",
      "hook": "A small v3.1 change adds friendlier replies. In rehearsal, every Pod passes its readiness check. Then a test user asks for masala chai and gets an empty answer.",
      "tip": "Revision numbers belong to one Deployment. Inspect the template before undoing a change. A version tag such as v3 is not the same as revision 3.",
      "docs": [
        "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/",
        "https://kubernetes.io/docs/concepts/workloads/pods/probes/"
      ],
      "steps": [
        {
          "title": "Change only the app image",
          "body": "Start from the working v3 rehearsal. This update keeps the same downloader, mounts and shipper, so we can use `set image`. In `app=chaigpt:v3.1`, the part before `=` is the container name under `containers`. The part after it names the image and tag. This changes the live practice object and starts a rollout. Your saved file still specifies v3.",
          "source": "Practice terminal · example",
          "code": "kubectl set image deployment/chaigpt app=chaigpt:v3.1",
          "output": "deployment.apps/chaigpt image updated",
          "flow": [
            "get-model unchanged",
            "app → v3.1",
            "shipper unchanged"
          ],
          "note": "The command changes the template for future Pods.",
          "parts": [
            [
              "set image",
              "Change a container image in the Pod template."
            ],
            [
              "deployment/chaigpt",
              "Use the named rehearsal Deployment."
            ],
            [
              "app=chaigpt:v3.1",
              "Update only the app container with the new image tag."
            ]
          ]
        },
        {
          "title": "A healthy rollout, an empty reply",
          "body": "Watch the rollout again. Allow twenty minutes for the downloads. All five Pods become available, yet the test question gets an empty reply. Our `/ready` check only verifies that the model loaded. Kubernetes cannot tell whether a reply is useful and won’t undo this release on its own.",
          "source": "Practice terminal · example",
          "code": "kubectl rollout status deployment/chaigpt --timeout=20m",
          "output": "deployment \"chaigpt\" successfully rolled out",
          "flow": [
            "5/5 ready",
            "Ask for chai",
            "Empty answer"
          ],
          "note": "The app is running but the feature is broken.",
          "parts": [
            [
              "rollout status",
              "Wait for the latest rollout to finish."
            ],
            [
              "deployment/chaigpt",
              "Watch this Deployment in the current namespace."
            ],
            [
              "--timeout=20m",
              "Limit the watch to twenty minutes. A timeout leaves the rollout running."
            ]
          ]
        },
        {
          "title": "Find the last working recipe",
          "body": "`rollout history` lists retained revisions. In our fresh rehearsal we started with v2, moved to v3, then tried v3.1. `CHANGE-CAUSE` can be blank when nobody recorded a reason for the changes. The revision list alone doesn’t prove which image each used.",
          "source": "Practice terminal · example",
          "code": "kubectl rollout history deployment/chaigpt",
          "output": "REVISION  CHANGE-CAUSE\n1         <none>\n2         <none>\n3         <none>",
          "flow": [
            "1 · initial",
            "2 · candidate",
            "3 · current"
          ],
          "note": "Revision numbers can differ in your own cluster.",
          "parts": [
            [
              "rollout history",
              "List retained versions of the Pod template."
            ],
            [
              "deployment/chaigpt",
              "Look at this Deployment’s history."
            ]
          ]
        },
        {
          "title": "Check revision 2 before choosing it",
          "body": "Revision 2 is an example from the story. Your history may differ. Find the revision you want to inspect and substitute its number in `--revision=2`. Read the image beside the app container. It says `chaigpt:v3`, the version that passed both test chats. The other containers are also in the full template. This command only reads history.",
          "source": "Practice terminal · example",
          "code": "kubectl rollout history deployment/chaigpt --revision=2",
          "output": "Pod Template:\n  Containers:\n   app:\n    Image: chaigpt:v3",
          "flow": [
            "Revision 2",
            "Inspect app image",
            "v3 confirmed"
          ],
          "note": "Output excerpt. Choose a revision you have verified.",
          "parts": [
            [
              "rollout history",
              "Read the rollout record."
            ],
            [
              "deployment/chaigpt",
              "Choose the practice Deployment."
            ],
            [
              "--revision=2",
              "Display the saved template for revision 2."
            ]
          ]
        },
        {
          "title": "Restore the verified template",
          "body": "`rollout undo` starts a replacement using an older template. Here `--to-revision=2` selects the template verified in the story. In the local project, use plain `rollout undo` immediately after the bad release to return to v3. Without that flag, undo targets the previous revision. Kubernetes restores the Pod template, including the containers and mounts. It doesn’t restore deleted chat data or change the desired replica count.",
          "source": "Practice terminal · example",
          "code": "kubectl rollout undo deployment/chaigpt --to-revision=2",
          "output": "deployment.apps/chaigpt rolled back",
          "flow": [
            "v3.1 running",
            "Restore v3 recipe",
            "Replace in batches"
          ],
          "note": "Undo is another rollout. The first response confirms the request.",
          "parts": [
            [
              "rollout undo",
              "Restore an earlier Pod template in this practice Deployment."
            ],
            [
              "deployment/chaigpt",
              "Choose the Deployment to restore."
            ],
            [
              "--to-revision=2",
              "Target the verified retained revision. Check history first."
            ]
          ]
        },
        {
          "title": "Verify the fix with the same question",
          "body": "Wait for `rollout status` to report completion. Then ask for masala chai again. This time you get a full reply. Check that the file you plan to apply next still names `chaigpt:v3`. If it said v3.1, applying it would bring the bug back. Live users never received the broken rehearsal build. Keep this rehearsal Deployment for Module 5.",
          "source": "Practice terminal · example",
          "code": "kubectl rollout status deployment/chaigpt --timeout=20m",
          "output": "deployment \"chaigpt\" successfully rolled out",
          "flow": [
            "v3 available",
            "Repeat failed test",
            "Full reply"
          ],
          "note": "The five live Pods and rehearsal are both on stable v3.",
          "parts": [
            [
              "rollout status",
              "Watch the recovery rollout."
            ],
            [
              "deployment/chaigpt",
              "Select the restored Deployment."
            ],
            [
              "--timeout=20m",
              "Stop the watch after twenty minutes. Inspect progress if it times out."
            ]
          ]
        }
      ],
      "files": [],
      "recap": [
        [
          "Edit one container",
          "set image"
        ],
        [
          "Find a known version",
          "rollout history"
        ],
        [
          "Restore its template",
          "rollout undo"
        ],
        [
          "Verify the change",
          "status + test chat"
        ]
      ],
      "next": "A new release request arrives. Can you spot which signs mean wait, which mean investigate and which mean undo?"
    }
  ],
  "quiz": {
    "hook": "A teammate takes the next rehearsal shift. You have five working v3 Pods and three updates from their terminal. What would you advise?",
    "questions": [
      {
        "q": "Every v3 Pod is busy. A candidate model takes two minutes to load. Which settings let one extra Pod start while protecting all five available copies?",
        "o": [
          "maxSurge 0, maxUnavailable 1",
          "maxSurge 1, maxUnavailable 0",
          "maxSurge 1, maxUnavailable 2",
          "Stop all five and create five new ones"
        ],
        "a": 1,
        "why": "One extra active Pod gives the candidate room to start. Zero unavailable tells the rollout to wait for enough available Pods before reducing old capacity.",
        "review": 1,
        "source": "Practice Deployment",
        "code": "replicas: 5\nSpare capacity: 1 Pod",
        "flow": [
          "5 serving",
          "1 spare slot",
          "Slow startup"
        ],
        "note": "Assume the five existing Pods stay healthy."
      },
      {
        "q": "The terminal stopped watching after five minutes. Did that cancel the rollout?",
        "o": [
          "Yes, Kubernetes restored the last template.",
          "Yes, the extra Pod was deleted.",
          "No. Inspect the ReplicaSets and check progress again.",
          "No. The timeout proves the release succeeded."
        ],
        "a": 2,
        "why": "The timeout belongs to the watch. A new Pod can still be loading. Check the old and new counts before deciding whether to act.",
        "review": 2,
        "source": "Practice terminal",
        "code": "kubectl rollout status deployment/chaigpt --timeout=5m\nTimed out waiting",
        "flow": [
          "Old Pods ready",
          "New Pod starting",
          "Watch ended"
        ],
        "note": "The new Pod has not passed its readiness check yet."
      },
      {
        "q": "The rollout completes but test chats return blank replies. You verified revision 6 worked. Which command restores that template?",
        "o": [
          "kubectl rollout undo deployment/chaigpt --to-revision=6",
          "kubectl rollout history deployment/chaigpt --revision=6",
          "kubectl scale deployment chaigpt --replicas=6",
          "kubectl get rs -l app=chaigpt"
        ],
        "a": 0,
        "why": "History reads a template. Undo applies it. Verify the recovery with rollout status, then retry the exact chat that failed.",
        "review": 3,
        "source": "Release record",
        "code": "Revision 6   Test passed\nRevision 7   Empty replies",
        "flow": [
          "5/5 ready",
          "Bad replies",
          "Restore revision 6"
        ],
        "note": "This rehearsal has its own revision numbers."
      }
    ],
    "next": "Back on stable v3, your friend wants a different greeting for the demo. Should a line of text really need a new image?"
  }
};
