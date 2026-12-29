course.modules[5] = {
  "title": "Config & security",
  "story": "Change the greeting, protect a preview invitation and give the status page just enough access.",
  "lessons": [
    {
      "title": "Change the greeting",
      "hook": "Stable v3 is back. Your friend wants the demo to open with “What are you brewing?” The next event needs a different greeting. Can you change those words without rebuilding the image?",
      "tip": "If the ConfigMap looks right but an existing Pod still says the old greeting, check how the app consumes it. An environment variable is set when the container starts.",
      "docs": [
        "https://kubernetes.io/docs/concepts/configuration/configmap/",
        "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/",
        "https://kubernetes.io/docs/tasks/configure-pod-container/configure-pod-configmap/"
      ],
      "steps": [
        {
          "title": "Find where the app reads the greeting",
          "body": "The fictional v3 app already reads a setting named `GREETING` at startup. This is an environment variable, a named value the program receives when it starts. Without one, v3 says “Hello.” Kubernetes can supply a value but the app must know how to use it. Continue in the isolated `chat` namespace from Module 4.",
          "source": "v3 startup behavior",
          "code": "GREETING absent  → Hello\nGREETING supplied → use those words",
          "output": "",
          "flow": [
            "App starts",
            "Read GREETING",
            "Show welcome"
          ],
          "note": "A change of wording needs no code change here.",
          "parts": []
        },
        {
          "title": "Give the words a home",
          "body": "A `ConfigMap` holds non-sensitive settings. Save this file as `settings.yaml`. The `v1` API supports this kind. `metadata.name` identifies the whole object. Inside `data`, the key `greeting` identifies one value. The quotes make that value a string. Keep private values out of this file.",
          "source": "settings.yaml · complete file",
          "code": "apiVersion: v1\nkind: ConfigMap\nmetadata:\n  name: chat-settings\ndata:\n  greeting: \"What are you brewing?\"",
          "output": "",
          "flow": [
            "chat-settings",
            "greeting",
            "What are you brewing?"
          ],
          "note": "The ConfigMap and the app must share a namespace.",
          "parts": []
        },
        {
          "title": "Store the setting before asking for it",
          "body": "`apply` sends the ConfigMap to Kubernetes. `-f settings.yaml` selects the file. Creation makes the setting available for Pods to request. Nothing has told ChaiGPT to use it yet, so the current Pods still say “Hello.”",
          "source": "Practice terminal · example",
          "code": "kubectl apply -f settings.yaml",
          "output": "configmap/chat-settings created",
          "flow": [
            "settings.yaml",
            "ConfigMap saved",
            "Pods unchanged"
          ],
          "note": "Try predicting the greeting before the next step.",
          "parts": [
            [
              "apply",
              "Create the ConfigMap or update its values."
            ],
            [
              "-f settings.yaml",
              "Read the file with metadata.name set to chat-settings."
            ]
          ]
        },
        {
          "title": "Connect one key to one container",
          "body": "Copy `release-v3.yaml` to `greeting-app.yaml`. Under the `app` container, line up `env` with `image`. The dash starts a list entry. The first `name` is what the program reads. `valueFrom` means look up a value. `configMapKeyRef` tells Kubernetes to open the ConfigMap named `chat-settings` and read its `greeting` key. The full file in My Kit keeps the downloader and shipper unchanged.",
          "source": "greeting-app.yaml · inside app",
          "code": "        env:\n        - name: GREETING\n          valueFrom:\n            configMapKeyRef:\n              name: chat-settings\n              key: greeting",
          "output": "",
          "flow": [
            "greeting key",
            "GREETING",
            "app container"
          ],
          "note": "The variable name can differ from the key in the ConfigMap.",
          "parts": []
        },
        {
          "title": "Replace the Pods with this recipe",
          "body": "Apply the full Deployment file with `-f greeting-app.yaml`. The new `env` section changes the Pod template, so the rolling update from Module 4 starts. Each new app container receives `GREETING`. Wait for the update to complete before judging the result.",
          "source": "Practice terminal · example",
          "code": "kubectl apply -f greeting-app.yaml",
          "output": "deployment.apps/chaigpt configured",
          "flow": [
            "Template changed",
            "Pods replaced",
            "New value loaded"
          ],
          "note": "Same v3 image, different app settings.",
          "parts": [
            [
              "apply",
              "Update the existing Deployment named chaigpt."
            ],
            [
              "-f greeting-app.yaml",
              "Use the complete Deployment with the GREETING reference."
            ]
          ]
        },
        {
          "title": "Check the value the program received",
          "body": "After the rollout, `exec` selects a running Pod for `deployment/chaigpt`. `-c app` picks the chat container. After `--`, `printenv GREETING` prints just that one public setting. Our example image includes this utility. The result confirms the setting reached that container. Now open a new chat to check the app also uses it.",
          "source": "Practice terminal · example",
          "code": "kubectl exec deployment/chaigpt -c app -- printenv GREETING",
          "output": "What are you brewing?",
          "flow": [
            "One running Pod",
            "app container",
            "GREETING verified"
          ],
          "note": "Never print the whole environment. Other values may be sensitive.",
          "parts": [
            [
              "exec",
              "Run a command inside a running container."
            ],
            [
              "deployment/chaigpt",
              "Let kubectl select one Pod of this Deployment."
            ],
            [
              "-c app",
              "Target the app container."
            ],
            [
              "-- printenv GREETING",
              "Read this single non-sensitive environment variable inside the example image."
            ]
          ]
        },
        {
          "title": "The event changes. Why is the old line still there?",
          "body": "Edit `greeting` in `settings.yaml` to “Welcome back!” and apply that same file again as in step 3. The ConfigMap changes, but existing containers still have their startup values. `rollout restart` asks the Deployment for fresh Pods using the same image. After the rollout, repeat the previous check. New chats should say “Welcome back!”",
          "source": "Practice terminal · example",
          "code": "kubectl rollout restart deployment/chaigpt",
          "output": "deployment.apps/chaigpt restarted",
          "flow": [
            "Edit ConfigMap",
            "Replace Pods",
            "Welcome back!"
          ],
          "note": "A restart request can take time to finish.",
          "parts": [
            [
              "rollout restart",
              "Trigger a fresh set of Pods using the Deployment’s update strategy."
            ],
            [
              "deployment/chaigpt",
              "Restart only the practice chat Deployment."
            ]
          ]
        }
      ],
      "files": [
        [
          "settings.yaml",
          "apiVersion: v1\nkind: ConfigMap\nmetadata:\n  name: chat-settings\ndata:\n  greeting: \"What are you brewing?\""
        ],
        [
          "greeting-app.yaml",
          "apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: chaigpt\nspec:\n  replicas: 5\n  strategy:\n    type: RollingUpdate\n    rollingUpdate:\n      maxSurge: 1\n      maxUnavailable: 0\n  selector:\n    matchLabels:\n      app: chaigpt\n  template:\n    metadata:\n      labels:\n        app: chaigpt\n    spec:\n      initContainers:\n      - name: get-model\n        image: get-model:v1\n        volumeMounts:\n        - name: model\n          mountPath: /model\n      containers:\n      - name: app\n        image: chaigpt:v3\n        env:\n        - name: GREETING\n          valueFrom:\n            configMapKeyRef:\n              name: chat-settings\n              key: greeting\n        readinessProbe:\n          httpGet:\n            path: /ready\n            port: 8080\n          periodSeconds: 5\n        volumeMounts:\n        - name: model\n          mountPath: /model\n        - name: logs\n          mountPath: /logs\n      - name: log-shipper\n        image: log-shipper:v1\n        volumeMounts:\n        - name: logs\n          mountPath: /logs\n      volumes:\n      - name: model\n        emptyDir: {}\n      - name: logs\n        emptyDir: {}"
        ]
      ],
      "recap": [
        [
          "Store public settings",
          "ConfigMap"
        ],
        [
          "Choose one entry",
          "configMapKeyRef"
        ],
        [
          "Pass a startup value",
          "env"
        ],
        [
          "Refresh existing Pods",
          "rollout restart"
        ]
      ],
      "next": "The greeting works. The preview now asks for a private invitation code. Where should that value live?"
    },
    {
      "title": "Keep invite codes out of YAML",
      "hook": "The new greeting is live. Your friend wants a private preview before launch. Putting the invitation code beside the greeting would give it to everyone who can read the settings file. What can you share safely?",
      "tip": "Base64 changes how bytes are written. Anyone who can read the encoded value can decode it. Protect Secret access, including who can create Pods in that namespace.",
      "docs": [
        "https://kubernetes.io/docs/concepts/configuration/secret/",
        "https://kubernetes.io/docs/tasks/inject-data-application/distribute-credentials-secure/",
        "https://kubernetes.io/docs/concepts/security/secrets-good-practices/"
      ],
      "steps": [
        {
          "title": "Separate the invitation from the instructions",
          "body": "Our preview app understands a second environment variable, `INVITE_CODE`. The application checks invitations. Kubernetes only supplies the value. A `Secret` is an object for sensitive data. The app recipe can refer to that object without containing the invitation itself. Keep the demo value fictitious. Real Secret data is stored unencrypted in the cluster’s backing store by default unless encryption at rest is enabled.",
          "source": "What can go in the repository?",
          "code": "Public greeting    → settings.yaml\nPrivate invitation → separate input\nApp recipe         → reference only",
          "output": "",
          "flow": [
            "Private input",
            "Secret",
            "App receives value"
          ],
          "note": "Use restricted access and encryption at rest for real data.",
          "parts": []
        },
        {
          "title": "Make a practice Secret without typing the value into a command",
          "body": "In an empty local practice folder outside any repository, use a text editor to save a made-up word in `invite.txt` without a trailing newline. `create secret generic` makes a general-purpose Secret. The object is `chat-access`. `--from-file=invite=invite.txt` stores the file’s exact bytes under the key `invite`. The name of the file and the key are separate choices.",
          "source": "Practice terminal · example",
          "code": "kubectl create secret generic chat-access --from-file=invite=invite.txt",
          "output": "secret/chat-access created",
          "flow": [
            "invite.txt",
            "key · invite",
            "chat-access"
          ],
          "note": "Use only a dummy word. Remove the local practice file after creation.",
          "parts": [
            [
              "create secret generic",
              "Create a general-purpose Secret once."
            ],
            [
              "chat-access",
              "Give it this name in the current practice namespace."
            ],
            [
              "--from-file=invite=invite.txt",
              "Use invite as the key and invite.txt as the local source file."
            ]
          ]
        },
        {
          "title": "Check that it exists without showing the code",
          "body": "`get secret chat-access` asks for the named object. In this standard table, `Opaque` means general-purpose and `DATA 1` counts the keys. It doesn’t say whether the app can use that specific key. Don’t request the full object or put its output in a screenshot.",
          "source": "Practice terminal · example",
          "code": "kubectl get secret chat-access",
          "output": "NAME          TYPE     DATA   AGE\nchat-access   Opaque   1      10s",
          "flow": [
            "Object exists",
            "One entry",
            "Value stays hidden"
          ],
          "note": "This example shows the standard table only.",
          "parts": [
            [
              "get secret",
              "Request the normal Secret summary table."
            ],
            [
              "chat-access",
              "Show this one object. Do not export its data."
            ]
          ]
        },
        {
          "title": "Wire the code into the app only",
          "body": "Make `preview-app.yaml` from `greeting-app.yaml`. Under the app’s existing `env`, add a second dash aligned with `- name: GREETING`. `secretKeyRef` names the Secret and its exact key. Only the app receives `INVITE_CODE` through this entry. If the required Secret or key is missing in `chat`, the new app container cannot start.",
          "source": "preview-app.yaml · second env entry",
          "code": "        - name: INVITE_CODE\n          valueFrom:\n            secretKeyRef:\n              name: chat-access\n              key: invite",
          "output": "",
          "flow": [
            "chat-access",
            "invite key",
            "INVITE_CODE"
          ],
          "note": "The downloader and shipper do not need the code.",
          "parts": []
        },
        {
          "title": "Test access without exposing the value",
          "body": "Apply the complete `preview-app.yaml` Deployment from My Kit. It still uses the ConfigMap for the greeting and adds only a Secret reference. This triggers a rollout. Wait until it finishes. In the practice preview, try one wrong entry and then the dummy word you chose. Verify the outcomes without logging or printing either entry.",
          "source": "Practice terminal · example",
          "code": "kubectl apply -f preview-app.yaml",
          "output": "deployment.apps/chaigpt configured",
          "flow": [
            "New app Pods",
            "Wrong entry denied",
            "Dummy entry accepted"
          ],
          "note": "A successful rollout alone does not test the invitation check.",
          "parts": [
            [
              "apply",
              "Update the existing practice Deployment."
            ],
            [
              "-f preview-app.yaml",
              "Read the Deployment containing both environment references."
            ]
          ]
        },
        {
          "title": "Why did a teammate’s copy fail?",
          "body": "Their app asks for `invites`, but the Secret holds `invite`. Kubernetes matches key names exactly. Fix `key` in their Deployment file and reapply it. The actual invitation never needs to appear in the diagnosis. Keep the practice Secret while the template needs it. Before removing the Secret later, remove its reference from the Deployment and finish that rollout.",
          "source": "Teammate’s example · compare names",
          "code": "Secret key        invite\nApp requests      invites\nNew app container waiting",
          "output": "",
          "flow": [
            "invites requested",
            "invite exists",
            "Correct the key"
          ],
          "note": "A Secret used as an environment variable also needs fresh containers after a value change.",
          "parts": []
        }
      ],
      "files": [
        [
          "preview-app.yaml",
          "apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: chaigpt\nspec:\n  replicas: 5\n  strategy:\n    type: RollingUpdate\n    rollingUpdate:\n      maxSurge: 1\n      maxUnavailable: 0\n  selector:\n    matchLabels:\n      app: chaigpt\n  template:\n    metadata:\n      labels:\n        app: chaigpt\n    spec:\n      initContainers:\n      - name: get-model\n        image: get-model:v1\n        volumeMounts:\n        - name: model\n          mountPath: /model\n      containers:\n      - name: app\n        image: chaigpt:v3\n        env:\n        - name: GREETING\n          valueFrom:\n            configMapKeyRef:\n              name: chat-settings\n              key: greeting\n        - name: INVITE_CODE\n          valueFrom:\n            secretKeyRef:\n              name: chat-access\n              key: invite\n        readinessProbe:\n          httpGet:\n            path: /ready\n            port: 8080\n          periodSeconds: 5\n        volumeMounts:\n        - name: model\n          mountPath: /model\n        - name: logs\n          mountPath: /logs\n      - name: log-shipper\n        image: log-shipper:v1\n        volumeMounts:\n        - name: logs\n          mountPath: /logs\n      volumes:\n      - name: model\n        emptyDir: {}\n      - name: logs\n        emptyDir: {}"
        ]
      ],
      "recap": [
        [
          "Store sensitive data",
          "Secret"
        ],
        [
          "Reference one field",
          "secretKeyRef"
        ],
        [
          "Inspect the key count",
          "DATA"
        ],
        [
          "Confirm real behavior",
          "Try the preview"
        ]
      ],
      "next": "The app now has its invitation code. Does that mean it should be able to list every Secret in the namespace?"
    },
    {
      "title": "Give the app an identity",
      "hook": "Your invitation check works. A teammate wants a status page that counts Pods. Should the chat app and the status page share the same permissions?",
      "tip": "The securityContext under a container affects that process. The serviceAccountName under the Pod specification applies to the whole Pod.",
      "docs": [
        "https://kubernetes.io/docs/tasks/configure-pod-container/security-context/",
        "https://kubernetes.io/docs/concepts/security/service-accounts/"
      ],
      "steps": [
        {
          "title": "First, limit what runs inside the app",
          "body": "The app needs to answer chats, not run as the all-powerful Linux user called root. Copy `preview-app.yaml` to `restricted-app.yaml`. Under the `app` container, alongside `image`, add a `securityContext`. `runAsNonRoot` requires a non-root process. Our example image already runs as a numeric non-root user. `allowPrivilegeEscalation: false` prevents this ordinary process from gaining privileges when it runs another program. These settings apply to this container only.",
          "source": "restricted-app.yaml · inside app",
          "code": "        securityContext:\n          runAsNonRoot: true\n          allowPrivilegeEscalation: false",
          "output": "",
          "flow": [
            "App process",
            "Non-root user",
            "No privilege gain"
          ],
          "note": "These Linux settings do not grant Kubernetes API permissions.",
          "parts": []
        },
        {
          "title": "Whose name goes on the request?",
          "body": "A Linux user controls how a process runs inside a container. When a program asks Kubernetes for a list of Pods, the API needs an identity for that request. A `ServiceAccount` gives a workload an identity in its namespace. Without an explicit choice, Pods normally use the `default` account. Give the app and status page separate identities so they can receive different permissions.",
          "source": "accounts.yaml · complete file",
          "code": "apiVersion: v1\nkind: ServiceAccount\nmetadata:\n  name: chat-runner\n---\napiVersion: v1\nkind: ServiceAccount\nmetadata:\n  name: status-reader",
          "output": "",
          "flow": [
            "chat namespace",
            "chat-runner",
            "status-reader"
          ],
          "note": "The three dashes separate two YAML documents.",
          "parts": []
        },
        {
          "title": "Create both accounts before using them",
          "body": "In an isolated lab where you can manage access, `apply -f accounts.yaml` submits both documents. `-n chat` selects the existing practice namespace. Each output line confirms one account. The status page is still a plan, but we can already check its intended permissions.",
          "source": "Practice terminal · example",
          "code": "kubectl apply -f accounts.yaml -n chat",
          "output": "serviceaccount/chat-runner created\nserviceaccount/status-reader created",
          "flow": [
            "accounts.yaml",
            "2 objects",
            "Separate identities"
          ],
          "note": "Use a disposable lab with no extra grants to these accounts.",
          "parts": [
            [
              "apply",
              "Create or update both accounts."
            ],
            [
              "-f accounts.yaml",
              "Read the two YAML documents."
            ],
            [
              "-n chat",
              "Use the existing chat namespace."
            ]
          ]
        },
        {
          "title": "Does ChaiGPT need to call the API?",
          "body": "The node already supplies the invitation code. The app has no reason to look up a Secret directly. Under the Pod template’s `spec`, set `serviceAccountName` alongside `containers`. Kubernetes normally supplies an API credential called a token. Setting `automountServiceAccountToken` to `false` skips that automatic mount for the whole Pod.",
          "source": "restricted-app.yaml · inside template",
          "code": "    spec:\n      serviceAccountName: chat-runner\n      automountServiceAccountToken: false",
          "output": "",
          "flow": [
            "chat-runner",
            "No automatic token",
            "Invite still supplied"
          ],
          "note": "The Secret reference stays in the app’s environment settings.",
          "parts": []
        },
        {
          "title": "Check that the preview still works",
          "body": "Apply the complete `restricted-app.yaml` file with `-f`. Keep `-n chat` so this updates the practice Deployment. Once the rollout finishes, try the invitation again. The example image supports a non-root user, so the app starts and accepts the dummy code. An image that insists on root would fail to start with this security context.",
          "source": "Practice terminal · example",
          "code": "kubectl apply -f restricted-app.yaml -n chat",
          "output": "deployment.apps/chaigpt configured",
          "flow": [
            "Same v3 image",
            "New Pod settings",
            "Preview works"
          ],
          "note": "The example image supports non-root startup.",
          "parts": [
            [
              "apply",
              "Update only the named Deployment in this file."
            ],
            [
              "-f restricted-app.yaml",
              "Read the complete restricted Pod template."
            ],
            [
              "-n chat",
              "Select the practice namespace."
            ]
          ]
        }
      ],
      "files": [
        [
          "accounts.yaml",
          "apiVersion: v1\nkind: ServiceAccount\nmetadata:\n  name: chat-runner\n---\napiVersion: v1\nkind: ServiceAccount\nmetadata:\n  name: status-reader"
        ],
        [
          "restricted-app.yaml",
          "apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: chaigpt\nspec:\n  replicas: 5\n  strategy:\n    type: RollingUpdate\n    rollingUpdate:\n      maxSurge: 1\n      maxUnavailable: 0\n  selector:\n    matchLabels:\n      app: chaigpt\n  template:\n    metadata:\n      labels:\n        app: chaigpt\n    spec:\n      serviceAccountName: chat-runner\n      automountServiceAccountToken: false\n      initContainers:\n      - name: get-model\n        image: get-model:v1\n        volumeMounts:\n        - name: model\n          mountPath: /model\n      containers:\n      - name: app\n        image: chaigpt:v3\n        securityContext:\n          runAsNonRoot: true\n          allowPrivilegeEscalation: false\n        env:\n        - name: GREETING\n          valueFrom:\n            configMapKeyRef:\n              name: chat-settings\n              key: greeting\n        - name: INVITE_CODE\n          valueFrom:\n            secretKeyRef:\n              name: chat-access\n              key: invite\n        readinessProbe:\n          httpGet:\n            path: /ready\n            port: 8080\n          periodSeconds: 5\n        volumeMounts:\n        - name: model\n          mountPath: /model\n        - name: logs\n          mountPath: /logs\n      - name: log-shipper\n        image: log-shipper:v1\n        volumeMounts:\n        - name: logs\n          mountPath: /logs\n      volumes:\n      - name: model\n        emptyDir: {}\n      - name: logs\n        emptyDir: {}"
        ]
      ],
      "recap": [
        [
          "Limit a process",
          "securityContext"
        ],
        [
          "Name a Pod identity",
          "ServiceAccount"
        ],
        [
          "Skip the automatic credential",
          "automountServiceAccountToken"
        ]
      ],
      "next": "The chat app can work without calling Kubernetes. How will the status page get permission to count Pods?"
    },
    {
      "title": "Who can see the Pods?",
      "hook": "The preview still works without an automatic API credential. The status page has a different job. How can status-reader count Pods without being allowed to delete them?",
      "tip": "A Role describes allowed actions. A RoleBinding names who receives them. If a check fails, inspect both the subject namespace and the binding namespace.",
      "docs": [
        "https://kubernetes.io/docs/concepts/security/service-accounts/",
        "https://kubernetes.io/docs/reference/access-authn-authz/rbac/",
        "https://kubernetes.io/docs/reference/kubectl/generated/kubectl_auth/kubectl_auth_can-i/"
      ],
      "steps": [
        {
          "title": "Describe one permission for the status page",
          "body": "The status page only counts Pods. Role-based access control (RBAC) uses a `Role` to list allowed actions in one namespace. The empty string in `apiGroups` selects the core API group where Pods live. `resources` lists the object type. `verbs` lists allowed actions. The square brackets hold lists. `list` can return whole Pod records, so the page must protect that information.",
          "source": "pod-list.yaml · complete Role",
          "code": "apiVersion: rbac.authorization.k8s.io/v1\nkind: Role\nmetadata:\n  name: pod-list\n  namespace: chat\nrules:\n- apiGroups: [\"\"]\n  resources: [\"pods\"]\n  verbs: [\"list\"]",
          "output": "",
          "flow": [
            "chat namespace",
            "pods",
            "list only"
          ],
          "note": "This Role has no effect on a user until it is assigned.",
          "parts": []
        },
        {
          "title": "Connect the permission to the right identity",
          "body": "A `RoleBinding` assigns a Role. Under `subjects`, name the account receiving access. `roleRef` points to the `pod-list` Role in the binding’s namespace. Its `apiGroup` names the RBAC API. Save this as `status-binding.yaml`. The subject is `status-reader`, so the chat app doesn’t gain the same grant.",
          "source": "status-binding.yaml · complete binding",
          "code": "apiVersion: rbac.authorization.k8s.io/v1\nkind: RoleBinding\nmetadata:\n  name: status-can-list\n  namespace: chat\nsubjects:\n- kind: ServiceAccount\n  name: status-reader\n  namespace: chat\nroleRef:\n  apiGroup: rbac.authorization.k8s.io\n  kind: Role\n  name: pod-list",
          "output": "",
          "flow": [
            "status-reader",
            "status-can-list",
            "pod-list Role"
          ],
          "note": "The binding belongs in chat, where the Pods are.",
          "parts": []
        },
        {
          "title": "Apply the permission and check its limits",
          "body": "Repeat `-f` to send both files in one command. The first defines the Role, the second assigns it. Creation confirms the rules were saved. To see what they actually allow, compare the next two permission checks.",
          "source": "Practice terminal · example",
          "code": "kubectl apply -f pod-list.yaml -f status-binding.yaml -n chat",
          "output": "role.rbac.authorization.k8s.io/pod-list created\nrolebinding.rbac.authorization.k8s.io/status-can-list created",
          "flow": [
            "Create Role",
            "Bind account",
            "Check access"
          ],
          "note": "Expected in this isolated lab with no broader grants.",
          "parts": [
            [
              "apply",
              "Create or update the two access-control objects."
            ],
            [
              "-f pod-list.yaml",
              "Read the Role."
            ],
            [
              "-f status-binding.yaml",
              "Read the RoleBinding that assigns it."
            ],
            [
              "-n chat",
              "Keep the grant in the practice namespace."
            ]
          ]
        },
        {
          "title": "Can the status page see the Pod list?",
          "body": "An authorized lab administrator can use `auth can-i` to ask the API a permission question. `list pods` names the action and resource. `--as` checks as a different identity, which requires impersonation permission. The standard ServiceAccount identity ends with its namespace and name. `-n chat` chooses where to check. If impersonation is forbidden, ask the lab administrator to check.",
          "source": "Practice terminal · example",
          "code": "kubectl auth can-i list pods --as=system:serviceaccount:chat:status-reader -n chat",
          "output": "yes",
          "flow": [
            "status-reader",
            "list pods",
            "Allowed"
          ],
          "note": "Requires permission to impersonate the account.",
          "parts": [
            [
              "auth can-i",
              "Check whether an action is authorized."
            ],
            [
              "list pods",
              "Ask about listing Pods."
            ],
            [
              "--as=system:serviceaccount:chat:status-reader",
              "Check as the status-reader ServiceAccount in chat. Requires impersonation permission."
            ],
            [
              "-n chat",
              "Evaluate permission in the chat namespace."
            ]
          ]
        },
        {
          "title": "Can it delete a Pod too?",
          "body": "Change just the verb to `delete`. This asks about permission without sending a delete request. In our lab, `no` confirms the identity can’t delete Pods. If you get `yes`, another grant may give the account more access. RBAC permissions add together. A narrow Role doesn’t cancel a broader grant.",
          "source": "Practice terminal · example",
          "code": "kubectl auth can-i delete pods --as=system:serviceaccount:chat:status-reader -n chat",
          "output": "no",
          "flow": [
            "status-reader",
            "delete pods",
            "Denied"
          ],
          "note": "No Pods are deleted by this check.",
          "parts": [
            [
              "auth can-i",
              "Check whether an action is authorized."
            ],
            [
              "delete pods",
              "Ask about deleting Pods without doing it."
            ],
            [
              "--as=system:serviceaccount:chat:status-reader",
              "Check as the status-reader ServiceAccount in chat. Requires impersonation permission."
            ],
            [
              "-n chat",
              "Evaluate permission in the chat namespace."
            ]
          ]
        }
      ],
      "files": [
        [
          "pod-list.yaml",
          "apiVersion: rbac.authorization.k8s.io/v1\nkind: Role\nmetadata:\n  name: pod-list\n  namespace: chat\nrules:\n- apiGroups: [\"\"]\n  resources: [\"pods\"]\n  verbs: [\"list\"]"
        ],
        [
          "status-binding.yaml",
          "apiVersion: rbac.authorization.k8s.io/v1\nkind: RoleBinding\nmetadata:\n  name: status-can-list\n  namespace: chat\nsubjects:\n- kind: ServiceAccount\n  name: status-reader\n  namespace: chat\nroleRef:\n  apiGroup: rbac.authorization.k8s.io\n  kind: Role\n  name: pod-list"
        ]
      ],
      "recap": [
        [
          "Define allowed actions",
          "Role"
        ],
        [
          "Assign the Role",
          "RoleBinding"
        ],
        [
          "Check an action",
          "auth can-i"
        ]
      ],
      "next": "The preview works with limited permissions. Can you spot what changed when a teammate tries the same setup?"
    }
  ],
  "quiz": {
    "hook": "It’s the evening before launch. You and a teammate rehearse the preview in the chat namespace. Three observations need a decision.",
    "questions": [
      {
        "q": "You updated the ConfigMap an hour ago. New chats still show the old greeting. The app reads GREETING at startup. What should you do after checking the saved value?",
        "o": [
          "Rebuild v3 with a new label.",
          "Change the status page’s Role.",
          "Roll out fresh Pods so they receive the new setting.",
          "Wait for existing environment variables to refresh."
        ],
        "a": 2,
        "why": "The greeting entered the app through an environment variable when its container started. Updating the ConfigMap alone leaves that value unchanged in running containers.",
        "review": 1,
        "source": "Demo console",
        "code": "chat-settings.greeting   Welcome back!\nCurrent GREETING         Hello",
        "flow": [
          "ConfigMap updated",
          "Same Pods",
          "Old greeting"
        ],
        "note": "The Pod template has not changed."
      },
      {
        "q": "A new preview container won’t start. The Secret exists in chat and contains one key named invite. What is the smallest fix?",
        "o": [
          "Change key to invite and reapply the Deployment.",
          "Copy the code into the greeting ConfigMap.",
          "Print all environment values in the chat log.",
          "Change the container name to invite."
        ],
        "a": 0,
        "why": "The reference must match both the object and its key. Changing the key fixes the lookup without revealing the value.",
        "review": 2,
        "source": "preview-app.yaml · excerpt",
        "code": "secretKeyRef:\n  name: chat-access\n  key: invitation",
        "flow": [
          "chat-access exists",
          "invite stored",
          "invitation requested"
        ],
        "note": "The two key names differ."
      },
      {
        "q": "The status page can list Pods but can’t delete them. It only displays a count. What should you change?",
        "o": [
          "Allow all verbs in the Role.",
          "Run the page as root.",
          "Grant chat-runner the same Role.",
          "Keep the current access."
        ],
        "a": 3,
        "why": "The status page needs list and already has it. There is no reason to allow deletion. A Linux user setting would not change API authorization.",
        "review": 4,
        "source": "Administrator’s permission checks",
        "code": "status-reader in chat\nlist pods     yes\ndelete pods   no",
        "flow": [
          "Count Pods",
          "List allowed",
          "Delete denied"
        ],
        "note": "Both checks used the same identity."
      }
    ],
    "next": "Your friend opens the preview through a helper page. It sends requests to one Pod’s IP address. After a replacement, why does the page stop working?"
  }
};
