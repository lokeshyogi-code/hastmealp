# Favicon assets (for clarity and correct scaling)

To get a **crisp favicon** on all browsers and devices and **proper transparency**, add these files to this folder (`public/`). The app will use them when `NEXT_PUBLIC_FAVICON_USE_LOCAL=1` is set at build time.

## Required files

| File                  | Size    | Use |
|-----------------------|---------|-----|
| `favicon-16x16.png`   | 16×16   | Browser tabs (standard) |
| `favicon-32x32.png`   | 32×32   | Browser tabs (Retina), bookmarks |
| `apple-touch-icon.png`| 180×180 | iOS home screen, PWA (must be this size for crisp display) |

- **Format:** PNG with **transparency** (no opaque background) so the icon looks correct on light and dark themes.
- **Content:** Same logo/icon; only dimensions differ. Use a single high‑resolution source (e.g. 512×512) and export 16×16, 32×32, and 180×180.

## Enabling local favicons

1. Add the three PNG files above to `public/`.
2. Build with:
   - `NEXT_PUBLIC_FAVICON_USE_LOCAL=1` (or `true`)
   - Optionally `NEXT_PUBLIC_FAVICON_VERSION=4` (or any new value) when you change the icon so returning users see the update (avoids cache).

Example:

```bash
NEXT_PUBLIC_FAVICON_USE_LOCAL=1 NEXT_PUBLIC_FAVICON_VERSION=4 npm run build
```

## Cache busting

When you change the favicon, bump the version so browsers don’t keep the old one:

- Set `NEXT_PUBLIC_FAVICON_VERSION` to a new number (or use a build date) at build time, or
- Update the `FAVICON_VERSION` constant in `app/layout.tsx` and redeploy.

Users may need a hard refresh (Ctrl+Shift+R / Cmd+Shift+R) or a new visit after the new version is deployed.
