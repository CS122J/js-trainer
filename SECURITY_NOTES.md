# Security Notes

## Known Vulnerabilities

### Archiver Dependencies (Moderate Severity)

**Status:** ACKNOWLEDGED - Mitigated by context

The `archiver` package (used for creating ZIP downloads of exercise files) has transitive dependencies with known moderate-severity vulnerabilities:

- **minimatch** - DoS via globparts amplification (GHSA-g3hv-75wg-m249)
- **minimatch** - Escape output matching issue (GHSA-c859-jr93-m5j4)
- **glob** - Deprecated with known vulnerabilities
- **archiver-utils** - Depends on glob/minimatch
- **zip-stream** - Depends on archiver-utils

**Why we're keeping it:**

1. **Limited Attack Surface:** The app only creates ZIP files of its own exercise files, not user-supplied content. The glob patterns are hardcoded and not user-controllable.

2. **Context Mitigation:** The DoS vulnerabilities in glob/minimatch would require the application to process extremely complex, adversarially-crafted glob patterns. This app does not expose such an interface.

3. **Both Versions Affected:** Both archiver 7.0.1 and 8.0.0 have these transitive dependency issues. Downgrading doesn't eliminate the vulnerabilities.

4. **Core Functionality:** Archiver is essential for the exercise download feature and there's no alternative library without similar issues.

**Monitoring:** GitHub Dependabot will alert if new versions are available. Check periodically for updates to archiver or its dependencies.

## Recommendations

- Monitor archiver updates on [npm](https://www.npmjs.com/package/archiver)
- Watch for fixes to minimatch and glob packages
- If security becomes a concern, consider alternative approaches:
  - Serve pre-generated ZIP files instead of creating them on-demand
  - Use a different archiving library without these dependencies

## Related Issues

- [minimatch DoS - GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249)
- [minimatch Escape - GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4)
