# CAD Viewer Example

A Vue 3 demo that embeds [`@mlightcad/cad-editor`](https://github.com/mlightcad/mlightcad/tree/main/packages/cad-editor): a file-upload landing screen, then the full CAD UI (menus, ribbons, dialogs, command line, status bar) for viewing and editing local DXF/DWG files.

## Features

- **Full CAD UI** — `MlCadViewer` with toolbars, layer manager, command line, dialogs, and status bar
- **Local files** — Drag-and-drop or file picker for `.dxf` / `.dwg` before entering the viewer
- **OneDrive** — Optional `@mlightcad/cad-onedrive-plugin` when `VITE_MSAL_CLIENT_ID` is set (landing **Sign in to OneDrive**, then File → Open → **Open from OneDrive**)
- **Google Drive** — Optional `@mlightcad/cad-google-drive-plugin` when `VITE_GOOGLE_*` env vars are set
- **Open modes** — Read, Review, or Write access when opening a drawing
- **Internationalization** — Built-in English/Chinese UI via `vue-i18n`; host app can merge custom messages
- **Custom commands** — Example `quit` / `exit` commands return to the upload screen
- **CDN assets** — Fonts and templates loaded from [cad-data](https://github.com/mlightcad/cad-data)
- **Export plugins** — HTML (`chtml` dialog, `-chtml` command-line) and PDF (`cpdf`) via lazy-loaded workspace plugins
- **E2E tests** — Playwright smoke and rendering checks against local fixtures

## Prerequisites

- Node.js **≥ 24** and pnpm **≥ 10** (monorepo workspace)
- Built dependencies before **dev** or **build**:
  - `@mlightcad/cad-html-plugin` (produces `viewer-runtime.iife.js`, copied into the example dist)
  - `@mlightcad/cad-simple-viewer` and `@mlightcad/cad-editor` (workers and bundles)

From the repo root, a full workspace build satisfies this:

```bash
pnpm install
pnpm build
```

Or build only what this example needs:

```bash
pnpm --filter @mlightcad/cad-html-plugin build
pnpm --filter @mlightcad/cad-simple-viewer build
pnpm --filter @mlightcad/cad-editor build
```

## Getting Started

### Development

From the monorepo root:

```bash
pnpm dev
```

Or from this package:

```bash
cd packages/cad-editor-demo
pnpm dev
```

Vite prints the local URL (default `http://localhost:5173`). In dev mode, Vite aliases `@mlightcad/cad-editor`, `@mlightcad/cad-simple-viewer`, and renderer packages to their **source** for faster iteration.

### OneDrive (optional)

1. Copy [`.env.example`](./.env.example) to `.env.local` (a workspace `.env.local` may already be present).
2. Set `VITE_MSAL_CLIENT_ID` to your Azure SPA application id.
3. In Azure Entra ID, add an SPA redirect URI matching `VITE_MSAL_REDIRECT_URI` (local default `http://localhost:5173/`). If that env var is omitted, the plugin uses the current page URL, so GitHub Pages must register `https://mlightcad.com/mlightcad/cad-viewer/`.
4. Restart the Vite dev server so env vars reload.

On the upload screen, choose **Sign in to OneDrive**. After the viewer opens, use **File → Open → Open from OneDrive** (a second click is required so the File Picker popup is not blocked).

### Google Drive (optional)

1. Copy [`.env.example`](./.env.example) to `.env.local`.
2. Set `VITE_GOOGLE_CLIENT_ID`, `VITE_GOOGLE_API_KEY`, and `VITE_GOOGLE_APP_ID` (numeric Cloud project number).
3. Enable Drive API + Picker API; add Authorized JavaScript origins for this app (e.g. `http://localhost:5173`).
4. Restart the Vite dev server so env vars reload.

On the upload screen, choose **Sign in to Google Drive**, then **Open from Google Drive** (two separate clicks).

### Initial view

With **Auto** in Write mode, the saved model view is restored unless it lies
entirely outside the drawing extents, in which case the drawing is fitted.
Choose **Saved** to keep an off-screen saved view, or **Extents** to fit the
drawing.

### Navigation defaults

The opening screen's **Open options** includes a **Pan and orbit** quality
setting. **Performance** temporarily hides objects under 6 pixels during
navigation, **Balanced** hides objects under 3 pixels, and **Quality** keeps
all details. Right-click the status-bar **Orbit** button or use its adjacent
arrow to change the same saved preference.

Set the navigation default in `.env.local` or the build environment:

```dotenv
VITE_NAVIGATION_QUALITY=balanced
```

Navigation quality accepts `performance`, `balanced`, or `quality`. Invalid
nonempty values prevent the demo from starting. Restart Vite after changing
environment variables, and rebuild for production. These values are defaults,
so saved user preferences take precedence.

The UCS icon is visible by default and pinned to the corner. Use
**View → Coordinates → UCS Icon** in the ribbon to toggle it. The UCS manager
and `UCSICON` command share the viewport settings for visibility, placement,
and selectability; `UCSICON` → **Properties** controls its appearance.

### Mouse bindings

Open the **Options** dialog from the main menu and switch to the
**Mouse bindings** tab to customize selection, pan, orbit, and command
confirmation buttons separately for 2D and 3D. Existing keyboard shortcuts are
unchanged, and the wheel always zooms. Preferences are saved locally; the
reset button restores built-in defaults.

Both demos can set initial defaults in `.env.local` or the build environment:

```dotenv
VITE_MOUSE_BINDINGS='{"2d":{"select":"right","pan":"left","confirm":"middle"}}'
```

Omitted bindings use built-in defaults. Conflicting or invalid bindings cause
an error. Restart Vite after changing the value and rebuild for production.
Saved preferences override these defaults.

For an embedded host, validate partial defaults before the first settings read:

```ts
import {
  acapResolveMouseBindings,
  AcApSettingManager
} from '@mlightcad/cad-simple-viewer'

AcApSettingManager.configure({
  defaults: {
    mouseBindings: acapResolveMouseBindings({
      '2d': { select: 'right', pan: 'left', confirm: 'middle' }
    })
  }
})
```

### Production

```bash
pnpm build
pnpm preview
```

The build runs `vue-tsc`, then copies parser workers and `viewer-runtime.iife.js` into `dist/` (see `vite.config.ts`).

## Usage

1. Start the dev server and open the URL shown in the terminal.
2. On the upload screen, choose **Read**, **Review**, or **Write**, then drop or select a `.dxf` or `.dwg` file — or OneDrive / Google Drive / **From URL** when configured.
3. The full `MlCadViewer` UI loads with your file. Use menus, ribbons, and the command line as in a desktop CAD host.
4. Run `quit` or `exit` in the command line to close the drawing and return to the upload screen.

## Supported formats

| Format | Notes |
|--------|--------|
| **DXF** | Built-in parser in `@mlightcad/data-model` |
| **DWG** | Optional `@mlightcad/libredwg-converter` (GPL) — registered by this example |

## What this example demonstrates

Integration patterns useful when embedding `@mlightcad/cad-editor` in your own Vue app:

| Topic | Implementation |
|-------|----------------|
| Viewer component | `<MlCadViewer :local-file="file" :mode="openMode" locale="en" base-url="…" @create="onCreate" />` |
| App bootstrap | `createApp(App).use(i18n).mount('#app')` — `i18n` exported from `@mlightcad/cad-editor` |
| Open modes | `AcEdOpenMode` (Read / Review / Write) passed via `:mode` |
| Custom i18n | `AcApI18n.mergeLocaleMessage('en' \| 'zh', messages)` in `@create` (`src/locale/`) |
| Custom commands | `AcApDocManager.instance.commandManager.addCommand(…)` — see `quit` / `exit` in `src/commands/` |
| Upload flow | Reactive store + conditional render: upload screen until `selectedFile` is set |
| Workers & runtime | `vite-plugin-static-copy` copies MTEXT worker, LibreDWG worker/wasm, and `viewer-runtime.iife.js` |
| Export plugins | Declared in `package.json`; `@mlightcad/cad-editor` registers them via `@mlightcad/cad-*-plugin/register` on bootstrap |

Minimal host wiring in `App.vue`:

```vue
<MlCadViewer
  locale="en"
  :local-file="store.selectedFile"
  :mode="selectedMode"
  base-url="https://cdn.jsdelivr.net/gh/mlightcad/cad-data@main/"
  @create="initialize"
/>
```

## Project structure

| Path | Role |
|------|------|
| `index.html` | Page shell and loading spinner |
| `src/main.ts` | Vue app entry; mounts `i18n` from `@mlightcad/cad-editor` |
| `src/App.vue` | Upload screen + `MlCadViewer`; registers custom commands on `@create` |
| `src/components/FileUpload.vue` | Element Plus drag-and-drop uploader with open-mode selector |
| `src/store.ts` | Reactive `selectedFile` for upload ↔ viewer navigation |
| `src/locale/` | Custom command descriptions merged into viewer i18n |
| `src/commands/` | `AcApQuitCmd` — clears `selectedFile` to return to upload |
| `vite.config.ts` | `base: './'`, dev aliases, static copy of workers + HTML runtime |
| `e2e/` | Playwright tests and DXF fixtures |

## Dependencies

| Package | Role |
|---------|------|
| `@mlightcad/cad-editor` | `MlCadViewer` component, UI, and `i18n` setup |
| `@mlightcad/cad-simple-viewer` | `AcApDocManager`, commands, `AcEdOpenMode`, `AcApI18n` |
| `@mlightcad/data-model` | Logging and CAD data types |
| `@mlightcad/cad-html-plugin` | Offline HTML export; supplies `viewer-runtime.iife.js` |
| `@mlightcad/cad-pdf-plugin` | PDF export (`cpdf`) |
| `element-plus` | Upload UI and icons (peer of `cad-viewer`) |
| `vue` / `vue-i18n` | Vue 3 host and internationalization |
| `three` | Peer of the viewer render stack |

## Scripts

```bash
pnpm dev              # Vite dev server
pnpm build            # vue-tsc + production build
pnpm preview          # Serve `dist/`
pnpm analyze          # Build with bundle visualizer
pnpm clean            # Remove `dist/`, `lib/`, tsbuildinfo
pnpm lint             # ESLint on `src/`
pnpm lint:fix         # ESLint with auto-fix
pnpm test:e2e         # Playwright tests (starts dev server on port 4173)
pnpm test:e2e:headed  # Playwright with browser visible
pnpm test:e2e:ui      # Playwright UI mode
```

From the monorepo root: `pnpm dev`, `pnpm preview`, `pnpm test:e2e`.

## Browser requirements

- Modern browser with **WebGL**
- **WebAssembly** for DWG
- **Web Workers** for DXF/DWG parsing and MTEXT rendering

## Related packages

- [`@mlightcad/cad-editor`](../cad-editor) — Component API, props, and customization
- [`cad-simple-viewer-demo`](../cad-simple-viewer-demo) — Minimal vanilla TypeScript host without the full Vue UI
- [`@mlightcad/cad-html-plugin`](../cad-html-plugin) — HTML export and `viewer-runtime.iife.js`
- [`@mlightcad/cad-simple-viewer-cli`](../cad-simple-viewer-cli) — Headless HTML export CLI (`-chtml` via `.scr`)

## License

MIT — see the repository root `LICENSE`.
