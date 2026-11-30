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

## Mandatory product image persistence
- An image displayed in ChatGPT is not a saved website image. Capture the actual direct HTTPS image URL from the retailer's product metadata or image-search result, not the product page URL, chat reference, or search thumbnail proxy. Match model, color and variant; disclose any representative image.
- Populate the `image` field before committing whenever a suitable source exists. Prefer stable manufacturer or retailer CDN URLs; where authorized and supported, store a repository-hosted image asset and use a relative URL only after confirming the website supports it. Do not invent URLs or substitute a different model. Preserve existing valid images on updates.
- Verify the committed JSON contains the image reference, and where possible test HTTP image retrieval and the live site's actual rendering. A populated URL is not proof of rendering. If an image cannot be identified or retrieved, commit the gift anyway, mark the image pending in notes, and report the limitation. Recheck missing images during future intake without deleting other entries.
- For each intake report separately: gift committed, image saved, and live image rendering verified or pending. Never claim image completion solely from a chat preview.
