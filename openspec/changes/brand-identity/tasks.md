# Tasks

## 1. Mark

- [ ] 1.1 Add `logo-paths.ts`, `Logo` and `Wordmark` per design decision 1; verify on a scratch page at 16, 24 and 64 px, in light and with `class="dark"`, that the tile, the door and the pole tips are crisp, and that a screen reader reads "Project Camp" once

## 2. Icons

- [ ] 2.1 Add `icon.tsx` and `apple-icon.tsx` per decision 2 and delete `src/app/favicon.ico`; verify that the browser tab shows the mark and that `pnpm build` lists both routes as static

## 3. Link preview and metadata

- [ ] 3.1 Commit IBM Plex Sans Regular and SemiBold TTF files and `OFL.txt` under `assets/fonts/`; verify that a build reads them with `readFile`
- [ ] 3.2 Build `opengraph-image.tsx` and `opengraph-image.alt.txt` per decision 3; verify by opening `/opengraph-image` in the browser and comparing it with design system section 3.4
- [ ] 3.3 Add the root `metadata` and `viewport` exports per decisions 4 and 5; verify that the rendered `<head>` has `og:image`, `og:title`, `og:description`, `twitter:card` and two `theme-color` metas, and that the `/login` title is still "Log in · Project Camp" once that page exists

## 4. Verification

- [ ] 4.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass
- [ ] 4.2 After the first production deploy, paste the production URL into an app that shows link previews (for example a chat message to yourself) and check the image, title and description; add the site to an iPhone home screen and check the icon
