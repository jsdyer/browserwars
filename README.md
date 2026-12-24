# Browser Wars

[Open the CSS comparison](https://coolcode.ca/browserwars/#left=firefox-3&right=ie-8&feature=border-radius&prefix=1) · [July 2013 in the time machine](https://coolcode.ca/browserwars/#left=opera-12.1&right=opera-15&feature=transform&prefix=0&month=2013-07&view=history) · [Data](./web/data/compat.json) · [Report a correction](https://coolcode.ca/report/?tool=browserwars)

<!-- coolcode:guide -->
Try Opera 12.1 beside Opera 15 with prefixes off. The tilted guestbook button straightens out in the newer release. Open the time machine at July 2013 and choose Next change to see when Opera regained support for plain CSS transform.
<!-- /coolcode:guide -->

Compare desktop browsers on a small set of CSS properties. Pick a preset or change either family and version. Switching families chooses the closest release date to the previous selection. The timeline loads a first qualifying version on the right. The checklist loads another effect. Copy a comparison link or download the full set of compared properties as CSV.

## Travel month by month

The time machine covers 377 months from August 1995 through the edition cutoff in December 2026. Drag the slider, select a month and year, or jump to a family’s first recorded release. Previous change and Next change move between months when a browser’s result for the selected effect changed. Try these examples.

- [December 2008](https://coolcode.ca/browserwars/#left=chrome-1&right=ie-7&feature=border-radius&prefix=1&month=2008-12&view=history) shows round corners in three of the five available releases. Turn prefixes off and the count falls to zero.
- [March 2011](https://coolcode.ca/browserwars/#left=firefox-4&right=ie-9&feature=border-radius&prefix=0&month=2011-03&view=history) shows all five releases accepting plain `border-radius`.
- [July 2013](https://coolcode.ca/browserwars/#left=opera-12.1&right=opera-15&feature=transform&prefix=0&month=2013-07&view=history) shows a reversal. Opera 15 needs `-webkit-transform` after Opera 12.1 accepted the plain spelling. The next change takes you to Opera 23 and Chrome 36 in July 2014. Check [the transform record](https://github.com/mdn/browser-compat-data/blob/v8.1.14/css/properties/transform.json) and [Opera’s release dates](https://github.com/mdn/browser-compat-data/blob/v8.1.14/browsers/opera.json).

Each bar counts all selected properties. The coloured badge shows just the tracked effect. Date changes keep your comparison pair in place. Use Left or Right in any row to load a release into that window, then use the comparison button below the bars. Copy month link opens the time machine with the chosen date, pair, property and prefix setting. Month CSV includes every selected property in each available family, its release date, prefix rule, result and source edition.

## Sources and meaning

The fixed edition uses [MDN Browser Compatibility Data v8.1.14](https://github.com/mdn/browser-compat-data/tree/v8.1.14), dated 17 December 2026 ([CC0](https://github.com/mdn/browser-compat-data/blob/v8.1.14/LICENSE)). We reviewed 30 CSS properties against 641 desktop releases across six browser families. The bundled JSON has the release date and index from the browsers collection, and the introduction, optional removal and prefix from each selected CSS property's support records. The site links to each corresponding MDN source file. The date on each illustrated window is the release date.

- Compare release indices within each browser, including the introduction and excluding the removal. A feature can return later. Standard spelling takes priority over vendor prefixes. Turning prefixes off treats prefix-only support as inactive.
- The timeline sorts by the first release date satisfying the current spelling setting. Its markers show the release year. A first date cannot guarantee later support.
- The time machine picks each family’s latest release date through month-end, capped at the edition date, with ties broken by higher MDN release index. A family first enters the denominator when it has a release. Its latest release remains visible even if retired. This measure describes historical compatibility and says nothing about installed versions, market share or ongoing maintenance. Each bar totals standard and enabled prefix-only results, divided by the number of selected properties.
- Changes use the final result of each month. They include shifts in spelling, even with prefixes switched off. A family’s first appearance with no support produces no change. Multiple releases within one month can hide short-lived transitions. Use individual versions above to inspect those.
- The checklist counts rows where exactly one version qualifies. CSV rows include both sides, the effect, prefix setting, status and applicable rule boundaries. For prefix-only support with prefixes disabled, the CSV keeps the prefix rule and labels it disabled.
- We use the broad support record for a property. MDN's notes may describe quirks for specific values and elements. An introduction may be the first version tracked by MDN. Unrecorded older versions cannot be inferred. Where MDN lists no standard implementation, older proprietary workarounds are outside scope. The importer stops for flagged, partial, renamed or ambiguous records that need review.
- The sample homepage and artwork are original illustrations. The visitor's browser draws an analogous effect with its modern CSS engine. Fonts, precise pixels and all surrounding decoration differ from historical browsers.

## Privacy

No external data calls run during the comparison. Selected IDs and options go into the URL fragment for sharing. The page does not save them to storage. CoolCode's common navigation and first-party visit counter are present. Opening a cited source or report link visits that destination.

## Expand or customize

1. Edit [config/selection.json](./config/selection.json). Choose desktop family keys from MDN's browsers collection. Add a property by its exact key under CSS properties, a short label, a demonstrative CSS value for the button and a plain explanation. Only reviewed, static, self-contained CSS values belong here. Add or change a preset using its label, left and right family-version IDs, property key and whether to allow prefixes. Keep the first example as the default. The time machine derives its date range and first-release shortcuts from the extract. The Opera lesson appears when the matching preset is present. Update examples, guide and tests when changing coverage.
2. To change editions, review the MDN publisher release and update the package version and matching published tarball integrity string in the configuration. Run `python3 scripts/import_compat.py` or provide the same pinned tarball with `--archive /path/to/package.tgz`. The command verifies the archive before reading its JSON and replaces the local data only after validation. Historical releases remain in the extract. Earlier editions remain available through Git history. Check any changes to coverage, source links, status windows and the figures here before committing.
3. Run `node --test tests/*.test.mjs`, `python3 -m unittest discover -s tests -v` and `python3 scripts/build.py`. The default build reads checked-in files offline. To run the browser checks, install the test-only packages from `tests/browser-requirements.txt` and Chromium with `python3 -m playwright install chromium`, then run `python3 tests/browser_smoke.py`. Preview locally with `python3 -m http.server 8000 -d dist`. The shared navigation and counter come from CoolCode at deployment.
4. Review the mobile and desktop examples. Commit the updated source, records and notes together. Push to main, verify the Pages deployment and update the catalogue, dataset and guide records in [the hub lifecycle](https://github.com/jsdyer/jsdyer.github.io/blob/main/docs/tool-lifecycle.md). This is a reviewed historical edition with no scheduled collection.
