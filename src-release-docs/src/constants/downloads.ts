export const DOWNLOADS = [
  { system: "Windows", requirement: "Windows 10 or 11, 64-bit", files: [
    { label: "Installer (.exe)", url: "" },
    { label: "MSI package (.msi)", url: "" },
  ] },
  { system: "macOS", requirement: "Apple silicon and Intel", files: [
    { label: "Disk image (.dmg)", url: "" },
  ] },
  { system: "Linux", requirement: "Ubuntu 22.04 or newer, and similar", files: [
    { label: "AppImage", url: "" },
    { label: "Debian package (.deb)", url: "" },
    { label: "RPM package (.rpm)", url: "" },
  ] },
];
