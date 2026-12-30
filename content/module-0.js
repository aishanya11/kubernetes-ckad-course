course.modules[0] = {
  "title": "Setup",
  "story": "Optional local lab",
  "lessons": [
    {
      "title": "Start a local cluster",
      "hook": "You can read the story without installing anything. For hands-on labs, use a disposable local cluster called chaigpt-lab. This walkthrough uses Docker and Minikube.",
      "tip": "A context tells kubectl which cluster and credentials to use. Check it every time you return to a terminal. A namespace alone does not protect a different cluster.",
      "docs": [
        "https://kubernetes.io/docs/tasks/tools/",
        "https://minikube.sigs.k8s.io/docs/start/",
        "https://minikube.sigs.k8s.io/docs/drivers/docker/",
        "https://minikube.sigs.k8s.io/docs/commands/start/",
        "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_get/"
      ],
      "steps": [
        {
          "title": "Choose the right tools for your computer",
          "body": "Use the installation links below for your operating system. Install Docker with Linux containers, Minikube, and kubectl. Start Docker. Allow at least 2 CPUs, 2 GB of free memory, 20 GB of free disk and internet for downloads. If your computer can’t spare that, continue with 1.1 and come back later.",
          "code": "Docker → runs the local node\nMinikube → creates the cluster\nkubectl → sends instructions",
          "output": "",
          "flow": [
            "Your terminal",
            "kubectl",
            "Local practice cluster"
          ],
          "note": "Install tools on your own computer.",
          "source": "Before you start",
          "parts": []
        },
        {
          "title": "Is Docker actually running?",
          "body": "Open a terminal and enter the command. A version under Server means the engine responded. If you see a connection error, start Docker and wait until the engine is ready. Do not continue with the Docker driver until this works.",
          "code": "docker info",
          "output": "Server:\n  Server Version: …",
          "flow": [
            "Docker command",
            "Docker engine",
            "Server responds"
          ],
          "note": "Look for the Server section.",
          "source": "Example terminal",
          "parts": [
            [
              "docker info",
              "Ask the Docker engine for its status."
            ]
          ]
        },
        {
          "title": "Make sure the practice name is free",
          "body": "A profile is a named local cluster. On a fresh install this command can exit with an error because the list is empty. That’s fine. If you see a table instead, check the names. Stop if chaigpt-lab belongs to someone else. If your own lab is already running, skip creation and check the context.",
          "code": "minikube profile list",
          "output": "Exiting due to MK_USAGE_NO_PROFILE:\nNo minikube profile was found.",
          "flow": [
            "Profiles",
            "Check the names",
            "Reserve chaigpt-lab"
          ],
          "note": "On a fresh install this is expected. Go to the next step.",
          "source": "Example terminal",
          "parts": [
            [
              "minikube profile list",
              "Show the local clusters that Minikube knows about."
            ]
          ]
        },
        {
          "title": "Create your practice cluster",
          "body": "Before starting, note the result of `kubectl config current-context` so you can switch back later. Minikube downloads a base image and Kubernetes, then starts a node in Docker. The progress bar may pause on the first run. Wait for the final confirmation. This normally changes the active kubectl context.",
          "code": "minikube start -p chaigpt-lab --driver=docker",
          "output": "… kubectl is now configured to use \"chaigpt-lab\" …",
          "flow": [
            "Minikube",
            "Docker driver",
            "chaigpt-lab"
          ],
          "note": "First startup downloads images.",
          "source": "Example terminal",
          "parts": [
            [
              "start",
              "Create or resume a cluster."
            ],
            [
              "-p chaigpt-lab",
              "Use only this named profile."
            ],
            [
              "--driver=docker",
              "Use the running Docker engine for the node."
            ]
          ]
        },
        {
          "title": "Check where commands will go",
          "body": "A context selects the connection kubectl will use. Confirm that the output exactly matches your own new profile. If it differs, stop before running any create, apply or delete commands. Return to your lab terminal and restart the named profile if needed.",
          "code": "kubectl config current-context",
          "output": "chaigpt-lab",
          "flow": [
            "kubectl",
            "Current context",
            "chaigpt-lab"
          ],
          "note": "If this prints another name, stop. The next step should target only chaigpt-lab.",
          "source": "Example terminal",
          "parts": [
            [
              "config",
              "Read kubectl connection settings."
            ],
            [
              "current-context",
              "Print the selected context without changing it."
            ]
          ]
        },
        {
          "title": "Wait for the node to be ready",
          "body": "A node is the machine that runs your containers. When we first checked, our node was `NotReady` even though Minikube had finished. Repeat this command until you see `Ready`. Only then move on. If it stays NotReady, run `minikube status -p chaigpt-lab` to check the cluster.",
          "code": "kubectl get nodes --context=chaigpt-lab",
          "output": "NAME          STATUS\nchaigpt-lab   Ready",
          "flow": [
            "One local cluster",
            "One node",
            "Ready"
          ],
          "note": "It can take a little longer for the node to become Ready after startup.",
          "source": "Example terminal",
          "parts": [
            [
              "get nodes",
              "List machines registered with Kubernetes."
            ],
            [
              "--context",
              "Use chaigpt-lab for this command explicitly."
            ]
          ]
        }
      ],
      "files": [],
      "recap": [
        [
          "Runs the local node",
          "Docker"
        ],
        [
          "Creates the cluster",
          "Minikube"
        ],
        [
          "Talks to Kubernetes",
          "kubectl"
        ],
        [
          "Selects the connection",
          "Context"
        ]
      ],
      "next": "Now send a small task to the node and check what actually ran."
    },
    {
      "title": "Run your first smoke test",
      "hook": "The node says Ready. Can it download a public image, run one program and return a message? This small test is safe to repeat after removing the test Pod.",
      "tip": "A program that prints a line and exits can be successful without staying Running. Look for Completed and check the printed message.",
      "docs": [
        "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_run/",
        "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_logs/",
        "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_delete/",
        "https://minikube.sigs.k8s.io/docs/commands/stop/",
        "https://minikube.sigs.k8s.io/docs/commands/delete/"
      ],
      "steps": [
        {
          "title": "Confirm the target again",
          "body": "Only use the disposable profile you created in 0.1. This exercise needs access to the public BusyBox image. A Pod is the unit Kubernetes starts for you. This Pod will run just one small container.",
          "code": "kubectl config current-context",
          "output": "chaigpt-lab",
          "flow": [
            "Terminal",
            "Context",
            "chaigpt-lab"
          ],
          "note": "Stop on a mismatch.",
          "source": "Example terminal",
          "parts": [
            [
              "config current-context",
              "Verify the selected cluster before creating anything."
            ]
          ]
        },
        {
          "title": "Ask the Pod to print a line",
          "body": "The name is `chai-check`. Run the command as one line. After the separator, `echo` prints the message and exits. We only want it to run once. If the name already exists, inspect it first. Do not remove a Pod you didn’t create.",
          "code": "kubectl run chai-check --context=chaigpt-lab --image=busybox:1 --restart=Never --command -- echo hello-chai",
          "output": "pod/chai-check created",
          "flow": [
            "chai-check",
            "BusyBox container",
            "echo hello-chai"
          ],
          "note": "The image contains simple terminal tools.",
          "source": "Example terminal",
          "parts": [
            [
              "run chai-check",
              "Create a standalone Pod with this name."
            ],
            [
              "--context",
              "Target only chaigpt-lab."
            ],
            [
              "--image",
              "Download the public busybox:1 image if needed."
            ],
            [
              "--restart",
              "Never prevents the container restarting after it exits."
            ],
            [
              "--command",
              "Use an explicit executable in the container."
            ],
            [
              "-- echo hello-chai",
              "End kubectl options and run echo with one argument."
            ]
          ]
        },
        {
          "title": "Read the result",
          "body": "Check STATUS before opening the logs. On a fresh cluster we saw `Pending` first. You may also see `ContainerCreating` or briefly `Running`. Repeat this read-only command until it says `Completed`. The program has exited, so zero containers are ready. If the image fails to download, inspect Events with `kubectl describe pod chai-check --context=chaigpt-lab`.",
          "code": "kubectl get pod chai-check --context=chaigpt-lab",
          "output": "NAME         READY   STATUS\nchai-check   0/1     Completed",
          "flow": [
            "Pending",
            "Running",
            "Completed · 0/1"
          ],
          "note": "0/1 is expected once the program exits.",
          "source": "Example terminal",
          "parts": [
            [
              "get pod chai-check",
              "Show this Pod’s current status."
            ],
            [
              "--context",
              "Read the named local cluster."
            ]
          ]
        },
        {
          "title": "Check the message",
          "body": "You can still read the output of the completed container while the Pod and its logs are available. If the expected line appears, your cluster can run a container and return its output.",
          "code": "kubectl logs chai-check --context=chaigpt-lab",
          "output": "hello-chai",
          "flow": [
            "echo",
            "Output captured",
            "hello-chai"
          ],
          "note": "No message yet? Check the previous step. Early log requests can return an empty result.",
          "source": "Example terminal",
          "parts": [
            [
              "logs chai-check",
              "Read the output of the Pod’s only container."
            ],
            [
              "--context",
              "Contact the practice profile."
            ]
          ]
        },
        {
          "title": "Remove just the test Pod",
          "body": "This removes your test Pod and its accessible logs. Repeat the get command from step 3 to verify that it now returns NotFound. You can keep the cluster running for another lab.",
          "code": "kubectl delete pod chai-check --context=chaigpt-lab",
          "output": "pod \"chai-check\" deleted from default namespace",
          "flow": [
            "Test Pod removed",
            "Cluster stays",
            "Ready for another test"
          ],
          "note": "Only delete the Pod you made here.",
          "source": "Example terminal",
          "parts": [
            [
              "delete pod chai-check",
              "Remove this one Pod, not the cluster."
            ],
            [
              "--context",
              "Restrict the request to chaigpt-lab."
            ]
          ]
        },
        {
          "title": "Pause the cluster between sessions",
          "body": "Optional. Keep the cluster running if you want to start the storage lab now. Stopping it releases running resources but keeps your work. Run `minikube start -p chaigpt-lab --driver=docker` to resume, then repeat the context and Ready checks from 0.1.",
          "code": "minikube stop -p chaigpt-lab",
          "output": "… stopped …",
          "flow": [
            "Running",
            "Stopped",
            "Resume with start"
          ],
          "note": "Optional. Skip this if you are continuing now.",
          "source": "Example terminal",
          "parts": [
            [
              "stop",
              "Pause this local cluster."
            ],
            [
              "-p chaigpt-lab",
              "Select only the profile created in Setup."
            ]
          ]
        },
        {
          "title": "Retire a finished lab",
          "body": "Skip this until you’ve finished the storage lab and Module 9. Confirm the profile name with `minikube profile list`. This removes the whole local cluster, including the practice disk. Save anything you need first. To return to the context you recorded in 0.1, run `kubectl config use-context NAME` with its actual name. Verify with `kubectl config current-context`.",
          "code": "minikube delete -p chaigpt-lab",
          "output": "… deleted …",
          "flow": [
            "Check profile name",
            "Delete local cluster",
            "Lab data removed"
          ],
          "note": "Optional and destructive. Skip this if you need the lab again.",
          "source": "Example terminal",
          "parts": [
            [
              "delete",
              "Remove the local profile and its cluster data permanently."
            ],
            [
              "-p chaigpt-lab",
              "Choose this one named lab."
            ]
          ]
        }
      ],
      "files": [],
      "recap": [
        [
          "Run a test",
          "kubectl run"
        ],
        [
          "See the result",
          "kubectl logs"
        ],
        [
          "Pause the profile",
          "minikube stop"
        ],
        [
          "Discard the profile",
          "minikube delete"
        ]
      ],
      "next": "Time to meet ChaiGPT. In the story, one machine is about to get much busier."
    }
  ]
};
