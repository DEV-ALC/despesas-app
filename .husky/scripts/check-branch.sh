#!/usr/bin/env sh

local_branch_name="$(git rev-parse --abbrev-ref HEAD)"
pattern_branch_regex='^((feature|hotfix)/[a-z0-9]+(-[a-z0-9]+)*|develop|main)$'

message="❌ Branch inválida!
Seu branch atual é: $local_branch_name
Branches devem seguir o padrão: feature/<nome>, hotfix/<nome>, develop ou main.
Renomeie seu branch para um nome válido e tente novamente."

if echo "$local_branch_name" | grep -Eq "$pattern_branch_regex"; then
  echo "✅ Branch '$local_branch_name' está no padrão!"
else
  echo "$message"
  exit 1
fi
