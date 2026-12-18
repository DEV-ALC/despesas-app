ifeq ($(OS),Windows_NT)
  export UID ?= 1000
  export GID ?= 1000
  MKDIR_OUTPUT := if not exist output mkdir output
else
  export UID := $(shell id -u)
  export GID := $(shell id -g)
  MKDIR_OUTPUT := mkdir -p output
endif

COMPOSE := docker compose -f ./ci/docker/docker-compose.yaml

.PHONY: apk
apk:
	@$(MKDIR_OUTPUT)
	$(COMPOSE) --profile build run --rm --build android-builder

.PHONY: apk-prod
apk-prod:
	@$(MKDIR_OUTPUT)
	$(COMPOSE) --profile build run --rm --build android-builder android-build.sh release

.PHONY: dev
dev:
	$(COMPOSE) up --build app

.PHONY: down
down:
	$(COMPOSE) --profile build down

.PHONY: help
help:
	@echo "Comandos disponíveis:"
	@echo ""
	@echo "  help                  - Mostra esta ajuda"
	@echo ""
	@echo "Android:"
	@echo "  apk                   - Gera o APK de debug em ./output/despesas-app-debug.apk"
	@echo "  apk-prod              - Gera o APK release otimizado em ./output/despesas-app-release.apk"
	@echo ""
	@echo "Dev (docker compose):"
	@echo "  dev                   - Sobe o dev server em https://<IP-da-máquina>:5173"
	@echo "  down                  - Derruba os containers do projeto"
