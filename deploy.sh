#!/usr/bin/env bash
# Runs ON the target web server. Downloads a build from Nexus and switches the
# "current" symlink to it. Usage: bash deploy.sh <version>
set -euo pipefail

VERSION="${1:?usage: deploy.sh <version>}"

# Read-only Nexus credentials live on the server, not in Jenkins/CLI args:
#   NEXUS_URL=http://nexus.example.com:8081
#   NEXUS_RAW_REPO=ecommerce-raw
#   NEXUS_USER=deploy-ro
#   NEXUS_PASSWORD=...
ENV_FILE="${ENV_FILE:-/etc/ecommerce-app/deploy.env}"
if [ -f "$ENV_FILE" ]; then
  # shellcheck disable=SC1090
  . "$ENV_FILE"
fi
: "${NEXUS_URL:?NEXUS_URL not set}"
: "${NEXUS_RAW_REPO:?NEXUS_RAW_REPO not set}"

APP_NAME="${APP_NAME:-ecommerce-app}"
BASE_DIR="${BASE_DIR:-/var/www/${APP_NAME}}"
RELEASE_DIR="${BASE_DIR}/releases/${VERSION}"
ARCHIVE="$(mktemp)"
trap 'rm -f "$ARCHIVE"' EXIT

URL="${NEXUS_URL}/repository/${NEXUS_RAW_REPO}/${APP_NAME}/${VERSION}/${APP_NAME}-${VERSION}.tgz"
echo "Downloading ${URL}"

CURL_AUTH=()
if [ -n "${NEXUS_USER:-}" ]; then
  CURL_AUTH=(-u "${NEXUS_USER}:${NEXUS_PASSWORD:-}")
fi
curl --fail --silent --show-error --location "${CURL_AUTH[@]}" -o "$ARCHIVE" "$URL"

mkdir -p "$RELEASE_DIR"
tar -xzf "$ARCHIVE" -C "$RELEASE_DIR"

# Atomic switch; web server (nginx) should serve ${BASE_DIR}/current
ln -sfn "$RELEASE_DIR" "${BASE_DIR}/current"

# Keep the last 5 releases
ls -1dt "${BASE_DIR}"/releases/* | tail -n +6 | xargs -r rm -rf

echo "Deployed ${APP_NAME} ${VERSION} -> ${BASE_DIR}/current"
