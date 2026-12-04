PORT ?= 5500

.PHONY: dev

# Live-reloading local server. Not 3000: auth.js uses the local API there.
dev:
	npx --yes browser-sync start --server --files "*.html,*.css,*.js,assets/**" --port $(PORT) --no-open
