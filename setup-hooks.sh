#!/usr/bin/env sh
set -eu

git config core.hooksPath .githooks
chmod +x .githooks/commit-msg .githooks/pre-commit
