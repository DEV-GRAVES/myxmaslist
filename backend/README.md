# Mom's private shopping checklist

The public GitHub Pages site remains read-only with respect to the gift catalog. The shopping checklist uses a separate, private Google spreadsheet and an Apps Script web app. No account is needed for Mom; her unguessable private link grants checklist access. Anyone who obtains that link can read and modify checklist statuses, so do not publish or commit it. The normal GitHub Pages link does not reveal private statuses.

## One-time deployment (owner)
1. Sign in to your G-Site Google account and open https://script.google.com/home/projects/create.
2. Name the project **Xmas Shopping Checklist**. Replace Code.gs with the contents of [Code.gs](Code.gs) in this folder.
3. Run **setup** from the function selector and authorize Sheets and email. It creates a new private spreadsheet, and logs its link. The signed-in account receives alternative-suggestion emails; to choose a different address, set the OWNER_EMAIL script property in Project Settings before running setup.
4. Select Deploy > New deployment > Web app. Execute as **Me**; Who has access: **Anyone** (not Anyone with Google account). Deploy and authorize if prompted. If your account's administrator does not allow anonymous web apps, use a personal account that permits them.
5. Run **printMomLink** in the editor. Copy the private URL from the execution log. Send only this URL to Mom, not the plain public URL. The token appears in the fragment, not GitHub data or normal page requests.
6. Test in an incognito window: open her private link, check that the banner says connected, check Ordered on a gift and refresh, then send a test alternative and verify the private spreadsheet and email. If the web app is updated, edit its deployment and select a new version; the private link can remain the same.

## Confirmation workflow
The spreadsheet contains the current Ordered and Delivered flags and each proposed alternative's URL and note. Review status starts as Pending confirmation. To approve or decline, set Review status to **Confirmed** or **Declined**, and optionally add a Chris reply. Mom sees these values when she reloads the private site. Confirmation alone does not replace the original gift: after approval, ask ChatGPT to update data/gifts.json if you want the suggested product substituted.
If notification email fails, the suggestion remains saved and the site indicates that the notification was not sent. Resubmitting the same suggestion retries an unsent notification.
If the private link leaks, run rotateMomLink and send the replacement. Keep the response spreadsheet private. Do not store payment details, shipping addresses, or order numbers.
Before deployment, the regular site offers a device-only preview and manual sharing via the operating system share sheet or clipboard; it does not claim to sync or send messages automatically.
