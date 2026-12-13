# OmniConvert

A desktop app that converts images, data files and text documents on your own computer. Files are not uploaded anywhere, and no account is needed.

Built with [Tauri 2](https://tauri.app), React and TypeScript.

**[Download](https://omniconvert.pranava-pai.live/download)** · **[Documentation](https://omniconvert.pranava-pai.live)**

## Download

| System  | Requirement                                | Files                   |
| ------- | ------------------------------------------ | ----------------------- |
| Windows | Windows 10 or 11, 64-bit                   | `.exe`, `.msi`          |
| macOS   | Apple silicon and Intel                    | `.dmg`                  |
| Linux   | Ubuntu 22.04 or newer, and similar         | AppImage, `.deb`, `.rpm` |

Get the installers from the [download page](https://omniconvert.pranava-pai.live/download) or the [latest GitHub release](https://github.com/Pranava-Pai-N/OmniConvert/releases/latest). See the [installation steps](https://omniconvert.pranava-pai.live/installation) if your system shows a warning on first launch.

## Supported formats

| Type   | Reads                                 | Writes                    |
| ------ | ------------------------------------- | ------------------------- |
| Images | PNG, JPG, WebP, BMP, ICO, GIF, AVIF   | PNG, JPG, WebP, BMP, ICO  |
| Data   | CSV, TSV, JSON                        | CSV, TSV, JSON            |
| Text   | Markdown, HTML, plain text            | Markdown, HTML, plain text |

PDF, Office documents, audio, video and archives are not supported yet.

Some conversions lose information:

- JPG and BMP have no transparency, so transparent areas become white.
- ICO files are square and at most 256 pixels.
- Only the first frame of an animated GIF is kept.
- Markdown to HTML handles headings, paragraphs and bold text only.
- HTML to Markdown does not keep images or table layout.

## Features

- Batch conversion, with one output format for all compatible files
- Image resizing and quality control
- Choice of output folder. Existing files are never overwritten.
- Conversion history, stored only on your device
- Light and dark themes
- Keyboard shortcuts: <kbd>Ctrl</kbd>+<kbd>O</kbd> add files, <kbd>Ctrl</kbd>+<kbd>V</kbd> paste, <kbd>Ctrl</kbd>+<kbd>K</kbd> search tools (<kbd>Cmd</kbd> on macOS)

## Development

### Requirements

Node.js 22, pnpm 12 and the current stable Rust toolchain, plus:

- **Windows:** Microsoft C++ Build Tools with the Windows SDK. Build from PowerShell, because Git Bash can pick up the wrong `link.exe`.
- **macOS:** `xcode-select --install`
- **Linux (Debian and Ubuntu):**

  ```sh
  sudo apt install libwebkit2gtk-4.1-dev build-essential curl wget file \
    libxdo-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev patchelf
  ```

### Run

```sh
pnpm install
pnpm tauri dev
```

`pnpm dev` runs the interface in a browser without the desktop shell. Saving behaves differently there, so check file output in the desktop app.

### Build installers

```sh
pnpm tauri build
```

Installers are written to `src-tauri/target/release/bundle/`, for the system you build on only. They are not code-signed, so Windows and macOS show a warning on first launch.

### Project structure

| Path               | Contents                                            |
| ------------------ | --------------------------------------------------- |
| `src/components`   | Screens and interface pieces                        |
| `src/hooks`        | Conversion queue, stored settings and theme         |
| `src/lib`          | Format list, converters, encoders and saving        |
| `src-tauri`        | Rust commands, permissions, icons and packaging     |
| `src-release-docs` | Documentation and download site (Next.js)           |

### Add a format

1. In `src/lib/formats.ts`, add the input and its outputs to `CONVERSIONS`, and each new output type to `MIME`.
2. In `src/lib/converter.ts`, handle the conversion in `convertFile`.
3. For a new output type, add the extension to `OUTPUT_EXTENSIONS` in `src-tauri/src/lib.rs`. The desktop app refuses to save other extensions.
4. Add a description to `DESCRIPTIONS` in `src/components/ui/ToolCatalog.tsx`.

## Documentation site

```sh
cd src-release-docs
pnpm install
pnpm dev
```

Copy `.env.example` to `.env` and set `NEXT_PUBLIC_SITE_URL` to the site's public address. The sitemap and `robots.txt` use it, so set it in your hosting settings too.

## Release

1. Set the same version in `package.json`, `src-tauri/tauri.conf.json` and `src-tauri/Cargo.toml`, and commit.
2. Tag that version and push the tag. GitHub Actions builds the Windows, macOS and Linux installers.

   ```sh
   git tag v0.0.1
   git push origin v0.0.1
   ```

3. Test the installers attached to the draft release, then publish it.
4. Add the installer links to `src-release-docs/src/constants/downloads.ts` and the version to `src-release-docs/src/constants/site.ts`.

## License

[MIT](LICENSE) © 2026 Pranava Pai N
