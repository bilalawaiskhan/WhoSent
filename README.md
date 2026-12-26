# WhoSent

See email addresses beside names in Gmail on desktop Chrome. When two companies both appear as **Support**, you can tell them apart before opening either message.

[Download ZIP](https://github.com/bilalawaiskhan/WhoSent/archive/refs/heads/main.zip) · [Install in Chrome](#install-in-chrome) · [Privacy](#privacy-and-permissions)

### Before

![Two different companies both appear as Support](docs/before.png)

### With WhoSent

![Support rows now show different email addresses with bold domains and copy buttons](docs/after.png)

These screenshots show the extension running on [sample message rows](docs/demo.html) with fictional addresses. Gmail's spacing varies with your layout.

## Install in Chrome

Installation is free. You only need desktop Chrome and the extracted source files.

1. [Download the project ZIP](https://github.com/bilalawaiskhan/WhoSent/archive/refs/heads/main.zip) and extract it somewhere you can keep it.
2. Type `chrome://extensions/` in Chrome's address bar and press Enter.
3. Turn on **Developer mode** in the upper right and click **Load unpacked**.
4. Open the extracted **WhoSent-main** directory and select the **WhoSent** folder inside it. This is the folder containing [manifest.json](WhoSent/manifest.json).
5. Open [Gmail](https://mail.google.com/mail/) or refresh any existing Gmail tabs. Look for a green domain label before the subject of a message.
6. Open Chrome's **Extensions** menu (the puzzle piece) and pin **WhoSent** for quick access.

Keep that folder in place. Chrome loads the unpacked extension directly from it. See [Chrome's guide to loading an unpacked extension](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-unpacked) for more detail.

## Choose what you see

Click the toolbar icon to preview changes. Settings apply immediately across Gmail tabs in this Chrome profile.

![WhoSent settings with Victor Von Doom and the bold domain option selected](WhoSent-preview.png)

| Display option | Example beside the name Victor Von Doom |
| --- | --- |
| Name + domain (default) | @example.com |
| Name + full email | victor@example.com |
| Name + full email (bold domain) | victor**@example.com** |

- **Copy** uses the small overlapping squares beside a label. It copies the entire address even in domain mode. A check mark confirms success.
- **Inbox and other lists** controls the inbox, labels and search results. **Sent folder** independently controls Gmail's dedicated Sent view. A search for sent mail still counts as a search.
- **Highlight addresses** switches the green background on or off. **Show copy button** controls the copy icon.
- The top switch hides all WhoSent labels without losing your preferences. The popup preview follows the inbox setting.

## How WhoSent differs

| Tool | Main workflow |
| --- | --- |
| [Gmail Sender Icons](https://chromewebstore.google.com/detail/gmail-sender-icons/jniljaamodclkmphgkgkooplflhkadpg) | Recognize an organization by its domain and logo. |
| [Email Revealer](https://chromewebstore.google.com/detail/email-revealer/ihphinkdcfanbhpigbijnpfhhplggepc) | Replace display names with addresses. |
| **WhoSent** | Keep the original name visible, choose a domain or full address, and copy the address directly from the row. Configure Sent separately. |

The comparison summarizes the linked store descriptions. WhoSent uses text labels, so it can distinguish two people at the same domain in full email mode without fetching logos.

## How it works

[The content script](WhoSent/gmail.js) looks for address attributes Gmail has already placed in message rows. It adds a label near the subject, skips repeated addresses in a row and watches for changes as Gmail loads more messages. In Sent it uses the addresses available in the recipient row. It cannot recover hidden recipients or addresses missing from the page.

**An address label is not proof of identity.** WhoSent displays what Gmail provides. It does not authenticate senders, check links or classify phishing. Green is a styling choice.

## Privacy and permissions

- The [manifest](WhoSent/manifest.json) limits automatic injection to `https://mail.google.com/mail/*`. Chrome can show a site access warning because the extension reads and changes the Gmail page.
- Only display preferences are saved in `chrome.storage.local`. WhoSent has no backend, analytics, remote logo requests or Gmail API login.
- Clicking Copy writes the selected address to your system clipboard. WhoSent never reads the clipboard during normal use.
- Gmail's mobile apps and other mail providers are outside the scope of this version.

## Updates and troubleshooting

**Chrome says the manifest is missing.** Extract the ZIP first and select the inner `WhoSent` folder, one level below the README.

**No labels appear.** Confirm WhoSent is enabled, has access to Gmail and has the relevant list switch on. Refresh Gmail and try the inbox list. Open messages and some layouts may lack the expected row attributes. Gmail interface changes can also affect detection.

**An address is cut off.** Hover over the label for its full text or use Copy. Switch to domain mode to leave more room for subjects.

**Update manually.** Replace the contents of the installed folder with the latest inner `WhoSent` files. Open `chrome://extensions/`, click WhoSent's reload icon, then refresh Gmail. To uninstall, choose **Remove** on the extension card and refresh Gmail.

[Report a problem](https://github.com/bilalawaiskhan/WhoSent/issues) with your Chrome version, Gmail view and reproduction steps. Please hide names, email addresses and message contents in screenshots.

## Development

The extension runs directly from [WhoSent/](WhoSent/) without a build step. Node.js 20+ and desktop Chrome are needed only for browser tests.

```sh
npm ci
npm test
```

The Playwright test uses a temporary Chrome profile and intercepts the Gmail URL with local HTML. It checks all display modes, copying a fictional address, new rows, Sent preferences, persistence and disabling. It does not sign in to Gmail. The copy test exercises the browser clipboard.

Run `npm run screenshots` to regenerate the three screenshots alongside the tests. To regenerate the bundled icons, install Python and Pillow and run `python icons.py` from the repository root.
