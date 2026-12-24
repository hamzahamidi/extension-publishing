# Extension publishing docs

The source of [hamidihamza.com/extension-publishing](https://hamidihamza.com/extension-publishing/), one documentation site for four GitHub Actions:

- [publish-to-chrome-web-store](https://github.com/hamzahamidi/publish-to-chrome-web-store)
- [publish-to-firefox-add-ons](https://github.com/hamzahamidi/publish-to-firefox-add-ons)
- [publish-to-edge-add-ons](https://github.com/hamzahamidi/publish-to-edge-add-ons)
- [publish-to-extension-stores](https://github.com/hamzahamidi/publish-to-extension-stores)

## Where the text lives

The guides are not in this repository. Edit them in the `docs/` folder of the action they describe. This repository holds the start page, the theme and the script that builds the site.

| Part of the site | Source |
| --- | --- |
| Guides | `docs/*.md` on `main` of each action repository |
| Page order | The list in each `docs/README.md` |
| Inputs and outputs | `action.yml` at the newest release tag of each action |
| Start page | [`src/content/docs/index.md`](src/content/docs/index.md) |

A page starts with a `# Title` and a one-line summary, which becomes its description. The build stops on a broken link or a page missing from `docs/README.md`.

## How the site updates

[The workflow](.github/workflows/site.yml) checks the four action repositories every three hours. It builds and publishes the site when `main` or the newest release of one of them has changed, and stops after a few seconds otherwise. The published [`sources.json`](https://hamidihamza.com/extension-publishing/sources.json) records what the site was built from, so no token or state is stored.

A push to `main` of this repository publishes at once. To publish an action's change without waiting:

```bash
gh workflow run site.yml --repo hamzahamidi/extension-publishing
```

A failed build leaves the published site as it is, and the next check tries again. GitHub turns the schedule off after 60 days without activity in this repository, and the Actions tab turns it back on.

## Development

Node.js 24 or later:

```bash
npm ci
npm test
npm run dev
```

Set `DOCS_SOURCES` to a folder that holds local clones of the four repositories to preview unpublished guides, or `DOCS_REF` to read another branch.

## License

[MIT](LICENSE)
