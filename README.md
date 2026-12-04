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
| `src/components/kit/` | The site's components, each a `.tsx` + `.css`: SkyShader, DotOutline, Directory, Pill, Button, IconButton, ShineLogo, KeywordPreview, SoundToggle. The Components tab shows their real source via `?raw` imports. |
| `src/lib/` | `riso.ts` (risograph settings + grain tiles), `shine.ts`, `sfx.ts`, `reveal.ts`, a tiny router |
| `src/data/tokens.ts` | Every color, font stack and easing; also generates the CSS/JSON token downloads |
| `src/data/companies.ts` | Directory data, mirrored from `hard-launch/src/data/content.ts` |
| `public/brand/` | Logos, icons, gradients and application images exported from the deck |
| `public/fonts/` | Hardlaunch, Allo (variable), Repro Mono |

## Ported from hard-launch

- `Clouds.tsx` → `kit/SkyShader.tsx` (same shader; takes `top`, `flip`, `riso` props so several can coexist)
- `Launches.tsx` outline springs → `kit/DotOutline.tsx` (`useDotOutline` hook), used by the directory and the sidebar
- `Socials.tsx` parallax → `kit/IconButton.tsx`
- `lib/riso.ts`, `lib/shine.ts`, `lib/sfx.ts` (sound starts off here), the cursor PNGs
