course.modules[9] = {
  "title": "Exam prep",
  "story": "Coach a new hire through a practical deployment, a routing fault and one end-to-end request.",
  "lessons": [
    {
      "title": "Two copies, ready to serve",
      "hook": "The new hire helped diagnose the outage. Now they take the keyboard. Can they run two copies of a small web page and prove both are ready without touching ChaiGPT?",
      "tip": "Read the task once for names and numbers, then again for what must be true at the end. Check the live object after each change.",
      "docs": [
        "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_config/kubectl_config_current-context/",
        "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_create/kubectl_create_namespace/",
        "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_apply/",
        "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_rollout/kubectl_rollout_status/",
        "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_get/",
        "https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/"
      ],
      "steps": [
        {
          "title": "Check where the commands will go",
          "body": "Use your own terminal and the disposable Minikube profile `chaigpt-lab` from Setup. You’ll need `kubectl`, permission to create namespaces and access to public images. A context chooses a cluster and credentials. Check the name before making any changes. Stop if you can’t confirm it’s your practice cluster.",
          "source": "Practice terminal · example output",
          "code": "kubectl config current-context",
          "output": "chaigpt-lab",
          "flow": [
            "Your terminal",
            "chaigpt-lab",
            "Practice cluster"
          ],
          "note": "No cluster? Predict each result and compare it with the example.",
          "parts": [
            [
              "config current-context",
              "Print which connection kubectl currently uses. This does not switch clusters."
            ]
          ]
        },
        {
          "title": "Make a space just for this lab",
          "body": "Create a fresh namespace for all three lessons. Only continue after it says `created`. If it already exists, stop and use a fresh disposable cluster. Someone else could be using that name. This command leaves the default namespace unchanged.",
          "source": "Practice terminal · example output",
          "code": "kubectl create namespace chai-workshop",
          "output": "namespace/chai-workshop created",
          "flow": [
            "Practice cluster",
            "chai-workshop",
            "Empty workspace"
          ],
          "note": "Keep this namespace through 9.3. Cleanup will remove everything inside it.",
          "parts": [
            [
              "create namespace",
              "Add a new namespace to the current cluster."
            ],
            [
              "chai-workshop",
              "Use this name throughout all three lessons."
            ]
          ]
        },
        {
          "title": "Try the task before opening My Kit",
          "body": "Use the public `nginx:stable-alpine` web server in place of ChaiGPT so you can complete the workshop without building images. In a new local folder, write `tea.yaml`. Start with the Deployment you learned in 3.2. Set the Deployment name and namespace under `metadata`. Give the selector and Pod template the same label. The next panel covers the check.",
          "source": "Practice task · Deployment",
          "code": "Name       tea\nNamespace  chai-workshop\nReplicas   2\nLabel      app=tea\nReady if   GET / on port 80 succeeds",
          "output": "",
          "flow": [
            "Deployment tea",
            "2 Pods",
            "HTTP check"
          ],
          "note": "Save your solution as tea.yaml, or download the complete file from My Kit → YAML. Use the same folder for all three lessons.",
          "parts": []
        },
        {
          "title": "Put the check on the container",
          "body": "Inside `spec.template.spec.containers`, the dash starts the server entry. Line up `readinessProbe` with `image`. Indent `path` and `port` under `httpGet`. Every five seconds, the node asks the Pod for the home page at `/`. A successful response lets this container become ready.",
          "source": "tea.yaml · container excerpt",
          "code": "- name: nginx\n  image: nginx:stable-alpine\n  readinessProbe:\n    httpGet:\n      path: /\n      port: 80\n    periodSeconds: 5",
          "output": "",
          "flow": [
            "Kubelet",
            "GET / on 80",
            "Ready if healthy"
          ],
          "note": "Use the complete Deployment file when you apply it.",
          "parts": []
        },
        {
          "title": "Create the Deployment",
          "body": "Run this from the folder containing `tea.yaml`. The file and command both name the same namespace. `apply` asks the API server to create or update the Deployment. The response confirms that the object exists. Pulling the image and starting both Pods may still take time.",
          "source": "Practice terminal · example output",
          "code": "kubectl apply -n chai-workshop -f tea.yaml",
          "output": "deployment.apps/tea created",
          "flow": [
            "tea.yaml",
            "Deployment",
            "Pods starting"
          ],
          "note": "A repeat apply may report unchanged or configured.",
          "parts": [
            [
              "apply",
              "Send the desired configuration to the cluster."
            ],
            [
              "-n chai-workshop",
              "Work only in the namespace created for this exercise."
            ],
            [
              "-f tea.yaml",
              "Read the complete manifest from this local file."
            ]
          ]
        },
        {
          "title": "Wait for both copies",
          "body": "The rollout command follows `deployment/tea` until the new copies are available. `120s` caps the wait at two minutes. If it times out, the cluster keeps trying. Use the next check to see which Pod needs attention.",
          "source": "Practice terminal · example output",
          "code": "kubectl rollout status deployment/tea -n chai-workshop --timeout=120s",
          "output": "deployment \"tea\" successfully rolled out",
          "flow": [
            "New copies",
            "Probes pass",
            "Available"
          ],
          "note": "If an image pull is slow, check events before changing YAML.",
          "parts": [
            [
              "rollout status",
              "Follow a rollout until completion or timeout."
            ],
            [
              "deployment/tea",
              "Watch the Deployment named tea."
            ],
            [
              "-n chai-workshop",
              "Work only in the namespace created for this exercise."
            ],
            [
              "--timeout=120s",
              "Wait for at most 120 seconds."
            ]
          ]
        },
        {
          "title": "Show the new hire the proof",
          "body": "Filter by the label you chose. Look for two rows showing `1/1`. That means one ready container in each of two Pods. The characters after `tea-` will vary. If a row is stuck, inspect its full name and events as in 8.1, in this lab namespace.",
          "source": "Practice terminal · example output",
          "code": "kubectl get pods -n chai-workshop -l app=tea",
          "output": "NAME                   READY  STATUS\ntea-7d676878bb-s4n6k   1/1    Running\ntea-7d676878bb-xt8m5   1/1    Running",
          "flow": [
            "app=tea",
            "2 matching Pods",
            "2 ready"
          ],
          "note": "Save the label. The Service must find the same two Pods.",
          "parts": [
            [
              "get pods",
              "List current Pods."
            ],
            [
              "-n chai-workshop",
              "Work only in the namespace created for this exercise."
            ],
            [
              "-l app=tea",
              "Show just the Pods with the app label set to tea."
            ]
          ]
        }
      ],
      "files": [
        [
          "tea.yaml",
          "apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: tea\n  namespace: chai-workshop\nspec:\n  replicas: 2\n  selector:\n    matchLabels:\n      app: tea\n  template:\n    metadata:\n      labels:\n        app: tea\n    spec:\n      containers:\n      - name: nginx\n        image: nginx:stable-alpine\n        readinessProbe:\n          httpGet:\n            path: /\n            port: 80\n          periodSeconds: 5"
        ]
      ],
      "recap": [
        [
          "Confirm the cluster",
          "current-context"
        ],
        [
          "Separate the lab",
          "namespace"
        ],
        [
          "Check each copy",
          "READY 1/1"
        ]
      ],
      "next": "Both web servers answer the kubelet. How can a visitor reach them by one stable name?"
    },
    {
      "title": "A Service with no servers",
      "hook": "Two web Pods are ready. The new hire gives them one name, tea-svc, but a tiny typo leaves it with nowhere to send requests. Can you spot it before they do?",
      "tip": "Check what the Service selects before editing any ports. A Service can exist and have an address even when its selector matches nothing.",
      "docs": [
        "https://kubernetes.io/docs/tasks/debug/debug-application/debug-service/",
        "https://kubernetes.io/docs/concepts/services-networking/endpoint-slices/",
        "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_apply/",
        "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_get/"
      ],
      "steps": [
        {
          "title": "Follow the request",
          "body": "Keep the practice cluster and namespace from 9.1. In My Kit, copy the deliberately broken `tea-service.yaml` to your lab folder. The default Service type, `ClusterIP`, makes an internal address. The caller uses `port` 8080. The server listens on `targetPort` 80. Which Pods does the selector choose?",
          "source": "tea-service.yaml · practice fault",
          "code": "spec:\n  selector:\n    app: teas\n  ports:\n  - port: 8080\n    targetPort: 80",
          "output": "",
          "flow": [
            "Caller",
            "tea-svc:8080",
            "Pod port 80"
          ],
          "note": "One error is intentional. Keep it for the first attempt.",
          "parts": []
        },
        {
          "title": "Create the faulty Service",
          "body": "Apply the full exercise file, including the name and namespace. The API accepts a selector even if it currently finds zero Pods. That lets teams create a Service before they deploy their app. We already have both Pods, so let’s check whether they match.",
          "source": "Practice terminal · example output",
          "code": "kubectl apply -n chai-workshop -f tea-service.yaml",
          "output": "service/tea-svc created",
          "flow": [
            "File accepted",
            "Service exists",
            "Backends unknown"
          ],
          "note": "Creation alone doesn’t test a request.",
          "parts": [
            [
              "apply",
              "Create or update the Service."
            ],
            [
              "-n chai-workshop",
              "Work only in the namespace created for this exercise."
            ],
            [
              "-f tea-service.yaml",
              "Use the intentionally faulty exercise file."
            ]
          ]
        },
        {
          "title": "Count the destinations",
          "body": "An EndpointSlice lists destinations Kubernetes discovered for a Service. Here we select slices belonging to `tea-svc`. After the controller has had time to update them, the ENDPOINTS column is still empty. At first there may be no rows at all.",
          "source": "Practice terminal · example output",
          "code": "kubectl get endpointslices -n chai-workshop -l kubernetes.io/service-name=tea-svc",
          "output": "NAME            PORTS     ENDPOINTS\ntea-svc-jhkfc   <unset>   <unset>",
          "flow": [
            "tea-svc",
            "EndpointSlice",
            "0 destinations"
          ],
          "note": "Use the presence of addresses as your clue. Empty column formatting can vary.",
          "parts": [
            [
              "get endpointslices",
              "List groups of backend addresses and ports."
            ],
            [
              "-n chai-workshop",
              "Work only in the namespace created for this exercise."
            ],
            [
              "-l kubernetes.io/service-name=tea-svc",
              "Match the label that links each slice to this Service."
            ]
          ]
        },
        {
          "title": "Compare the exact spelling",
          "body": "Add `--show-labels` so the Pod labels appear beside each name. Both carry `app=tea`. The Service asks for `app=teas`. The extra s explains why it found neither Pod. Keep the server port and the listening port as they are.",
          "source": "Practice terminal · example output",
          "code": "kubectl get pods -n chai-workshop --show-labels",
          "output": "NAME                   LABELS\ntea-7d676878bb-s4n6k   app=tea,…\ntea-7d676878bb-xt8m5   app=tea,…",
          "flow": [
            "Service · teas",
            "Pods · tea",
            "No exact match"
          ],
          "note": "Only the relevant labels are shown.",
          "parts": [
            [
              "get pods",
              "List Pods, including any a broken selector might miss."
            ],
            [
              "-n chai-workshop",
              "Work only in the namespace created for this exercise."
            ],
            [
              "--show-labels",
              "Include each Pod’s label values."
            ]
          ]
        },
        {
          "title": "Repair only the selector",
          "body": "Make a copy called `tea-service-fixed.yaml`. Under `spec.selector`, change `app: teas` to `app: tea`. Keep `metadata.name` and `metadata.namespace` unchanged. The API updates the same Service because the object identity stayed the same. The local filename can change.",
          "source": "Practice terminal · example output",
          "code": "kubectl apply -n chai-workshop -f tea-service-fixed.yaml",
          "output": "service/tea-svc configured",
          "flow": [
            "app=tea",
            "Same Service",
            "Two matches"
          ],
          "note": "Both practice files are in My Kit. Apply the fixed version last.",
          "parts": [
            [
              "apply",
              "Update the existing Service."
            ],
            [
              "-n chai-workshop",
              "Work only in the namespace created for this exercise."
            ],
            [
              "-f tea-service-fixed.yaml",
              "Read the correction with the same object name and namespace."
            ]
          ]
        },
        {
          "title": "Look for two Pod addresses",
          "body": "Request the same EndpointSlices using their full resource name and label filter. Allow a few seconds for the controller to catch up. Here both Pod IPs appear with port 80. Your addresses and slice names will vary. This proves discovery. We still need a request from a client.",
          "source": "Practice terminal · example output",
          "code": "kubectl get endpointslices -l kubernetes.io/service-name=tea-svc -n chai-workshop",
          "output": "NAME            PORTS   ENDPOINTS\ntea-svc-jhkfc   80      10.244.0.6,10.244.0.5",
          "flow": [
            "8080 at Service",
            "80 at Pods",
            "2 addresses"
          ],
          "note": "The PORTS column shows the backend port.",
          "parts": [
            [
              "get endpointslices",
              "Check the available destination records again."
            ],
            [
              "-l kubernetes.io/service-name=tea-svc",
              "Select the slices for tea-svc."
            ],
            [
              "-n chai-workshop",
              "Work only in the namespace created for this exercise."
            ]
          ]
        }
      ],
      "files": [
        [
          "tea-service.yaml",
          "apiVersion: v1\nkind: Service\nmetadata:\n  name: tea-svc\n  namespace: chai-workshop\nspec:\n  selector:\n    app: teas\n  ports:\n  - port: 8080\n    targetPort: 80"
        ],
        [
          "tea-service-fixed.yaml",
          "apiVersion: v1\nkind: Service\nmetadata:\n  name: tea-svc\n  namespace: chai-workshop\nspec:\n  selector:\n    app: tea\n  ports:\n  - port: 8080\n    targetPort: 80"
        ]
      ],
      "recap": [
        [
          "Check the selection",
          "Pod labels"
        ],
        [
          "Service accepts",
          "8080"
        ],
        [
          "Pod receives",
          "80"
        ],
        [
          "Find addresses",
          "EndpointSlice"
        ]
      ],
      "next": "Two addresses appear, but neither proves the page loads. How can a client inside the cluster test that for you?"
    },
    {
      "title": "Prove a request gets through",
      "hook": "The new hire points to two addresses. You ask for one more piece of evidence. Can a client inside the cluster fetch the page by name and leave a record of the response?",
      "tip": "Practice once with the hints, then repeat from a clean namespace using only the task descriptions. Let the result decide whether a task is done.",
      "docs": [
        "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_create/kubectl_create_job/",
        "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_wait/",
        "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_logs/",
        "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_get/",
        "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_delete/",
        "https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/",
        "https://kubernetes.io/docs/concepts/workloads/controllers/job/",
        "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_get/"
      ],
      "steps": [
        {
          "title": "Can the client look up tea-svc?",
          "body": "The client needs cluster DNS to turn `tea-svc` into an address. After a restart our node was Ready while CoreDNS, the program that answers those lookups, was still starting. Wait for its Pod before sending the request. If the wait times out, check the cluster status in 0.1 first.",
          "source": "Minikube · after a restart",
          "code": "kubectl wait -n kube-system --for=condition=Ready pod -l k8s-app=kube-dns --timeout=120s",
          "output": "pod/coredns-… condition met",
          "flow": [
            "Client in chai-workshop",
            "CoreDNS ready",
            "Look up tea-svc"
          ],
          "note": "This checks the DNS Pod on the Setup cluster. Only the next steps test the actual request.",
          "parts": [
            [
              "wait",
              "Wait for a condition instead of guessing how long startup takes."
            ],
            [
              "-n kube-system",
              "Check the namespace where Minikube runs its cluster services."
            ],
            [
              "--for=condition=Ready",
              "Wait until Kubernetes reports readiness."
            ],
            [
              "pod -l k8s-app=kube-dns",
              "Select DNS Pods by their label."
            ],
            [
              "--timeout=120s",
              "Stop waiting after two minutes."
            ]
          ]
        },
        {
          "title": "Send the request",
          "body": "Use a Job for one fetch. The public BusyBox image includes `wget`, a web client. Run it in `chai-workshop`, the same namespace as the Service, so the short name works. After `--`, `wget` fetches the URL. `-q` hides progress and `-O -` prints the response in the container’s logs. Use upper-case O.",
          "source": "Practice terminal · example output",
          "code": "kubectl create job taste -n chai-workshop --image=busybox:1 -- wget -q -O - http://tea-svc:8080/",
          "output": "job.batch/taste created",
          "flow": [
            "taste",
            "wget",
            "Response to logs"
          ],
          "note": "Creating the Job starts the attempt.",
          "parts": [
            [
              "create job taste",
              "Create a Job called taste."
            ],
            [
              "-n chai-workshop",
              "Work only in the namespace created for this exercise."
            ],
            [
              "--image=busybox:1",
              "Use an image that contains wget."
            ],
            [
              "--",
              "Separate kubectl flags from the in-container command."
            ],
            [
              "wget -q",
              "Fetch quietly."
            ],
            [
              "-O -",
              "Write the response to standard output."
            ],
            [
              "http://tea-svc:8080/",
              "Ask the internal Service for its home page."
            ]
          ]
        },
        {
          "title": "Wait for a successful exit",
          "body": "Ask `kubectl wait` to watch the Job’s Complete condition. It succeeds when Kubernetes records a successful completion. A timeout only ends the wait. If it expires, check the labels and destinations from 9.2, then examine Pod events before retrying.",
          "source": "Practice terminal · example output",
          "code": "kubectl wait -n chai-workshop --for=condition=complete job/taste --timeout=120s",
          "output": "job.batch/taste condition met",
          "flow": [
            "Job starts",
            "wget exits 0",
            "Complete"
          ],
          "note": "Exit code zero means the program reported success.",
          "parts": [
            [
              "wait",
              "Watch for a condition."
            ],
            [
              "-n chai-workshop",
              "Work only in the namespace created for this exercise."
            ],
            [
              "--for=condition=complete",
              "Wait for the Job’s Complete condition to become true."
            ],
            [
              "job/taste",
              "Choose the Job called taste."
            ],
            [
              "--timeout=120s",
              "Return after at most two minutes."
            ]
          ]
        },
        {
          "title": "Find the Pod that finished successfully",
          "body": "A Job can try more than once. Kubernetes stores a successful Pod’s phase as `Succeeded` and the table shows `Completed`. Copy the name in your own output. The suffix changes on every run. The program exited, so `0/1` is expected.",
          "source": "Practice terminal · selected columns",
          "code": "kubectl get pods -n chai-workshop -l batch.kubernetes.io/job-name=taste --field-selector=status.phase=Succeeded",
          "output": "NAME          READY   STATUS\ntaste-pc9bt   0/1     Completed",
          "flow": [
            "Job · taste",
            "Filter successful attempts",
            "Copy the Pod name"
          ],
          "note": "Remove the field selector to see all attempts, including any earlier errors.",
          "parts": [
            [
              "get pods -n chai-workshop",
              "List Pods in the workshop namespace."
            ],
            [
              "-l batch.kubernetes.io/job-name=taste",
              "Match Pods created for this Job."
            ],
            [
              "--field-selector=status.phase=Succeeded",
              "Show only Pods whose run ended successfully."
            ]
          ]
        },
        {
          "title": "Read the page title from that Pod",
          "body": "Replace `taste-pc9bt` with the name from step 4. Look for the welcome title near the top of the HTML. This proves a request reached a web server through the Service. With one attempt, `kubectl logs -n chai-workshop job/taste` also works. After retries, that shortcut can select an earlier failed Pod.",
          "source": "Practice terminal · replace the Pod name",
          "code": "kubectl logs -n chai-workshop pod/taste-pc9bt",
          "output": "<!DOCTYPE html>\n<html>\n<head>\n<title>Welcome to nginx!</title>",
          "flow": [
            "Completed Pod",
            "wget output",
            "Welcome to nginx!"
          ],
          "note": "We saw “bad address” on a failed attempt while DNS was starting. The successful Pod printed the page.",
          "parts": [
            [
              "logs -n chai-workshop",
              "Read printed output in this namespace."
            ],
            [
              "pod/taste-pc9bt",
              "Use the name from step 4 after pod/."
            ]
          ]
        },
        {
          "title": "Check before cleaning up",
          "body": "Record your evidence before deleting anything. This list should contain only the web server, the test client and their Pods. It lists the four requested resource types, not every possible object. If the context changed or the namespace is shared, stop. Only clean up a namespace you created exclusively for this exercise.",
          "source": "Practice terminal · example output",
          "code": "kubectl get deployments,services,jobs,pods -n chai-workshop",
          "output": "deployment.apps/tea    2/2\nservice/tea-svc        ClusterIP\njob.batch/taste        1/1\nTwo web Pods running and one test Pod completed",
          "flow": [
            "Inventory",
            "Save proof",
            "Confirm ownership"
          ],
          "note": "Summary of a successful first attempt. Your Pod names will differ.",
          "parts": [
            [
              "get",
              "Show a snapshot of current resources."
            ],
            [
              "deployments,services,jobs,pods",
              "List these four types in one command."
            ],
            [
              "-n chai-workshop",
              "Work only in the namespace created for this exercise."
            ]
          ]
        },
        {
          "title": "Confirm you are still in the lab",
          "body": "Compare the context with 9.1. Our Minikube profile was `chaigpt-lab`. Unless you can confirm the same disposable cluster and that you created this namespace exclusively for the lab, skip deletion.",
          "source": "Practice terminal · example output",
          "code": "kubectl config current-context",
          "output": "chaigpt-lab",
          "flow": [
            "Original context",
            "Same lab",
            "Safe to finish"
          ],
          "note": "Never remove someone else’s namespace.",
          "parts": [
            [
              "config current-context",
              "Print which connection kubectl currently uses. This does not switch clusters."
            ]
          ]
        },
        {
          "title": "Remove the practice namespace",
          "body": "Only after both checks, remove `chai-workshop` from your disposable cluster. This also removes the two web Pods, the Service, the Job and the evidence inside the cluster. The command normally waits for deletion. Your local YAML files remain available for the next round.",
          "source": "Practice terminal · example output",
          "code": "kubectl delete namespace chai-workshop",
          "output": "namespace \"chai-workshop\" deleted",
          "flow": [
            "Delete lab",
            "Resources removed",
            "Local YAML kept"
          ],
          "note": "This deletes everything in that namespace.",
          "parts": [
            [
              "delete namespace",
              "Remove the entire namespace and all resources in it."
            ],
            [
              "chai-workshop",
              "Only the fresh, dedicated namespace you created in 9.1."
            ]
          ]
        }
      ],
      "files": [],
      "recap": [
        [
          "Send one request",
          "Job"
        ],
        [
          "Check completion",
          "wait"
        ],
        [
          "Read the response",
          "logs"
        ],
        [
          "Clean up",
          "Delete lab namespace"
        ]
      ],
      "next": "ChaiGPT is closing in on one million users. Before handing over the next shift, can your teammate spot what each check actually proves?"
    }
  ],
  "quiz": {
    "hook": "One last check before ChaiGPT reaches one million users. Your new teammate reviews three practice results before taking the next shift.",
    "questions": [
      {
        "q": "The new hire reports the Deployment is ready because both rows say Running. What would you check before signing off?",
        "o": [
          "Whether the Job is complete",
          "The Service name only",
          "Why the second Pod still shows 0/1",
          "Whether both Pods have the same generated name"
        ],
        "a": 2,
        "why": "Running tells you the process started. The second Pod hasn’t passed readiness. Look at that Pod’s events and its HTTP check.",
        "review": 1,
        "source": "Practice result · tea",
        "code": "READY   STATUS\n1/1     Running\n0/1     Running",
        "flow": [
          "2 running",
          "1 ready",
          "Inspect second Pod"
        ],
        "note": "The task requires two ready copies."
      },
      {
        "q": "A second practice Service needs to accept port 9000. Its server still listens on port 80. The selector already matches. Which change keeps the request path working?",
        "o": [
          "Set port to 9000 and keep targetPort at 80.",
          "Set targetPort to 9000 and keep port at 80.",
          "Change both ports to 9000.",
          "Change the label to app=9000."
        ],
        "a": 0,
        "why": "Clients use the Service port. The backend port must still match the listening web server. Labels choose the Pods and have no role in setting the port.",
        "review": 2,
        "source": "New client requirement",
        "code": "Client URL   http://preview:9000/\nServer       listens on 80",
        "flow": [
          "Client",
          "Service",
          "Pod"
        ],
        "note": "Choose the field that belongs to the caller."
      },
      {
        "q": "The Job completed on the first try. Which command shows the page HTML before cleanup?",
        "o": [
          "kubectl config current-context",
          "kubectl get pods -n chai-workshop",
          "kubectl get endpointslices -n chai-workshop",
          "kubectl logs -n chai-workshop job/taste"
        ],
        "a": 3,
        "why": "The client used `-O -` to print its response. The Job’s Pod logs contain that text. A completion count alone doesn’t show the page title.",
        "review": 3,
        "source": "Final handover",
        "code": "Job taste   Complete\nAttempts    1\nCommand     wget -q -O - http://tea-svc:8080/",
        "flow": [
          "Job complete",
          "Find response",
          "Check title"
        ],
        "note": "The lab is still present in this scenario."
      }
    ],
    "next": "Course complete. To practise independently, repeat the labs from a clean cluster without the hints and explain each result to someone else."
  }
};
