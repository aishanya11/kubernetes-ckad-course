#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
minikube -p chaigpt-lab status
images=()
build() {
  local target=$1 tag=$2
  shift 2
  docker build --target "$target" -t "$tag" "$@" app
  images+=("$tag")
}
build app chaigpt:v2
build app chaigpt:v3-fixed --build-arg VERSION=v3-fixed
build v3 chaigpt:v3
build broken chaigpt:v3.1
build model get-model:v1
build shipper log-shipper:v1
build tools chaigpt-tools:v1
build collector node-collector:v1
archive=$(mktemp -d)
trap 'rm -f "$archive/images.tar"; rmdir "$archive"' EXIT
docker save -o "$archive/images.tar" "${images[@]}"
minikube -p chaigpt-lab image load "$archive/images.tar"
minikube -p chaigpt-lab image ls
