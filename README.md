# Scalpin AI website

The website's public checkout and client broker/platform choices are loaded from the `app_config` row in the Scalpin Supabase project. Configure payment methods and broker/platform options in the authenticated admin app. Payment instructions and wallet addresses are public information; never put a Supabase service-role key in the website build.

The website and the separate browser client at `bot.scalpinea.com` are installable PWAs. Android and supported desktop browsers can install from the browser prompt or menu; on iPhone/iPad, open the site in Safari and use Share → Add to Home Screen. The service worker caches only the app shell and icons for offline launch; live checkout and trading data still require a connection.

## Cloudflare deployment

The existing Cloudflare Worker serves static files from `dist/`. Keep its existing custom domains and routes attached.

In the `scalpin-site` Workers Builds settings, use:

- Production branch: `main`
- Framework preset: `None`
- Root directory: `/`
- Build command: `node .github/scripts/build-cloudflare-site.mjs`
- Deploy command: `npx wrangler deploy`

Set these as build environment variables for production (and previews if enabled):

- `SUPABASE_URL`: the HTTPS URL for the same Supabase project used by the apps
- `SUPABASE_ANON_KEY`: that project's public anon/publishable key

Do not use the service-role key. The build writes the public key into the generated static page so the browser can read the public settings row. Database RLS must continue to allow anonymous `SELECT` only for `app_config.id = 'public'`; updates remain restricted to authenticated administrators.

Before deploying, run the latest `setup.sql` from the `scalperai` repository in the Supabase SQL Editor. The build script copies `index.html`, the PWA manifest, service worker, icons, and existing APK into `dist/`, then injects and validates the Supabase public settings. The checked-in `wrangler.jsonc` points the Worker at that output directory.

After deployment, verify the website loads, the checkout displays the configured price and enabled methods, and edits made in the admin app appear after refreshing the site.
