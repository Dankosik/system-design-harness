.DEFAULT_GOAL := doctor
tools := snapshot diff verify-snapshot verify-lock check-package check-sql builder-brief board-overview board-show board-status
.PHONY: doctor test board board-stop install-excalidraw-skill $(tools)

export PROJECT STAGE REV FROM TO PG_IMAGE FRAME OPEN

$(tools):
	@node tools/harness.mjs $@

doctor:
	@command -v node >/dev/null || (echo "Missing node (>= 22.19 required)" && exit 1)
	@command -v npx >/dev/null || (echo "Missing npx" && exit 1)
	@echo "node: $$(node -v)"
	@node -e 'const [major, minor] = process.versions.node.split(".").map(Number); if (major < 22 || major === 22 && minor < 19) throw Error("Use Node.js 22.19 or later")'
	@test -x node_modules/.bin/excalidraw && test -x node_modules/.bin/mcp-excalidraw-server || (echo "Run npm ci at the harness root" && exit 1)
	@node_modules/.bin/excalidraw --version
	@node_modules/.bin/mcp-excalidraw-server status || test $$? -eq 3

test:
	@node --test .agents/skills/live-whiteboard/scripts/compile-frame.test.mjs tools/*.test.mjs

ifneq ($(strip $(PROJECT)),)
board board-stop:
	@node tools/harness.mjs $@
else
board:
	@npx -y mcp-excalidraw-server start
	@open http://127.0.0.1:3000 2>/dev/null || echo "Open http://127.0.0.1:3000 in your browser"

board-stop:
	@npx -y mcp-excalidraw-server stop
endif

install-excalidraw-skill:
	@mkdir -p .agents/skills
	@npx -y mcp-excalidraw-server install-skill --dir .agents/skills
