# Chris' Xmas List for Mom

A small, static Christmas wish list. Add a retail product link, select **Use link** to suggest a name, store and shopping checklist, then review and fill in the remaining details before saving. Items can be edited or removed. Prices are estimates; stock, shipping and promotions are not checked automatically.

## Run and share

Serve this directory with any static web server, for example:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000`. To share with someone else, first publish these files on a static host (such as GitHub Pages), then use **Share this list** and send the generated link. A localhost or file link won't work on another person's device.

Your editable list is saved in that browser's local storage, not in an online account. Clearing browser data or switching browsers/devices will not carry it over. A share link contains a **snapshot** of the whole list; anyone with the link can read it. Don't include private information. Changes require a new share link, and long lists may exceed practical URL limits. A recipient can save a shared list as their own editable copy, replacing any list stored in their browser.

Run the focused checks with `npm test` (Node.js required; no dependencies to install).
