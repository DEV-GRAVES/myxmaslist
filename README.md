# Chris' Xmas List for Mom
A public, read-only Christmas gift guide. GitHub Pages serves the website. The authoritative list is `data/gifts.json`; each visitor loads it on page load. No local storage, snapshot URLs, Google Sheets, or credentials in the frontend.

## Add a gift
ChatGPT should research consumer retail links through Christmas Day 2026 unless explicitly excluded. Microsoft and work links are not gifts. Read the current JSON, preserve existing entries, check duplicates by URL and exact variant, append or update the verified item, and commit to master. Never invent prices, inventory, promo codes, or delivery dates. Use null for unknown cost and empty strings for unavailable notes. Public repository: never store personal information, tokens, or private URLs.

Example schema (not a real gift):
```json
{"id":"unique-id","name":"Product name","description":"Exact size/color/model","cost":null,"store":"Retailer","url":"https://example.com/product","image":"","category":"Other","availability":"","delivery":"","promoCodes":"","notes":"","alternatives":[],"addedAt":"2026-11-28","lastChecked":"2026-11-28"}
```
Alternatives: objects with store, url, cost (number or null), notes. Prices in USD. Estimated total excludes unknown prices.

## Deployment
In Settings > Pages, choose Deploy from a branch, master, / (root), and Save. Expected URL: https://dev-graves.github.io/myxmaslist/. Updates deploy automatically after commits. Run npm test; locally serve with python3 -m http.server 8000.
