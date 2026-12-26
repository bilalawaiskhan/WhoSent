# WhoSent privacy policy

This policy covers WhoSent version 0.1.1 for Microsoft Edge and Chrome.

## What happens in Gmail

WhoSent runs on desktop Gmail pages under `https://mail.google.com/mail/`. It reads the email addresses Gmail exposes in message list rows to display a domain or full address alongside the existing name. This can include recipient addresses in Sent. It observes page changes to update labels when the list changes. It does not parse message bodies or access your Google account through an API.

## Storage, sharing and control

- Address labels are processed inside the browser. WhoSent does not save a list of addresses or send email data to the developer or third parties. It uses no analytics, ads, tracking services or remote code.
- Your display preferences are saved in local extension storage in your browser profile. They remain until changed or until you remove the extension.
- When you click Copy, WhoSent writes the selected email address to the system clipboard. Clipboard history or syncing may retain that address according to your device settings. WhoSent does not read your clipboard.
- Turn off WhoSent in its popup to stop labeling messages. Remove it from your browser's extensions page to remove its local settings, then refresh Gmail. Clear clipboard history separately if needed.

## Questions and updates

Future changes will be posted here. For questions, use the [WhoSent issue tracker](https://github.com/bilalawaiskhan/WhoSent/issues). Issues are public. Please omit email addresses, message contents and personal information.
