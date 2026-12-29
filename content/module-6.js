course.modules[6] = {
  "title": "Networking",
  "story": "Give v3 a stable address, route a launch link to it and check who can connect.",
  "lessons": [
    {
      "title": "One address for v3",
      "hook": "Launch morning. Your preview page worked until a v3 Pod was replaced. The replacement is ready, but the page still calls the old Pod’s IP address. Do you have to edit the page after every rollout?",
      "tip": "If a Service has no endpoints, compare its selector with the labels on the Pods. If the addresses look right but the connection fails, check the app’s listening port.",
      "docs": [
        "https://kubernetes.io/docs/concepts/services-networking/service/",
        "https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/",
        "https://kubernetes.io/docs/concepts/services-networking/endpoint-slices/"
      ],
      "steps": [
        {
          "title": "Trace the broken call",
          "body": "We’re replaying launch in a smaller lab with two v3 Pods instead of five. The preview helper inside the cluster requests replies over HTTP, the protocol browsers use for web pages. An IP address identifies a destination. The number after the colon is a port, where a program listens. v3 listens on `8080`. The replacement has a different IP. Which part of the address needs to stay stable?",
          "source": "Preview helper · connection log",
          "code": "GET http://10.0.0.7:8080/chat",
          "output": "Before rollout    200 OK\nAfter rollout     Timed out",
          "flow": [
            "Preview helper",
            "Old IP · .7",
            "Pod gone"
          ],
          "note": "The new Pod is listening on 10.0.0.9:8080.",
          "parts": []
        },
        {
          "title": "Find the Pods behind the name",
          "body": "Give a group of Pods one stable address. The object that provides it is a `Service`. How can it find new Pods? In our practice cluster, `get pods` lists Pods, `--show-labels` prints their tags and `-n chat` selects the namespace from Module 5. Both fictional v3 copies carry `app=chaigpt`. The preview helper has a different label.",
          "source": "Practice terminal · selected columns",
          "code": "kubectl get pods --show-labels -n chat",
          "output": "NAME         LABELS\nchaigpt-a    app=chaigpt\nchaigpt-b    app=chaigpt\npreview      app=preview",
          "flow": [
            "3 Pods",
            "app=chaigpt",
            "2 matches"
          ],
          "note": "A replacement inherits its label from the Deployment’s Pod template.",
          "parts": [
            [
              "get pods",
              "List Pods in the selected namespace."
            ],
            [
              "--show-labels",
              "Print labels alongside each Pod so you can choose the right group."
            ],
            [
              "-n chat",
              "Use the lab namespace that holds the ChaiGPT Pods."
            ]
          ]
        },
        {
          "title": "Give the group a stable name",
          "body": "Start `service.yaml` with this block. `v1` is the API version for `Service`. Name it `chat-api`. The `ClusterIP` type gives it an internal IP. Under `selector`, `app: chaigpt` means the same label you just saw as `app=chaigpt`. The Service selects Pods in its own namespace. As Pods change, Kubernetes updates the addresses behind the Service.",
          "source": "service.yaml · first half",
          "code": "apiVersion: v1\nkind: Service\nmetadata:\n  name: chat-api\nspec:\n  type: ClusterIP\n  selector:\n    app: chaigpt",
          "output": "",
          "flow": [
            "chat-api",
            "app=chaigpt",
            "Pods a + b"
          ],
          "note": "The Service name and the Pod label have different jobs.",
          "parts": []
        },
        {
          "title": "Which port goes where?",
          "body": "Continue under `spec`, lining up `ports` with `selector`. The dash introduces one mapping. `TCP` is the network protocol this connection uses. The helper connects to Service `port` 80. Kubernetes forwards that connection to `targetPort` 8080 on a selected, ready Pod. This mapping doesn’t change where v3 listens.",
          "source": "service.yaml · continue under spec",
          "code": "  ports:\n  - protocol: TCP\n    port: 80\n    targetPort: 8080",
          "output": "",
          "flow": [
            "Preview helper",
            "chat-api:80",
            "Pod:8080"
          ],
          "note": "If you omit targetPort, it defaults to port. Here that would send traffic to 80 on the Pod.",
          "parts": []
        },
        {
          "title": "Connect the preview helper",
          "body": "In the chat namespace, use the full file from My Kit. `apply` creates or updates the Service, and `-f` names the file to read. Configure the helper to call `http://chat-api/chat`. HTTP uses port 80 by default. Inside the same namespace, the cluster’s name lookup system (DNS) translates the short name `chat-api` into the Service IP. A browser on your friend’s laptop can’t normally use this internal name.",
          "source": "Practice terminal",
          "code": "kubectl apply -f service.yaml -n chat",
          "output": "service/chat-api created",
          "flow": [
            "chat-api",
            "Cluster DNS",
            "Service IP"
          ],
          "note": "The name stays the same when a Pod is replaced.",
          "parts": [
            [
              "apply",
              "Send the desired Service configuration to the API server."
            ],
            [
              "-f service.yaml",
              "Read the complete Service manifest in the current folder."
            ],
            [
              "-n chat",
              "Use the lab namespace that holds the ChaiGPT Pods."
            ]
          ]
        },
        {
          "title": "Check the actual destinations",
          "body": "`describe service chat-api` reads one Service in detail. Look at `Endpoints`, the current destinations behind it. The old `.7` is gone. `.9` and `.12` both use port 8080. Predict what would happen if the selector said `app: chai` instead. It would match neither Pod and leave the Service without destinations.",
          "source": "Practice terminal · excerpt",
          "code": "kubectl describe service chat-api -n chat",
          "output": "Selector:    app=chaigpt\nType:        ClusterIP\nPort:        80/TCP\nTargetPort:  8080/TCP\nEndpoints:   10.0.0.9:8080,\n             10.0.0.12:8080",
          "flow": [
            "One Service",
            "2 endpoints",
            "Preview works"
          ],
          "note": "A Service can exist even when its list of destinations is empty.",
          "parts": [
            [
              "describe service",
              "Show the Service configuration and current endpoints."
            ],
            [
              "chat-api",
              "Read the Service with this metadata.name."
            ],
            [
              "-n chat",
              "Use the lab namespace that holds the ChaiGPT Pods."
            ]
          ]
        }
      ],
      "files": [
        [
          "service.yaml",
          "apiVersion: v1\nkind: Service\nmetadata:\n  name: chat-api\nspec:\n  type: ClusterIP\n  selector:\n    app: chaigpt\n  ports:\n  - protocol: TCP\n    port: 80\n    targetPort: 8080"
        ]
      ],
      "recap": [
        [
          "Stable internal name",
          "Service"
        ],
        [
          "Choose eligible Pods",
          "selector"
        ],
        [
          "Port clients call",
          "port"
        ],
        [
          "Port the app listens on",
          "targetPort"
        ]
      ],
      "next": "The preview works inside the cluster. Your friend tries the same link from home and gets “host not found.” How do you give a browser a route in?"
    },
    {
      "title": "A link for the launch",
      "hook": "Your friend types chat-api into a browser at home. The browser has never heard of it. The launch invite needs one link that takes people to /chat.",
      "tip": "Trace a route from the outside in. Check the controller, then the host and path, then the Service name and port. The Pod’s port comes one step later.",
      "docs": [
        "https://kubernetes.io/docs/concepts/services-networking/ingress/",
        "https://kubernetes.io/docs/concepts/services-networking/service/"
      ],
      "steps": [
        {
          "title": "Who receives the browser’s request?",
          "body": "A rule can match the site name and path in your friend’s request. Kubernetes calls that rule an `Ingress`. It needs an Ingress controller, software that sets up routing from the rule. Our lab already has one. Its entry point is reachable from the demo network, and your friend has joined it. The app can keep its internal Service.",
          "source": "Demo network · fictional address",
          "code": "http://chat.example.test/chat",
          "output": "Host    chat.example.test\nPath    /chat",
          "flow": [
            "Browser",
            "Entry point",
            "chat-api"
          ],
          "note": "This example uses plain HTTP on a private demo network. Public traffic needs HTTPS.",
          "parts": []
        },
        {
          "title": "Check which controller to use",
          "body": "`kubectl get ingressclass` lists the routing classes available across the cluster. A class identifies the controller intended to handle a route. Here the lab provides `lab-edge`. An empty list is a reason to check the lab setup before copying this file. Even a listed class doesn’t prove its controller is running.",
          "source": "Practice terminal · example",
          "code": "kubectl get ingressclass",
          "output": "NAME       CONTROLLER\nlab-edge   example.test/router",
          "flow": [
            "Ingress rule",
            "lab-edge",
            "Lab controller"
          ],
          "note": "Use the class your cluster provides. The names here belong to the story.",
          "parts": [
            [
              "get",
              "List existing resources."
            ],
            [
              "ingressclass",
              "Show the available Ingress classes and their controller identifiers."
            ]
          ]
        },
        {
          "title": "Match the address on the invitation",
          "body": "Start `ingress.yaml`. The group and version `networking.k8s.io/v1` support `kind: Ingress`. We call this route `chat-route` and select `lab-edge` under `spec`. Each dash under `rules` starts a host rule. `host` is the domain the browser asks for. It leaves out the protocol and the path.",
          "source": "ingress.yaml · first half",
          "code": "apiVersion: networking.k8s.io/v1\nkind: Ingress\nmetadata:\n  name: chat-route\nspec:\n  ingressClassName: lab-edge\n  rules:\n  - host: chat.example.test",
          "output": "",
          "flow": [
            "chat.example.test",
            "Host matches",
            "Check path"
          ],
          "note": "A request for docs.example.test fails this host check.",
          "parts": []
        },
        {
          "title": "Route a whole family of paths",
          "body": "Continue inside the same host rule. `http.paths` lists the web paths to check. `pathType: Prefix` matches whole path segments. Try `/chat/42`. The first segment is `chat`, so it matches. `/chatty` has a different first segment and misses. With `Exact`, only `/chat` would match.",
          "source": "ingress.yaml · under the host",
          "code": "    http:\n      paths:\n      - path: /chat\n        pathType: Prefix",
          "output": "/chat       matches\n/chat/42    matches\n/chatty     misses",
          "flow": [
            "/chat/42",
            "Prefix /chat",
            "Match"
          ],
          "note": "The app in our story already handles /chat and its subpaths.",
          "parts": []
        },
        {
          "title": "Choose the destination",
          "body": "`backend` names the destination for this path. Indent it to line up with `pathType`. The Service lives in the same namespace as the Ingress. Look back at `service.yaml`. Its `port` is 80, so `number` here is 80. Its `targetPort` is 8080, the next hop inside the cluster.",
          "source": "ingress.yaml · finish the path",
          "code": "        backend:\n          service:\n            name: chat-api\n            port:\n              number: 80",
          "output": "",
          "flow": [
            "/chat",
            "chat-api:80",
            "v3:8080"
          ],
          "note": "An Ingress backend refers to the Service port.",
          "parts": []
        },
        {
          "title": "Install the route",
          "body": "In the same chat namespace that holds `chat-api`, use `apply` with `-f ingress.yaml` to submit the full file from My Kit. The API server accepts the object. The controller still has to pick it up and configure routing.",
          "source": "Practice terminal",
          "code": "kubectl apply -f ingress.yaml -n chat",
          "output": "ingress.networking.k8s.io/chat-route created",
          "flow": [
            "ingress.yaml",
            "API server",
            "Controller"
          ],
          "note": "The created message confirms the rule was saved.",
          "parts": [
            [
              "apply",
              "Create or update the Ingress rule."
            ],
            [
              "-f ingress.yaml",
              "Read the complete route from this file."
            ],
            [
              "-n chat",
              "Use the lab namespace that holds the ChaiGPT Pods."
            ]
          ]
        },
        {
          "title": "Can your friend reach the right address?",
          "body": "`get ingress chat-route` shows the saved route and its reported address. On this demo network, DNS already points `chat.example.test` to `192.0.2.8`, so the friend can open `/chat`. Creating an Ingress alone doesn’t set up the browser’s DNS. If the host can’t be found, first check that the name resolves on the client network.",
          "source": "Practice terminal · selected fields",
          "code": "kubectl get ingress chat-route -n chat",
          "output": "HOSTS               ADDRESS\nchat.example.test   192.0.2.8",
          "flow": [
            "Name resolves",
            "Route matches",
            "Reply arrives"
          ],
          "note": "The address can take time to appear. A browser request tests the full path.",
          "parts": [
            [
              "get ingress",
              "Read the current state of an Ingress."
            ],
            [
              "chat-route",
              "Choose the name from metadata.name."
            ],
            [
              "-n chat",
              "Use the lab namespace that holds the ChaiGPT Pods."
            ]
          ]
        }
      ],
      "files": [
        [
          "ingress.yaml",
          "apiVersion: networking.k8s.io/v1\nkind: Ingress\nmetadata:\n  name: chat-route\nspec:\n  ingressClassName: lab-edge\n  rules:\n  - host: chat.example.test\n    http:\n      paths:\n      - path: /chat\n        pathType: Prefix\n        backend:\n          service:\n            name: chat-api\n            port:\n              number: 80"
        ]
      ],
      "recap": [
        [
          "Routing software",
          "Controller"
        ],
        [
          "Website name",
          "host"
        ],
        [
          "Which URLs match",
          "path + pathType"
        ],
        [
          "Where to send them",
          "backend"
        ]
      ],
      "next": "The invite works. Then a background test Pod calls chat-api directly, bypassing the route. Can you limit which Pods reach the chat app?"
    },
    {
      "title": "Who can reach the chat Pods?",
      "hook": "A test Pod opens a connection straight to chat-api. It never passes through the launch route. How can you allow connections from the lab’s router Pods and block the test Pod?",
      "tip": "Look at the dashes under from. Two selectors in the same list item must both match. Separate list items give traffic two ways to qualify.",
      "docs": [
        "https://kubernetes.io/docs/concepts/services-networking/network-policies/",
        "https://kubernetes.io/docs/concepts/overview/working-with-objects/namespaces/"
      ],
      "steps": [
        {
          "title": "Find the caller the app actually sees",
          "body": "Our lab routes requests through Pods labelled `app=lab-router` in the `edge` namespace. Those Pods open the connections to ChaiGPT in the `chat` namespace. A `NetworkPolicy` can restrict these connections if the cluster’s network plugin enforces policies. Use only an isolated practice copy. A plugin is software that handles the cluster’s networking. We’re assuming no other policies and no rewriting of the router’s source address.",
          "source": "Practice network · before the change",
          "code": "edge / lab-router → chat-api   OK\nchat / test       → chat-api   OK",
          "output": "Goal    allow the router\n        block the test Pod",
          "flow": [
            "Browser",
            "Router Pod",
            "Chat Pod"
          ],
          "note": "The existing test Pod is named test in chat. It has one container with curl, an HTTP client. The lab provides working cluster DNS.",
          "parts": []
        },
        {
          "title": "Choose which Pods to protect",
          "body": "Start `chat-entry.yaml`. The object is a `NetworkPolicy`. Its outer `podSelector` picks the destinations inside the namespace where we apply it. `matchLabels` selects our chat Pods. `policyTypes` lists the directions to restrict. Here `Ingress` means incoming connections. The similarly named Ingress object from 6.2 routes web requests. This policy decides which connections may arrive.",
          "source": "chat-entry.yaml · first block",
          "code": "apiVersion: networking.k8s.io/v1\nkind: NetworkPolicy\nmetadata:\n  name: chat-entry\nspec:\n  podSelector:\n    matchLabels:\n      app: chaigpt\n  policyTypes:\n  - Ingress",
          "output": "",
          "flow": [
            "Namespace chat",
            "app=chaigpt",
            "Incoming traffic"
          ],
          "note": "This rule leaves outgoing connections from the app unchanged.",
          "parts": []
        },
        {
          "title": "Require two facts about the caller",
          "body": "Continue under `spec`. The `ingress` list holds incoming rules. Under `from`, the first selector checks the namespace’s built-in name label. Its value must be `edge` here. The second checks the caller Pod’s label. See how `podSelector` lines up with `namespaceSelector` without a new dash? Both tests apply to one caller. A Pod named or labelled like our router in the wrong namespace fails.",
          "source": "chat-entry.yaml · allowed source",
          "code": "  ingress:\n  - from:\n    - namespaceSelector:\n        matchLabels:\n          kubernetes.io/metadata.name: edge\n      podSelector:\n        matchLabels:\n          app: lab-router",
          "output": "",
          "flow": [
            "Namespace edge",
            "app=lab-router",
            "Both match"
          ],
          "note": "A new dash before podSelector would create an alternative source.",
          "parts": []
        },
        {
          "title": "Choose the port at the destination",
          "body": "Line up `ports` with `from` so this port restriction applies to the same rule. The app receives TCP connections on `8080`. The Service accepts them on 80, but our policy applies to Pods. For a new connection from another ordinary Pod, both the allowed source and destination port must match this rule.",
          "source": "chat-entry.yaml · finish the rule",
          "code": "    ports:\n    - protocol: TCP\n      port: 8080",
          "output": "Router → 8080   allowed\nTest   → 8080   blocked",
          "flow": [
            "Allowed caller",
            "TCP 8080",
            "Chat Pod"
          ],
          "note": "A NetworkPolicy can match a port. It can’t choose between /chat and /chat/42.",
          "parts": []
        },
        {
          "title": "Test a direct call before applying the rule",
          "source": "Practice terminal · before the policy",
          "code": "kubectl exec -n chat test -- curl --max-time 5 http://chat-api/chat",
          "output": "Hello from ChaiGPT",
          "body": "Use `exec` in the lab’s `test` Pod in namespace `chat`. After `--`, the HTTP client `curl` asks the internal Service for `/chat`. The flag `--max-time 5` limits the request to five seconds. Our test Pod gets a reply. Keep this result to compare with a new request after the policy takes effect.",
          "note": "If the call already fails, check the client, cluster DNS and Service before testing the policy.",
          "flow": [
            "Test Pod",
            "chat-api:80",
            "Reply"
          ],
          "parts": [
            [
              "exec -n chat test",
              "Run a command in the test Pod in the chat namespace."
            ],
            [
              "-- curl",
              "Run the curl HTTP client already installed in this container."
            ],
            [
              "--max-time 5",
              "Stop the request after five seconds."
            ],
            [
              "http://chat-api/chat",
              "Call the internal Service directly, bypassing the launch route."
            ]
          ]
        },
        {
          "title": "Predict before you apply",
          "body": "What happens to the preview helper from 6.1? It lives in `chat` and lacks the router label, so new direct calls from it will be blocked too. In this practice copy the launch route replaces the preview. `apply -f` submits the complete policy. `-n chat` sends it to the namespace containing the destination Pods.",
          "source": "Practice terminal · isolated copy",
          "code": "kubectl apply -f chat-entry.yaml -n chat",
          "output": "networkpolicy.networking.k8s.io/chat-entry created",
          "flow": [
            "Policy saved",
            "Plugin enforces",
            "Preview blocked"
          ],
          "note": "Use only the isolated practice cluster. Check every required caller before changing a real policy.",
          "parts": [
            [
              "apply",
              "Create or update the NetworkPolicy."
            ],
            [
              "-f chat-entry.yaml",
              "Use the full policy in My Kit."
            ],
            [
              "-n chat",
              "Target the existing chat namespace in this lab."
            ]
          ]
        },
        {
          "title": "Read back the saved policy",
          "body": "`describe networkpolicy chat-entry` shows how Kubernetes interpreted the saved rule in `-n chat`. Look under From. Both selectors appear together, so the caller needs both the right namespace and the right label. The destination port is 8080. Will the next direct call from the test Pod still work?",
          "source": "Practice terminal · selected details",
          "code": "kubectl describe networkpolicy chat-entry -n chat",
          "output": "PodSelector: app=chaigpt\nTo Port: 8080/TCP\nFrom:\n  NamespaceSelector: kubernetes.io/metadata.name=edge\n  PodSelector: app=lab-router",
          "flow": [
            "chat-entry",
            "Both selectors",
            "TCP 8080"
          ],
          "note": "Reading a stored policy alone doesn’t prove it is enforced.",
          "parts": [
            [
              "describe networkpolicy",
              "Show target Pods, directions, sources and ports in the rule."
            ],
            [
              "chat-entry",
              "Select the policy by name."
            ],
            [
              "-n chat",
              "Read it from the chat namespace."
            ]
          ]
        },
        {
          "title": "Compare two fresh requests",
          "source": "Practice terminal · after the policy",
          "code": "kubectl exec -n chat test -- curl --max-time 5 http://chat-api/chat",
          "output": "curl: (28) Connection timed out after 5000 milliseconds",
          "body": "Open `http://chat.example.test/chat` in a fresh browser session. The router still returns a reply. Now repeat the direct request from the test Pod. Each new curl process opens a fresh connection. The call that worked before now times out in our lab. If both succeed, check plugin support and other policies. Allowed traffic from matching policies adds up.",
          "note": "A timeout alone can also mean a network problem. Compare with the successful baseline and the working router path.",
          "flow": [
            "Router · reply",
            "Direct · timeout",
            "Compare paths"
          ],
          "parts": [
            [
              "exec -n chat test",
              "Run a command in the test Pod in the chat namespace."
            ],
            [
              "-- curl",
              "Run the curl HTTP client already installed in this container."
            ],
            [
              "--max-time 5",
              "Stop the request after five seconds."
            ],
            [
              "http://chat-api/chat",
              "Call the internal Service directly, bypassing the launch route."
            ]
          ]
        }
      ],
      "files": [
        [
          "chat-entry.yaml",
          "apiVersion: networking.k8s.io/v1\nkind: NetworkPolicy\nmetadata:\n  name: chat-entry\nspec:\n  podSelector:\n    matchLabels:\n      app: chaigpt\n  policyTypes:\n  - Ingress\n  ingress:\n  - from:\n    - namespaceSelector:\n        matchLabels:\n          kubernetes.io/metadata.name: edge\n      podSelector:\n        matchLabels:\n          app: lab-router\n    ports:\n    - protocol: TCP\n      port: 8080"
        ]
      ],
      "recap": [
        [
          "Which Pods are protected",
          "Outer podSelector"
        ],
        [
          "Where callers live",
          "namespaceSelector"
        ],
        [
          "Which callers qualify",
          "from → podSelector"
        ],
        [
          "Where traffic arrives",
          "ports"
        ]
      ],
      "next": "Launch traffic starts coming in. Three reports arrive together. Can you tell which part of the route to check first?"
    }
  ],
  "quiz": {
    "hook": "Your first launch shift. The helper, the browser and the test Pod each report something different. Follow the connection until you find the first mismatch.",
    "questions": [
      {
        "q": "Both v3 Pods are ready, but chat-api has no endpoints. What should you fix first?",
        "o": [
          "Change the Service selector to app: chaigpt.",
          "Point the Ingress at port 8080.",
          "Change the browser path to /chat/42.",
          "Rename the Service to match a Pod."
        ],
        "a": 0,
        "why": "The selector is looking for app=chat. Both Pods advertise app=chaigpt. Matching that tag gives the Service a way to find the ready destinations.",
        "review": 1,
        "source": "service.yaml · incident",
        "code": "selector:\n  app: chat\n\nPod labels   app=chaigpt\nEndpoints    none",
        "flow": [
          "chat-api",
          "0 matches",
          "No destination"
        ],
        "note": "The app still listens on 8080."
      },
      {
        "q": "The Service works again. A friend opens /chat/42 on the right host, but the route only matches /chat. Which change also keeps /chatty out?",
        "o": [
          "Route everything under /.",
          "Change targetPort to 80.",
          "Keep /chat and choose Prefix.",
          "Change the Service label."
        ],
        "a": 2,
        "why": "Prefix compares whole path segments. It accepts /chat and /chat/42. The first segment of /chatty is different.",
        "review": 2,
        "source": "ingress.yaml · incident",
        "code": "path: /chat\npathType: Exact\n\n/chat       OK\n/chat/42    no match",
        "flow": [
          "Browser",
          "Host matches",
          "Path misses"
        ],
        "note": "Only the path rule changed."
      },
      {
        "q": "The invite now works. A test Pod in chat copies the router label. With just the rule shown, should a new connection from that Pod reach v3?",
        "o": [
          "Yes, its label is enough.",
          "No, its namespace fails the same source rule.",
          "Yes, all Pods in chat are trusted.",
          "No, the router should use Pod port 80."
        ],
        "a": 1,
        "why": "The source needs both the edge namespace and the router label. Copying one label in chat doesn’t satisfy both checks.",
        "review": 3,
        "source": "chat-entry.yaml · one source",
        "code": "  - from:\n    - namespaceSelector:\n        matchLabels:\n          kubernetes.io/metadata.name: edge\n      podSelector:\n        matchLabels:\n          app: lab-router",
        "flow": [
          "Test in chat",
          "Label matches",
          "Check namespace"
        ],
        "note": "Assume NetworkPolicy enforcement is active and there are no other policies."
      }
    ],
    "next": "The launch link works. A friend refreshes the page after a Pod replacement. The app answers, but yesterday’s conversation is gone."
  }
};
