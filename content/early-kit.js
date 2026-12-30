course.earlyKit = [
    ['1-2.html', '1.2 Inside a cluster', [
      ['kubectl get pods -o wide', 'look under NODE to find each Pod’s machine'],
    ]],
    ['1-3.html', '1.3 Objects and desired state', [
      ['kubectl create deployment chaigpt --image=chaigpt:v2 --replicas=5 --dry-run=client -o yaml > app.yaml',
        'This optional draft overwrites app.yaml. The story requests 2Gi per Pod, or 10Gi for five copies. For Minikube, skip this draft and use the ChaiGPT project link for labs/app.yaml (64Mi per Pod).',
        'Generate app.yaml (optional)', [
          ['create deployment chaigpt', 'Name the Deployment chaigpt.'],
          ['--image=chaigpt:v2', 'Use version v2 of the ChaiGPT image from the story.'],
          ['--replicas=5', 'Request five copies of the app, one per Pod.'],
          ['--dry-run=client', 'Prepare the Deployment locally without creating it.'],
          ['-o yaml', 'Print the configuration as YAML.'],
          ['> app.yaml', 'Your shell saves the output in the current folder, replacing any file with this name.'],
        ]],
      ['kubectl apply -f app.yaml',
        'This example uses your current cluster and namespace. For the continuing project, use the commands in the ChaiGPT project link to target chaigpt-lab and the chat namespace.',
        'Apply the file', [
          ['apply', 'Tell Kubernetes what you want it to run. It works toward that state.'],
          ['-f app.yaml', 'Use the file from step 1 or your own saved copy. Run this from its folder.'],
        ]],
      ['kubectl get deployment chaigpt',
        'Look for 5/5 under READY. It can take a moment for all five Pods to become ready.',
        'Check the Deployment', [
          ['get deployment', 'Show the current status of a Deployment.'],
          ['chaigpt', 'Select the name from metadata.name in app.yaml.'],
          ['READY', 'For example, 3/5 means three of the five requested Pods are ready.'],
        ]],
    ], ['app.yaml', `apiVersion: apps/v1
kind: Deployment
metadata:
  name: chaigpt
spec:
  replicas: 5
  selector:              # choose Pods by label
    matchLabels:         # must match the template labels
      app: chaigpt
  template:              # recipe for each Pod
    metadata:
      labels:
        app: chaigpt
    spec:
      containers:
        - name: chaigpt
          image: chaigpt:v2  # build locally first
          resources:
            requests:
              memory: 2Gi`]],
    ['2-2.html', '2.2 Your first Pod', [
      ["kubectl run chaigpt --image=chaigpt:v2 --dry-run=client -o yaml > pod.yaml", "Use a fresh folder. This command overwrites pod.yaml.", "Write the file on your laptop", [["kubectl run chaigpt", "Ask kubectl to create a Pod named chaigpt."], ["--image=chaigpt:v2", "Use version v2 of our locally built app image."], ["--dry-run=client", "Prepare the object without creating it in the cluster."], ["-o yaml", "Print the result in YAML format."], ["> pod.yaml", "Your shell saves the output to this file, replacing any existing contents."]]],
      ["kubectl apply -f pod.yaml", "Created does not mean ready.", "Create one standalone Pod", [["apply", "Create the object if missing or apply changes to an existing object."], ["-f pod.yaml", "Read the desired configuration from this file."]]],
      ["kubectl get pods", "Check READY and STATUS.", "Can it answer a chat?", [["get", "Show a snapshot of resources."], ["pods", "List Pods in the current namespace. Run again if the Pod is still Pending."]]],
      ["kubectl logs chaigpt", "Look for model startup messages.", "Read the app’s startup messages", [["logs", "Read the container’s printed messages."], ["chaigpt", "Select the Pod by name."]]],
      ["kubectl describe pod chaigpt", "Look for image download warnings.", "What if the logs are empty?", [["describe", "Show details, including recent Events when available."], ["pod chaigpt", "Inspect the Pod named chaigpt."]]],
      ["kubectl exec -it chaigpt -- sh", "Leave the shell with exit.", "Check the model from inside", [["exec", "Run a command in a running container."], ["-it", "Keep input open (-i) and allocate a terminal (-t)."], ["chaigpt", "Choose our single-container Pod."], ["-- sh", "Run sh inside the container. Some images have no shell."], ["ls /model", "List files in the model directory inside this example container."], ["exit", "Close the shell before running the next command locally."]]],
      ["kubectl delete pod chaigpt", "No controller replaces this Pod.", "Remove the practice Pod", [["delete", "Remove the specified resource from the current cluster and namespace."], ["pod chaigpt", "Target only this standalone practice Pod. Check your cluster and Pod name first."]]],
    ], ['pod.yaml', `apiVersion: v1
kind: Pod
metadata:
  name: chaigpt
spec:
  containers:
  - name: chaigpt
    image: chaigpt:v2`], "Inspect and remove one standalone practice Pod."],
    ['2-3.html', '2.3 Download the model first', [], ['model.yaml', `apiVersion: v1
kind: Pod
metadata:
  name: chaigpt
spec:
  initContainers:
  - name: get-model
    image: get-model:v1
    volumeMounts:
    - name: model
      mountPath: /model
  containers:
  - name: app
    image: chaigpt:v3
    volumeMounts:
    - name: model
      mountPath: /model
  volumes:
  - name: model
    emptyDir: {}`]],
    ['2-4.html', '2.4 Share and inspect logs', [
      ["kubectl apply -f v3.yaml", "Use the practice cluster and the images you built for the lab.", "Create the v3 Pod", [["apply", "Create or update the object described in the file. The old practice Pod was deleted."], ["-f v3.yaml", "Read the local file v3.yaml."]]],
      ["kubectl get pod chaigpt", "Check setup progress and readiness.", "Inspect one Pod", [["get pod", "Show a snapshot of a single Pod."], ["chaigpt", "Use the name under metadata. Run again to see changes."]]],
      ["kubectl logs chaigpt -c get-model", "Check the download while the app waits.", "Read setup messages", [["logs chaigpt", "Read printed output from the Pod named chaigpt."], ["-c get-model", "Select the container named get-model."]]],
      ["kubectl logs chaigpt -c log-shipper", "Check what the helper printed.", "Inspect the shipper", [["logs chaigpt", "Request container output from this Pod."], ["-c log-shipper", "Choose the helper by name. Use -c app for ChaiGPT."]]],
    ], ['v3.yaml', `apiVersion: v1
kind: Pod
metadata:
  name: chaigpt
spec:
  initContainers:
  - name: get-model
    image: get-model:v1
    volumeMounts:
    - name: model
      mountPath: /model
  containers:
  - name: app
    image: chaigpt:v3
    volumeMounts:
    - name: model
      mountPath: /model
    - name: logs
      mountPath: /logs
  - name: log-shipper
    image: log-shipper:v1
    volumeMounts:
    - name: logs
      mountPath: /logs
  volumes:
  - name: model
    emptyDir: {}
  - name: logs
    emptyDir: {}`], 'Check the model download and log forwarding in one practice Pod.'],
    ['3-1.html', '3.1 Who runs what?', [
      ["kubectl create deployment chaigpt --image=chaigpt:v2 --replicas=5", "Use a fresh practice namespace. Skip this if the Deployment from app.yaml already exists there.", "Keep five copies running", [["kubectl create", "Ask the API server to create a new object now."], ["deployment chaigpt", "Choose the object type and its name."], ["--image=chaigpt:v2", "Run the working v2 image in each Pod."], ["--replicas=5", "Request five Pods across the cluster."]]],
      ["kubectl create job import-chats --image=chaigpt-tools:v1 -- python import.py", "The example tools image includes Python and the import script.", "Import the beta chats", [["create job import-chats", "Create a Job named import-chats with one successful completion as its goal."], ["--image=chaigpt-tools:v1", "Use the image with the scripts."], ["--", "End kubectl options. The rest runs inside the container."], ["python import.py", "Use Python to run the import script."]]],
      ["kubectl create cronjob nightly-cleanup --image=chaigpt-tools:v1 --schedule=\"0 2 * * *\" -- python cleanup.py", "The schedule uses the controller’s local time zone by default.", "Schedule nightly cleanup", [["create cronjob nightly-cleanup", "Create a schedule named nightly-cleanup that creates Jobs."], ["--image=chaigpt-tools:v1", "Use the same tools image for each run."], ["--schedule=\"0 2 * * *\"", "Minute 0, hour 2, every day of the month, every month, every day of the week. Quotes keep the schedule together."], ["-- python cleanup.py", "Run the cleanup script inside each scheduled Job’s Pod."]]],
      ["kubectl apply -f collector.yaml", "Use the complete example file below. Build the collector image in the local lab first.", "Place a collector on each eligible node", [["apply", "Create the DaemonSet or update its configuration."], ["-f collector.yaml", "Read the local YAML file. Its metadata.name is node-collector."]]],
      ["kubectl get deploy,jobs,cronjobs,ds", "Read the current namespace. The comma-separated list requests four resource types.", "Check the four workloads", [["get", "Show a snapshot of current resources."], ["deploy", "Deployments. READY compares ready Pods with the target."], ["jobs", "Jobs. COMPLETIONS counts successful finishes against the goal."], ["cronjobs", "CronJobs. SCHEDULE shows when Jobs are due."], ["ds", "DaemonSets. Compare DESIRED and READY with eligible nodes."]]],
    ], ['collector.yaml', `apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: node-collector
spec:
  selector:
    matchLabels:
      app: node-collector
  template:
    metadata:
      labels:
        app: node-collector
    spec:
      containers:
      - name: collector
        image: node-collector:v1`], 'Run the chat app, import, nightly cleanup and node monitors in a practice cluster.'],
  ];
