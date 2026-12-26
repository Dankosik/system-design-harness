.PHONY: doctor test board board-stop install-excalidraw-skill

doctor:
	@command -v node >/dev/null || (echo "Missing node (>= 22 required)" && exit 1)
	@command -v npx >/dev/null || (echo "Missing npx" && exit 1)
	@echo "node: $$(node -v)"
	@npx -y @excalidraw/cli --version
	@npx -y mcp-excalidraw-server status || true

test:
	@node --test .agents/skills/live-whiteboard/scripts/compile-frame.test.mjs

board:
	@npx -y mcp-excalidraw-server start
	@open http://127.0.0.1:3000 2>/dev/null || echo "Open http://127.0.0.1:3000 in your browser"

board-stop:
	@npx -y mcp-excalidraw-server stop

install-excalidraw-skill:
	@mkdir -p .agents/skills
	@npx -y mcp-excalidraw-server install-skill --dir .agents/skills
