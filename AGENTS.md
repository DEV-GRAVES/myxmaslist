# Christmas list intake — through December 25, 2026 (America/New_York)

Treat every consumer product URL shared by the owner, including shortened URLs, mobile app shares, and explicit product additions without URLs, as an instruction to add or update the gift unless explicitly excluded. Work/Microsoft links are excluded. No additional confirmation is needed for routine gift commits.

## Required transaction
1. Open this repository and read `data/gifts.json` from `master` with its current blob SHA. GitHub is the authoritative gift catalog; the ChatGPT page is optional secondary reference, not the publication destination.
2. Resolve the product and original URL; preserve requested size, color and model. Research name, description, retailer, price, image URL, availability, delivery, promotional codes and alternatives where verifiable. Never fabricate details. If identity or price is unavailable, immediately save a pending entry using the original URL and null cost; do not drop the submission.
3. Deduplicate by canonical product/model and selected variant, or normalized URL when identity is unknown. Preserve original URL, existing fields and addedAt. Merge updates and retain all unrelated entries. Each explicitly requested item in a multi-item request gets its own entry.
4. Follow the existing JSON schema: id, name, description, cost (number or null), store, url, image, category, availability, delivery, promoCodes, notes, alternatives, addedAt, lastChecked. Use empty strings or explicit unverified notes as appropriate. Validate JSON and unique IDs.
5. Commit the full updated `data/gifts.json` to `master` using the current blob SHA. On conflict reread and merge; never overwrite concurrent submissions. Do not change site layout or unrelated files. A ChatGPT page edit alone is NOT completion.
6. Reread the committed catalog and verify every submitted ID/URL. Check the GitHub Pages live data endpoint `https://dev-graves.github.io/myxmaslist/data/gifts.json` for the entries. If deployment is not yet observable, distinguish committed from live-verified; report failures or pending publication, never false success.
7. Return item name, price estimate, commit link and verification status. If commit fails, retain the pending submission where possible and explicitly report the failure. Reconcile unresolved submissions on subsequent intake; never mark a pending entry as a confirmed product without evidence.

Stop automatically treating links as gifts after December 25, 2026. The website is read-only for Mom; no purchase, order or payment is authorized.
