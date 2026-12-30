# Learn Kubernetes

Follow ChaiGPT from its first shared link to a million users. Each module starts with an incident. Write what you would try, follow the diagram, then test your reasoning against three new scenarios.

**[Open the course home](index.html)** · [Teaching and review principles](CONTRIBUTING.md)

## Run locally

The course is a static site. Open `index.html` directly or serve the project folder over HTTP for reliable progress across pages. From this folder, run the following command and open [localhost](http://127.0.0.1:8000/).

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

No sign-in, package install or build step is needed to read the course. The theme, answers and progress stay in browser storage. Different browser profiles, origins and some local file URLs have separate storage.

## Course map

| Module | What you will do |
| --- | --- |
| [0 · Optional setup](0-1.html) | Create a disposable Minikube profile and run a smoke test. |
| [1 · Foundations](1-1.html) | Follow a traffic spike from a Docker container to desired state. |
| [2 · Pods](2-1.html) | Start a Pod, share a model and inspect a log shipper. |
| [3 · Workloads](3-1.html) | Choose a controller and follow a replacement through its ReplicaSet. |
| [4 · Rollouts](4-1.html) | Move five copies to v3 and recover from a broken release. |
| [5 · Config and security](5-1.html) | Separate settings, sensitive data, identities and access. |
| [6 · Networking](6-1.html) | Trace a request through a Service, Ingress and network policy. |
| [7 · Storage](7-1.html) | Check whether a file survives Pod replacement. |
| [8 · Debugging](8-1.html) | Use events, logs, resource limits and probes during an outage. |
| [9 · Exam practice](9-1.html) | Deploy a web app, repair a Service and prove connectivity with a Job. |

**My Kit** collects commands and YAML through the current lesson. Use search to find a file or flag. **Journey** records visited lessons and quiz attempts. The user count is fictional story progress. It does not predict an exam result.

## Practice safely

- [Build ChaiGPT and run the module labs](labs.html#m0) on a disposable Minikube cluster. The local app finds answers in a small offline collection. It needs no API key. Run commands in your terminal. The incidents and terminal snapshots illustrate what to look for, so names and timings will vary.
- You can also practice with public images. Look for **Hands-on lab** on [Setup](0-1.html), [7.2–7.3](7-2.html) and [Module 9](9-1.html). Download the five complete files from My Kit → YAML as you reach the exercises. Use a disposable Minikube profile with a default StorageClass.
- Check the active context and namespace before writing anything. Use disposable data, keep secrets out of your files and follow the cleanup steps in 9.3 and 0.2. Never run the deletion exercises against a shared cluster.
- The official references in the wrap-ups explain the Kubernetes behavior behind each example.

## Project structure

- `app/` contains ChaiGPT and its helper images. `labs.html` guides you through the local exercises.
- `index.html` is the home page. Numbered HTML files are stable lesson URLs. A suffix of `-q` means Quick check.
- `content/` holds module data, opening incidents and the early command catalog. Modules 1–2 and lesson 3.1 use custom HTML diagrams.
- `assets/` contains the shared frame, navigation, lesson and quiz renderer, interactive diagrams and styles.
- `kit.js`, `journey.js` and `theme.js` implement the shared controls. `cluster-diagram.js` powers the cluster view.
- `tests/` contains catalog, browser and manifest checks.

## Checks

Use a recent Node.js release with built-in WebSocket support (22.4 or newer) and a Chromium browser. The browser test uses an isolated temporary profile. Set `CHROME_BIN` to your browser executable if it is not named `chromium`. The manifest check also requires Ruby with YAML support.

```sh
node --test tests/course.test.mjs
node tests/browser.mjs
node tests/manifests.mjs | ruby tests/manifests.rb
```

These checks exercise the website and inspect example files locally. They do not deploy workloads or replace a live lab test.
