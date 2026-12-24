---
title: Publish browser extensions from GitHub Actions
description: Four GitHub Actions that publish extension updates to the Chrome Web Store, Firefox Add-ons and Microsoft Edge Add-ons. Pick the one that fits your release.
editUrl: https://github.com/hamzahamidi/extension-publishing/edit/main/src/content/docs/index.md
---

Four GitHub Actions publish updates of an extension that is already in a store. They have no runtime dependencies, check their inputs and your package before any upload, and offer a dry run.

## Which store do you publish to?

| Store | Start here | Action |
| --- | --- | --- |
| Chrome Web Store | [Publish to Chrome](/extension-publishing/chrome/publish/) | [publish-to-chrome-web-store](https://github.com/hamzahamidi/publish-to-chrome-web-store) |
| Firefox Add-ons | [Publish to Firefox](/extension-publishing/firefox/publish/) | [publish-to-firefox-add-ons](https://github.com/hamzahamidi/publish-to-firefox-add-ons) |
| Microsoft Edge Add-ons | [Publish to Edge](/extension-publishing/edge/publish/) | [publish-to-edge-add-ons](https://github.com/hamzahamidi/publish-to-edge-add-ons) |
| All three, separate jobs (recommended) | [Three separate jobs](/extension-publishing/all-stores/three-jobs/) | The three actions above |
| All three, one step | [Publish to every store](/extension-publishing/all-stores/publish/) | [publish-to-extension-stores](https://github.com/hamzahamidi/publish-to-extension-stores) |

Separate jobs keep each store's credential away from the other stores' code. The one-step action needs one approval and a shorter workflow, and its job holds every credential.

## What each store accepts as a credential

| Store | Credential | Can it avoid a stored secret? |
| --- | --- | --- |
| Chrome | A Google access token | Yes. [GitHub OIDC gets a 30-minute token](/extension-publishing/chrome/oidc-setup/) |
| Firefox | An API key and secret | No. They never expire, so [contain them](/extension-publishing/firefox/credential/) |
| Edge | An API key and a client ID | No. The key expires after 72 days, so [plan its rotation](/extension-publishing/edge/credentials/#rotating-the-api-key) |

## Common tasks

- [Set up OIDC for Chrome](/extension-publishing/chrome/oidc-setup/)
- [Move Chrome off PlasmoHQ/bpp](/extension-publishing/chrome/migrate-from-bpp/)
- [Sign the CRX yourself](/extension-publishing/chrome/verified-crx/)
- [Roll a version out to some users first](/extension-publishing/chrome/partial-rollout/)
- [Get a signed XPI for your own distribution](/extension-publishing/firefox/unlisted/)
- [Send Mozilla your source code](/extension-publishing/firefox/source-and-notes/)
- [Understand an Edge `InProgressSubmission` failure](/extension-publishing/edge/re-running-a-release/)

These are independent open source projects, not affiliated with or endorsed by Google, Mozilla or Microsoft.
