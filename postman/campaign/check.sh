#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
postman request GET https://snowy-limit-3c3cphemu-obs.xavier-meex.workers.dev/comea --timeout 20000 --script-post-request @assertions.js
