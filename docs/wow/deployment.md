# Production: VPS and custom domain

The current website is served at **https://wowshippings.com/** from the authorized VPS at `200.97.176.249`. Hostinger manages DNS through `ns1.dns-parking.com` and `ns2.dns-parking.com`; the root A record points to the VPS and `www` is a CNAME to `wowshippings.com`. Wix is no longer required for website hosting or DNS. Email services are separate from this website deployment.

The public build origin defaults to `https://wowshippings.com`. Set `WOW_SITE_URL` explicitly for other deployment destinations; `URL` is also supported for platform builds. The animation hostname allowlist and canonical/social metadata are generated from this public origin. Never put credentials in these variables or in the browser bundle.

Nginx serves the five built entries: Home, About, Tracking, Contact, and the retained privacy policy. Services links to the homepage section; the existing booking addresses redirect to Contact. Unknown routes return HTTP 404. HTTP and the HTTPS `www` hostname redirect to the HTTPS apex domain.

The shared tracking handler runs in a native Node 24 service bound to `127.0.0.1:3100`, behind Nginx request-size and rate limits. `server/production.mjs` adapts incoming requests without adding runtime dependencies. The systemd unit runs as the unprivileged `wowshipping` user and restarts after failures and server restarts. Nginx serves static assets directly.

**Tracking provider connection remains pending.** Valid tracking requests return an explicit `503 NOT_CONFIGURED` and offer support, rather than inventing shipment events. Contact prepares a WhatsApp draft for the visitor to send. This deployment does not add email delivery or courier credentials.

## Updating the VPS

Build with Node 24 and package only the release inputs:

```powershell
$env:WOW_SITE_URL = 'https://wowshippings.com'
npm ci
npm run test:unit
npm run build
tar -czf .codex-tools/wow-vps-release.tgz dist server deploy package.json src/features/tracking/types.ts
scp .codex-tools/wow-vps-release.tgz root@200.97.176.249:/opt/wow-runtime/wow-vps-release.tgz
```

The target server requires Nginx, Certbot with its Nginx plugin, and an official Node 24 installation available as `/usr/local/bin/node`. The `wowshipping` system account and `/var/www/wowshippings/releases` must exist. The initial production server has these prerequisites installed.

Inside an authenticated SSH session, activate the uploaded release:

```sh
tar -xOf /opt/wow-runtime/wow-vps-release.tgz deploy/activate.sh | bash -s -- /opt/wow-runtime/wow-vps-release.tgz
```

Releases live under `/var/www/wowshippings/releases/<UTC timestamp>`, with an atomic `current` symlink. The activation script backs up existing configuration under `/var/backups/wowshippings`, validates Nginx, restarts the API, and checks its loopback health endpoint. Existing Nginx virtual-host configuration is retained on later deployments, preserving Certbot's TLS configuration. Inspect a failed activation before proceeding; restore the prior `current` symlink and configuration backup if necessary, validate Nginx, then restart the API and reload Nginx. Keep prior releases until the new one passes verification.

The public certificate covers both domain names and renews through `certbot.timer`. Private keys stay on the VPS under `/etc/letsencrypt` and must never be copied into this repository. Check renewal with `certbot renew --dry-run` after DNS or Nginx changes.

## Favicon and search discovery

The supplied four-colour emblem is the source at `public/assets/wow/brand/favicon.png`. Site preparation publishes the same square 64px image at `/favicon.png`, wraps it in `/favicon.ico`, and updates the legacy SVG path. All page headers reference the root favicon. The public `robots.txt` and five-page `sitemap.xml` are generated for the selected build origin. Search engines control their cached result icons; after a domain migration the owner can request a homepage recrawl using Google Search Console's URL Inspection tool. An immediate Google result update is not guaranteed.

During nameserver propagation, compare public resolver answers with the VPS address before treating an old Wix response as an application failure. Some networks can retain the previous Wix delegation while Google and Cloudflare already return Hostinger's records. Direct VPS checks must retain hostname and certificate validation, and their evidence must explicitly identify any DNS override. Do not add permanent hosts-file overrides or disable TLS validation to hide propagation issues.

Verify each deployed release:

```powershell
node tools/wow/verify_deploy.mjs https://wowshippings.com
$env:TEST_ORIGIN = 'https://wowshippings.com'
node tests/browser/wow.mjs 1440 390 reduced
```

Browser checks prepare enquiry drafts with `window.open` intercepted; they send no messages. Evidence is written beneath ignored `reference/wow/`. VPS credentials, certificate keys, local tooling, screenshots, and source archives are excluded from public release inputs. GitHub pushes retain the source; they do not automatically deploy to this VPS. Use the release process above for subsequent VPS updates.

# Previous Netlify deployment

The following records describe the earlier Netlify setup, which is separate from the current VPS production site.

`netlify.toml` publishes `dist`, uses the existing build command and bundles `netlify/functions/tracking.ts`. That wrapper exposes the shared validated request handler at `/api/tracking` with platform rate limiting. The Services alias redirects to the Home section; other missing pages retain HTTP 404.

For an intentional Netlify deployment, set `WOW_SITE_URL` to that site's URL before a local production build. On a Netlify-hosted build, `URL` supplies the origin automatically. No credentials belong in that variable or the public build.

The deployment CLI is isolated under `.codex-tools/netlify-cli`. Netlify's authenticated configuration and workspace `.netlify` state must remain local and ignored. Publish only `dist` and the bundled tracking function; source archives, attachments, browser captures and local tooling are not public deployment inputs.

After deployment, run `node tools/wow/verify_deploy.mjs <site-origin>`, then run the browser matrix with `TEST_ORIGIN` set to that same origin. The handler remains explicitly `NOT_CONFIGURED` until a live courier provider and credentials are selected; the support fallback stays available. Contact creates a WhatsApp draft for the visitor to send.

Published production URL: https://wow-shipping.netlify.app/.

Netlify project: `wow-shipping`, ID `5e6d5b48-0a27-49fa-9bb1-1de904523c03`. Production deploy: `6af0b68942192b734df173b7`. Dashboard: https://app.netlify.com/projects/wow-shipping. The site belongs to the existing `mitalilily` team and was deployed with its authorized account; it is not an anonymous or expiring preview. No custom-domain DNS or unrelated projects were changed.

The build and nine unit tests pass. The function was bundled and included in the production upload. Public endpoint checks pass for all four pages, canonical/social metadata, original cloud media, animation modules, Services redirect, removed-page 404s, tracking support response and input validation. Live Chrome verification passes eight route/viewport cases (four pages at 1440px and 390px) plus two reduced-motion cases. Full forward/reverse Home scrolling, mobile menus, FAQ, tracking UI states and prepared WhatsApp drafts pass without page errors or failed assets. Evidence: `reference/wow/deployment/http.json` and `browser.json`. No messages were sent by these checks.

## Git-based continuous deployment

The existing `wow-shipping` project is connected to `mitalilily/wow-shipping` on GitHub. Pushes to `main` trigger Netlify through an active repository webhook. Netlify checks out the repository with a read-only deploy key, runs `npm run build` at the repository root, publishes `dist`, and bundles `netlify/functions`.

Builds are enabled. Configuration remains in `netlify.toml` with Node 24. No Netlify credentials or deploy-key private material are stored in this repository. The integration state and account credentials remain outside tracked source.

For future updates, commit and push changes to `main`; manual CLI uploads are unnecessary. Check the [Netlify deploy history](https://app.netlify.com/projects/wow-shipping/deploys) for each build result. Failed builds do not replace the last successfully published site.
