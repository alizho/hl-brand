# Hard Launch brand guidelines

The Hard Launch brand deck (Figma: Hard Launch Brand → deck v1) as a website,
built from the same components that run hardlaunch.company.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static site in dist/
```

Each tab is its own URL (`/logo`, `/color`, …), so the host needs to serve
`index.html` for unknown paths (Vercel/Netlify SPA fallback).

## Where things live

| Path | What |
| --- | --- |
| `src/pages/` | One file per sidebar tab |
| `src/components/kit/` | The site's components, each a `.tsx` + `.css`: Pill, Plate (and Deboss), NavMenu, Button, IconButton, MediaFrame (video, site, zine, polaroid, merch, cover), Zine, TeamFolder, HalftonePhoto, Directory, DotOutline, SkyShader, ColorWaves, HalftoneLoader, ShineLogo, KeywordPreview. The Components tab shows their real source via `?raw` imports. |
| `src/lib/` | `riso.ts` (risograph settings + grain tiles), `shine.ts`, `reveal.ts`, a tiny router |
| `src/data/tokens.ts` | Every color and font stack; also generates the CSS/JSON token downloads |
| `src/data/companies.ts`, `src/data/team.ts` | Directory and team data, copied from hardlaunch.company’s Sanity dataset in Dec 2026. Not live: update by hand. |
| `public/brand/` | Logos, icons, shapes, stickers, frames, cursors, photos, gradients and banners |
| `public/fonts/` | Hardlaunch, Allo (variable), Repro Mono |

## Ported from hard-launch

- `Clouds.tsx` → `kit/SkyShader.tsx` (same shader; takes `top`, `flip`, `riso` props so several can coexist)
- `MediaShowcase.tsx` and `CoverFrame.tsx` → `kit/MediaFrame.tsx`; `Zine.tsx` → `kit/Zine.tsx`
- `Launches.tsx` → `kit/Directory.tsx`; `Sidebar.tsx` → `kit/NavMenu.tsx`; `Team.tsx` → `kit/TeamFolder.tsx`; `Waves.tsx` → `kit/ColorWaves.tsx`
- `Launches.tsx` outline springs → `kit/DotOutline.tsx` (`useDotOutline` hook), used by the directory and the sidebar
- `DotWave.tsx` and `RunningUnicorn.tsx` → `kit/HalftoneLoader.tsx` (`lib/halftoneLoaders.ts` draws them all, and the SVG downloads)
- `Socials.tsx` parallax → `kit/IconButton.tsx`
- `lib/riso.ts`, `lib/shine.ts`, the cursor PNGs
