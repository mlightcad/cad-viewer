# CAD Simple Viewer Example

A vanilla TypeScript demo that shows how to embed [`@mlightcad/cad-simple-viewer`](https://github.com/mlightcad/cad-viewer/tree/main/packages/cad-simple-viewer) in a web page: open DXF/DWG files, drive viewer commands from a small toolbar, and lazy-load HTML/PDF export plugins.

## Features

- **Local files** — Open `.dxf` / `.dwg` via file picker (toolbar **Open** or center **Open File**)
- **OneDrive** — Optional `@mlightcad/cad-onedrive-plugin` when `VITE_MSAL_CLIENT_ID` is set (Open menu: Sign in, then Open from OneDrive)
- **Google Drive** — Optional `@mlightcad/cad-google-drive-plugin` when `VITE_GOOGLE_CLIENT_ID` / `VITE_GOOGLE_API_KEY` / `VITE_GOOGLE_APP_ID` are set
- **Sample drawings** — Sidebar loads predefined files from the [cad-data](https://github.com/mlightcad/cad-data) CDN
- **Viewer toolbar** — Zoom fit, zoom window, background toggle, pickbox size, line-weight display, export HTML/PDF
- **Lazy plugins** — registered from `@mlightcad/cad-*-plugin/register` in `src/register.ts`; `-chtml` / `cpdf` / `csvg` load plugin chunks on demand (`chtml` runs the same command-line export when no dialog command is registered)
- **Browser-only** — Parsing and rendering run in the browser (Web Workers + WebAssembly for DWG)
- **Responsive layout** — Sidebar + viewer pane; stacks vertically on narrow screens
- **HTML converter** — Dedicated page (`html-converter.html`) to upload a drawing, adjust export options, and download a self-contained HTML file with no backend

## Prerequisites

- Node.js **≥ 24** and pnpm **≥ 10** (monorepo workspace)
- Built dependencies before **dev** or **build**:
  - `@mlightcad/cad-simple-viewer`
  - `@mlightcad/cad-html-plugin` (produces `viewer-runtime.iife.js`, copied into the example dist)

From the repo root, a full workspace build satisfies this:

```bash
pnpm install
pnpm build
```

Or build only what this example needs:

```bash
pnpm --filter @mlightcad/cad-simple-viewer build
pnpm --filter @mlightcad/cad-html-plugin build
```

## Getting Started

### Development

From the monorepo root:

```bash
pnpm dev:simple
```

To open the HTML converter page directly:

```bash
pnpm dev:html-converter
```

Or from this package:

```bash
cd packages/cad-simple-viewer-demo
pnpm dev
# or: pnpm dev:html-converter
```

Vite prints the local URL (default `http://localhost:5173`). With `dev:simple`, open `/html-converter.html` manually for the in-browser DWG/DXF → offline HTML converter.

### OneDrive (optional)

1. Copy [`.env.example`](./.env.example) to `.env.local` (a workspace `.env.local` may already be present).
2. Set `VITE_MSAL_CLIENT_ID` to your Azure SPA application id.
3. In Azure Entra ID, add an SPA redirect URI matching `VITE_MSAL_REDIRECT_URI` (default `http://localhost:5173/`).
4. Restart the Vite dev server so env vars reload.

Use the toolbar **Open** menu or the center **Open File** menu: **Sign in to OneDrive**, then **Open from OneDrive** (two separate clicks).

### Google Drive (optional)

1. Copy [`.env.example`](./.env.example) to `.env.local`.
2. Set `VITE_GOOGLE_CLIENT_ID`, `VITE_GOOGLE_API_KEY`, and `VITE_GOOGLE_APP_ID` (numeric Cloud project number).
3. In Google Cloud Console, enable Drive API + Picker API, and add Authorized JavaScript origins for `http://localhost:5173`.
4. Restart the Vite dev server so env vars reload.

Use **Sign in to Google Drive**, then **Open from Google Drive** (two separate clicks).

### Mouse bindings

Run the `OPTIONS` command and switch to the **Mouse bindings** tab to customize
mouse gestures. To supply host defaults with `VITE_MOUSE_BINDINGS`, see the
[editor demo's mouse-binding configuration](../cad-editor-demo/README.md#mouse-bindings).
Saved preferences override host defaults; the mouse wheel remains zoom.

### Production

```bash
pnpm build
pnpm preview
# or open the HTML converter: pnpm preview:html-converter
```

The build copies parser workers and `viewer-runtime.iife.js` into `dist/` (see `vite.config.ts`).

## Usage

1. Start the dev server and open the URL shown in the terminal.
2. **Predefined files** — Click a name in the left sidebar to load a sample from the CDN.
3. **Your own file** — Use the center **Open File** panel, then choose **Local file**, **From URL**, or (when configured) OneDrive / Google Drive sign-in and open. The viewer toolbar does not include Open; hosts that want it can add `{ preset: 'open' }`.
4. After a drawing loads, use the toolbar:
   - **Zoom Fit** / **Zoom to Window** — `ZOOM` commands
   - **Switch BG** — Toggle drawing background
   - **Set Pickbox** — Prompt to set `PICKBOX` system variable
   - **LineWeight: On/Off** — Toggle `lwdisplay` on the current database
   - **Export HTML** / **Export PDF** — Run `chtml` / `cpdf` from the toolbar (`chtml` uses command-line prompts here; `-chtml` is equivalent). Plugins must be registered; see `src/main.ts`.

Toast messages at the top report success or errors. The window title updates when a document is activated.

### HTML converter

Open `/html-converter.html` (or `cad-simple-viewer/html-converter.html` when served from `packages/cad-demo-gallery`). Choose a local `.dwg` / `.dxf`, or load the sample `canteen.dwg`. Export options match the full viewer dialog:

- Invisible layers and paper-space layouts
- Initial view (zoom to extents vs the viewport saved in the drawing)
- Viewer mode (view-only vs measure & review)

Click **Convert and download HTML**. The page opens the drawing locally, builds a snapshot with `AcApHtmlSnapshotBuilder`, packs it with `acexHtmlPackHtml`, and downloads the file — nothing is uploaded to a server.

## Supported formats

| Format | Notes |
|--------|--------|
| **DXF** | Built-in parser in `@mlightcad/data-model` |
| **DWG** | Optional `@mlightcad/libredwg-converter` (GPL) — registered by this example |

## What this example demonstrates

Integration patterns useful when building your own host app (not a full CAD UI like `@mlightcad/cad-editor`):

| Topic | Implementation |
|-------|----------------|
| Document manager | `AcApDocManager.createInstance({ container, baseUrl, webworkerFileUrls, commandAliases, … })` |
| Local open | `openDocument(name, ArrayBuffer, options)` with `AcApOpenDatabaseOptions` |
| Remote open | `openUrl(url, options)` for CDN sample files |
| Commands | `sendStringToExecute('zoom\\nall')`, `switchbg`, plugin commands `chtml` / `-chtml` / `cpdf` |
| System variables | `AcDbSysVarManager` + `sendStringToExecute` (e.g. `PICKBOX`) |
| Plugins | Lazy registration via `@mlightcad/*/register` in `src/register.ts` (only needed plugins) |
| Command aliases | Demo overrides (`LINE` → `LX`, etc.) via `commandAliases` |
| Workers & assets | `webworkerFileUrls`, static copy in Vite; HTML runtime via plugin options |

Lazy initialization: `AcApDocManager` is created on first file open, not at page load.

## Project structure

| Path | Role |
|------|------|
| `index.html` | Layout: sidebar, toolbar, canvas container, styles |
| `html-converter.html` | Browser-only DWG/DXF → offline HTML converter UI |
| `src/main.ts` | `CadViewerApp` — wiring UI to `AcApDocManager` |
| `src/htmlConverter.ts` | Converter page: open drawing, collect options, snapshot + `acexHtmlPackHtml` |
| `src/register.ts` | Registers export plugins from `@mlightcad/cad-*-plugin/register` |
| `vite.config.ts` | `base: './'`, MPA entries, copies workers + `viewer-runtime.iife.js` |
| `package.json` | Scripts and workspace dependencies |

## Dependencies

| Package | Role |
|---------|------|
| `@mlightcad/cad-simple-viewer` | Core viewer, `AcApDocManager`, commands |
| `@mlightcad/data-model` | Database, system variables, logging |
| `@mlightcad/cad-html-plugin` | Offline HTML export (`-chtml`; toolbar uses `chtml` as alias when no dialog is registered) |
| `@mlightcad/cad-pdf-plugin` | PDF export (`cpdf`) |
| `three` | Peer of the viewer render stack |

## Scripts

```bash
pnpm dev          # Vite dev server
pnpm build        # Typecheck + production build
pnpm preview      # Serve `dist/`
pnpm clean        # Remove `dist/`, `lib/`, tsbuildinfo
pnpm lint         # ESLint on `src/`
pnpm lint:fix     # ESLint with auto-fix
```

From the monorepo root: `pnpm dev:simple`, `pnpm preview:simple`.

## Browser requirements

- Modern browser with **WebGL**
- **WebAssembly** for DWG
- **Web Workers** for DXF/DWG parsing and MTEXT rendering

## Related packages

- [`@mlightcad/cad-editor`](../cad-editor) + [`cad-editor-demo`](../cad-editor-demo) — Full Vue UI, i18n, ribbons, dialogs
- [`@mlightcad/cad-html-plugin`](../cad-html-plugin) — HTML export details and `viewer-runtime.iife.js`
- [`@mlightcad/cad-simple-viewer-cli`](../cad-simple-viewer-cli) — Headless HTML export (same viewer path as this example)

## License

MIT — see the repository root `LICENSE`.
