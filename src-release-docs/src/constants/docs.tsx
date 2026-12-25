import { DOWNLOADS } from "./downloads";
import type { DocDetails } from "@/types/docs";
import { REPO, VERSION } from "./site";

function DownloadTable() {
  return (
    <table>
      <thead>
        <tr><th scope="col">System</th><th scope="col">Download</th></tr>
      </thead>
      <tbody>
        {DOWNLOADS.map((d) => (
          <tr key={d.system}>
            <th scope="row">
              {d.system}
              <span>{d.requirement}</span>
            </th>
            <td>
              <div className="files">
                {d.files.map((f) =>
                  f.url && f.url !== "" ? (
                    <a key={f.label} className="button" href={f.url}>{f.label}</a>
                  ) : (
                    <span key={f.label} className="button disabled" aria-disabled="true">{f.label}</span>
                  ),
                )}
              </div>
              {d.files.every((f) => !f.url) && <p className="note">Not available yet.</p>}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export const DOCS: DocDetails[] = [
  {
    slug: "",
    group: "Getting started",
    title: "Introduction",
    summary: "OmniConvert is a desktop app that converts images, data files and text documents on your own computer.",
    sections: [
      {
        id: "what",
        title: "What it does",
        body: (
          <>
            <p>Add files, choose the format you want, and convert. Your files are not uploaded anywhere and no account is needed.</p>
            <ul>
              <li>Images: PNG, JPG, WebP, BMP and ICO, plus reading GIF and AVIF.</li>
              <li>Data: CSV, TSV and JSON.</li>
              <li>Text: Markdown, HTML and plain text, QR Code Generator.</li>
            </ul>
          </>
        ),
      },
      {
        id: "next",
        title: "Where to start",
        body: <p><a href="/download">Download OmniConvert</a>, follow the <a href="/installation">installation steps</a>, then read <a href="/converting">Converting files</a>.</p>,
      },
    ],
  },
  {
    slug: "download",
    group: "Getting started",
    title: "Download",
    summary: `The current version is ${VERSION}.`,
    sections: [{ id: "installers", title: "Installers", body: <DownloadTable /> }],
  },
  {
    slug: "installation",
    group: "Getting started",
    title: "Installation",
    summary: "The installers are not code-signed, so your system may show a warning the first time. Only continue if you downloaded the file from this site.",
    sections: [
      {
        id: "windows",
        title: "Windows",
        body: (
          <>
            <ol>
              <li>Open the downloaded <code>.exe</code> or <code>.msi</code> file.</li>
              <li>If SmartScreen appears, choose <strong>More info</strong>, then <strong>Run anyway</strong>.</li>
              <li>Follow the installer, then open OmniConvert from the Start menu.</li>
            </ol>
            <p>OmniConvert uses the Microsoft WebView2 runtime. Windows 11 includes it. If it is missing, the installer downloads it, which needs an internet connection once.</p>
          </>
        ),
      },
      {
        id: "macos",
        title: "macOS",
        body: (
          <ol>
            <li>Open the <code>.dmg</code> file and drag OmniConvert into Applications.</li>
            <li>Open the app. If macOS blocks it, go to <strong>System Settings</strong>, then <strong>Privacy &amp; Security</strong>, and choose <strong>Open Anyway</strong>.</li>
          </ol>
        ),
      },
      {
        id: "linux",
        title: "Linux",
        body: (
          <>
            <p>Run the AppImage directly:</p>
            <pre><code>{`chmod +x OmniConvert_*.AppImage\n./OmniConvert_*.AppImage`}</code></pre>
            <p>Or install the package for your distribution:</p>
            <pre><code>{`sudo apt install ./OmniConvert_*.deb\nsudo dnf install ./OmniConvert-*.rpm`}</code></pre>
          </>
        ),
      },
    ],
  },
  {
    slug: "converting",
    group: "Using OmniConvert",
    title: "Converting files",
    summary: "Add files, pick an output format for each one, and convert them together.",
    sections: [
      {
        id: "steps",
        title: "Steps",
        body: (
          <ol>
            <li>Drag files into the window, choose <strong>Add files</strong>, or pick a conversion tool on the home screen.</li>
            <li>Choose the output format for each file. <strong>Set all to</strong> changes every compatible file at once.</li>
            <li>Choose <strong>Convert</strong>.</li>
          </ol>
        ),
      },
      {
        id: "images",
        title: "Image size and quality",
        body: <p>When the list contains images, you can limit the longest side to 3840, 1920, 1280 or 800 pixels. Images are only ever made smaller. The quality setting applies to JPG and WebP.</p>,
      },
    ],
  },
  {
    slug: "output",
    group: "Using OmniConvert",
    title: "Saving and history",
    summary: "Choose where converted files go and look back at earlier conversions.",
    sections: [
      {
        id: "folder",
        title: "Output folder",
        body: <p>Converted files go to your Downloads folder. To use another folder, open <strong>Settings</strong> and choose <strong>Change folder</strong>.</p>,
      },
      {
        id: "overwrite",
        title: "Existing files",
        body: <p>Existing files are never overwritten. A new copy is named with a number, such as <code>photo (1).png</code>.</p>,
      },
      {
        id: "history",
        title: "History and appearance",
        body: <p><strong>History</strong> lists earlier conversions and can be filtered by type. Light and dark themes are available, or OmniConvert can follow your system setting.</p>,
      },
    ],
  },
  {
    slug: "formats",
    group: "Reference",
    title: "Supported formats",
    summary: "What OmniConvert can read, what it can write, and what can change along the way.",
    sections: [
      {
        id: "table",
        title: "Formats",
        body: (
          <>
            <table>
              <thead>
                <tr><th scope="col">Type</th><th scope="col">Converts from</th><th scope="col">Converts to</th></tr>
              </thead>
              <tbody>
                <tr><th scope="row">Images</th><td>PNG, JPG, WebP, BMP, ICO, GIF, AVIF</td><td>PNG, JPG, WebP, BMP, ICO</td></tr>
                <tr><th scope="row">Data</th><td>CSV, TSV, JSON</td><td>CSV, TSV, JSON</td></tr>
                <tr><th scope="row">Text</th><td>Markdown, HTML, plain text</td><td>Markdown, HTML, plain text, QR Code Generator</td></tr>
              </tbody>
            </table>
            <p>PDF, Office documents, audio, video and archives are not supported.</p>
          </>
        ),
      },
      {
        id: "changes",
        title: "What can change",
        body: (
          <ul>
            <li>JPG and BMP have no transparency. Transparent areas become white.</li>
            <li>ICO files are square and at most 256 pixels.</li>
            <li>Only the first frame of an animated GIF is kept.</li>
            <li>Values converted from CSV or TSV to JSON are stored as text.</li>
            <li>JSON must be a list of objects to become a CSV or TSV file.</li>
            <li>Markdown to HTML handles headings, paragraphs and bold text only.</li>
            <li>HTML to Markdown does not keep images or table layout.</li>
          </ul>
        ),
      },
    ],
  },
  {
    slug: "shortcuts",
    group: "Reference",
    title: "Keyboard shortcuts",
    summary: "On macOS, use Command instead of Ctrl.",
    sections: [
      {
        id: "list",
        title: "Shortcuts",
        body: (
          <table>
            <thead>
              <tr><th scope="col">Keys</th><th scope="col">Action</th></tr>
            </thead>
            <tbody>
              <tr><th scope="row"><kbd>Ctrl</kbd> + <kbd>O</kbd></th><td>Add files</td></tr>
              <tr><th scope="row"><kbd>Ctrl</kbd> + <kbd>V</kbd></th><td>Add a copied image or file</td></tr>
              <tr><th scope="row"><kbd>Ctrl</kbd> + <kbd>K</kbd></th><td>Search the tools on the home screen</td></tr>
            </tbody>
          </table>
        ),
      },
    ],
  },
  {
    slug: "privacy",
    group: "Help",
    title: "Privacy",
    summary: "Files are read and converted on your computer.",
    sections: [
      { id: "files", title: "Your files", body: <p>OmniConvert does not upload your files and needs no account.</p> },
      { id: "stored", title: "What is stored", body: <p>Your conversion history, including file names and output locations, is stored only on your device. You can remove it with <strong>Clear history</strong>.</p> },
    ],
  },
  {
    slug: "troubleshooting",
    group: "Help",
    title: "Troubleshooting",
    summary: "Common problems and what to do about them.",
    sections: [
      { id: "unsupported", title: "A file is not supported", body: <p>Check the file extension against the <a href="/formats">supported formats</a>. OmniConvert uses the extension to identify files.</p> },
      { id: "folder", title: "The output folder is not available", body: <p>The folder was moved, renamed or disconnected. Choose it again in Settings.</p> },
      { id: "webp", title: "WebP output fails on macOS or Linux", body: <p>Some system web components cannot write WebP. Convert to PNG or JPG instead.</p> },
    ],
  },
  {
    slug: "developers",
    group: "Developers",
    title: "Developer guide",
    summary: "Run OmniConvert from source, build installers and publish a release.",
    sections: [
      {
        id: "requirements",
        title: "Requirements",
        body: (
          <>
            <p>OmniConvert is a <a href="https://tauri.app">Tauri 2</a> app with a React and TypeScript interface. Install Node.js 22, pnpm 12 and the current stable Rust toolchain, then the tools for your system:</p>
            <ul>
              <li><strong>Windows:</strong> Microsoft C++ Build Tools with the Windows SDK. Run the build from PowerShell, because Git Bash can pick up the wrong <code>link.exe</code>.</li>
              <li><strong>macOS:</strong> the command line tools, installed with <code>xcode-select --install</code>.</li>
              <li><strong>Linux (Debian and Ubuntu):</strong> the packages below.</li>
            </ul>
            <pre><code>{`sudo apt update\nsudo apt install libwebkit2gtk-4.1-dev build-essential curl wget file \\\n  libxdo-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev patchelf`}</code></pre>
          </>
        ),
      },
      {
        id: "run",
        title: "Run from source",
        body: (
          <>
            <pre><code>{`git clone ${REPO}\ncd OmniConvert\npnpm install\npnpm tauri dev`}</code></pre>
            <p>To work on the interface in a browser, without the desktop shell, run <code>pnpm dev</code>. Saving behaves differently there, so check file output in the desktop app.</p>
          </>
        ),
      },
      {
        id: "structure",
        title: "Project structure",
        body: (
          <table>
            <thead>
              <tr><th scope="col">Path</th><th scope="col">Contents</th></tr>
            </thead>
            <tbody>
              <tr><th scope="row"><code>src/components</code></th><td>Screens and interface pieces</td></tr>
              <tr><th scope="row"><code>src/hooks</code></th><td>Conversion queue, stored settings and theme</td></tr>
              <tr><th scope="row"><code>src/lib</code></th><td>Format list, converters, encoders and saving</td></tr>
              <tr><th scope="row"><code>src-tauri</code></th><td>Rust commands, permissions, icons and packaging settings</td></tr>
              <tr><th scope="row"><code>src-release-docs</code></th><td>This documentation site</td></tr>
            </tbody>
          </table>
        ),
      },
      {
        id: "add-format",
        title: "Add a format",
        body: (
          <ol>
            <li>In <code>src/lib/formats.ts</code>, add the input and its outputs to <code>CONVERSIONS</code>, and each new output type to <code>MIME</code>.</li>
            <li>In <code>src/lib/converter.ts</code>, handle the conversion in <code>convertFile</code>.</li>
            <li>For a new output type, add the extension to <code>OUTPUT_EXTENSIONS</code> in <code>src-tauri/src/lib.rs</code>. The desktop app refuses to save extensions that are not listed.</li>
            <li>Add a short description to <code>DESCRIPTIONS</code> in <code>src/components/ui/ToolCatalog.tsx</code>.</li>
          </ol>
        ),
      },
      {
        id: "build",
        title: "Build installers",
        body: (
          <>
            <pre><code>pnpm tauri build</code></pre>
            <p>Installers are written to <code>src-tauri/target/release/bundle/</code>. A build produces installers for the system it runs on only.</p>
          </>
        ),
      },
      {
        id: "release",
        title: "Publish a release",
        body: (
          <>
            <ol>
              <li>Set the same version in <code>package.json</code>, <code>src-tauri/tauri.conf.json</code> and <code>src-tauri/Cargo.toml</code>, and commit.</li>
              <li>Tag that version and push the tag, as shown below. GitHub Actions builds the Windows, macOS and Linux installers.</li>
              <li>Test the installers attached to the draft release, then publish it.</li>
              <li>Add the installer links to <code>src-release-docs/src/constants/downloads.ts</code> and the version to <code>src-release-docs/src/constants/site.ts</code>.</li>
            </ol>
            <pre><code>{`git tag v0.0.1\ngit push origin v0.0.1`}</code></pre>
          </>
        ),
      },
    ],
  },
];

export const hrefFor = (slug: string) => (slug ? `/${slug}` : "/");
