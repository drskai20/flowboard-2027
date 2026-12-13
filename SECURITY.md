# Security policy

## Supported versions

| Version | Supported |
| --- | --- |
| 1.x | Yes |
| < 1.0 | No |

## Reporting a vulnerability

Please report security issues privately through GitHub's private vulnerability reporting:

**https://github.com/drskai20/flowboard-2027/security/advisories/new**

Do not open a public issue for a suspected vulnerability. Include:

- A description of the issue and its potential impact.
- Steps to reproduce, including the browser and version.
- Any proof-of-concept code, screenshots, or recordings.
- Whether the issue affects the live app, a local build, or both.

You can expect an initial response within a few days. Please allow time for a fix and coordinated disclosure before publishing details.

## Scope

FlowBoard is a static, frontend-only application. It has:

- No backend, database, user accounts, or authentication.
- No analytics, tracking cookies, or third-party data services.
- No server calls for workspace data; state is stored in `localStorage`.

Relevant reports include cross-site scripting through task or project content, unsafe rendering, dependency vulnerabilities that affect the built app, and issues that could leak locally stored workspace data to another origin.

Out of scope:

- Data loss caused by clearing browser storage, private browsing, or browser quotas.
- Issues that require access to the user's device or an already-compromised browser.
- Missing security headers that are controlled by GitHub Pages rather than this repository.

## Safe harbor

Good-faith security research that follows this policy will not be pursued or reported. Please avoid privacy violations, destructive testing, and accessing data that does not belong to you.
