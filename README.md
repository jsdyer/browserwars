# Browser Wars

[Open the CSS comparison](https://coolcode.ca/browserwars/#left=firefox-3&right=ie-8&feature=border-radius&prefix=1) · [Data](./web/data/compat.json) · [Report a correction](https://coolcode.ca/report/?tool=browserwars)

<!-- coolcode:guide -->
Try Firefox 3 beside Internet Explorer 8. Firefox rounds the guestbook button only when vendor prefixes are allowed. Turn them off, then change Firefox to version 4 to see when the plain CSS property took over.
<!-- /coolcode:guide -->

Compare desktop browsers on a small set of CSS properties. Pick a preset or change either family and version. Switching families chooses the closest release date to the previous selection. The timeline loads a first qualifying version on the right. The checklist loads another effect. Copy a comparison link or download the full set of compared properties as CSV.

## Sources and meaning

The fixed edition uses [MDN Browser Compatibility Data v8.1.14](https://github.com/mdn/browser-compat-data/tree/v8.1.14), dated 17 December 2026 ([CC0](https://github.com/mdn/browser-compat-data/blob/v8.1.14/LICENSE)). We reviewed 15 CSS properties against 641 desktop releases across six browser families. The bundled JSON has the release date and index from the browsers collection, and the introduction, optional removal and prefix from each selected CSS property's support records. The site links to each corresponding MDN source file. The date on each illustrated window is the release date.

- Compare release indices within each browser, including the introduction and excluding the removal. A feature can return later. Standard spelling takes priority over vendor prefixes. Turning prefixes off treats prefix-only support as inactive.
- The timeline sorts by the first release date satisfying the current spelling setting. Its markers show the release year. A first date cannot guarantee later support.
- The checklist counts rows where exactly one version qualifies. CSV rows include both sides, the effect, prefix setting, status and applicable rule boundaries. For prefix-only support with prefixes disabled, the CSV keeps the prefix rule and labels it disabled.
- We use the broad support record for a property. MDN's notes may describe quirks for specific values and elements. An introduction may be the first version tracked by MDN. Unrecorded older versions cannot be inferred. Where MDN lists no standard implementation, older proprietary workarounds are outside scope. The importer stops for flagged, partial, renamed or ambiguous records that need review.
- The sample homepage and artwork are original illustrations. The visitor's browser draws an analogous effect with its modern CSS engine. Fonts, precise pixels and all surrounding decoration differ from historical browsers.

## Privacy

No external data calls run during the comparison. Selected IDs and options go into the URL fragment for sharing. The page does not save them to storage. CoolCode's common navigation and first-party visit counter are present. Opening a cited source or report link visits that destination.

## Expand or customize

1. Edit [config/selection.json](./config/selection.json). Choose desktop family keys from MDN's browsers collection. Add a property by its exact key under CSS properties, a short label, a demonstrative CSS value for the button and a plain explanation. Only reviewed, static, self-contained CSS values belong here. Add or change a preset using its label, left and right family-version IDs, property key and whether to allow prefixes. Keep the first example as the default and update its guide and tests if changed.
2. To change editions, review the MDN publisher release and update the package version and matching published tarball integrity string in the configuration. Run `python3 scripts/import_compat.py` or provide the same pinned tarball with `--archive /path/to/package.tgz`. The command verifies the archive before reading its JSON and replaces the local data only after validation. Historical releases remain in the extract. Earlier editions remain available through Git history. Check any changes to coverage, source links, status windows and the figures here before committing.
3. Run `node --test tests/*.test.mjs`, `python3 -m unittest discover -s tests -v` and `python3 scripts/build.py`. The default build reads checked-in files offline. To run the browser checks, install the test-only packages from `tests/browser-requirements.txt` and Chromium with `python3 -m playwright install chromium`, then run `python3 tests/browser_smoke.py`. Preview locally with `python3 -m http.server 8000 -d dist`. The shared navigation and counter come from CoolCode at deployment.
4. Review the mobile and desktop examples. Commit the updated source, records and notes together. Push to main, verify the Pages deployment and update the catalogue, dataset and guide records in [the hub lifecycle](https://github.com/jsdyer/jsdyer.github.io/blob/main/docs/tool-lifecycle.md). This is a reviewed historical edition with no scheduled collection.
