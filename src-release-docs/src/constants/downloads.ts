import { Download } from "@/types/download";
import { REPO, VERSION, RELEASE_VERSION } from "./site";

export const DOWNLOADS: Download[] = [
  {
    system: "Windows", requirement: "Windows 10 or 11, 64-bit", files: [
      { label: "Installer (.exe)", url: `${REPO}/releases/download/${VERSION}/OmniConvert_${RELEASE_VERSION}_x64-setup.exe` },
      { label: "MSI package (.msi)", url: `${REPO}/releases/download/${VERSION}/OmniConvert_${RELEASE_VERSION}_x64_en-US.msi` }
    ]
  },
  {
    system: "macOS", requirement: "Apple silicon and Intel", files: [
      { label: "Disk image (.dmg)", url: `${REPO}/releases/download/${VERSION}/OmniConvert_${RELEASE_VERSION}_universal.dmg` }
    ]
  },
  {
    system: "Linux", requirement: "Ubuntu 22.04 or newer, and similar", files: [
      { label: "AppImage", url: `${REPO}/releases/download/${VERSION}/OmniConvert_${RELEASE_VERSION}_amd64.AppImage` },
      { label: "Debian package (.deb)", url: `${REPO}/releases/download/${VERSION}/OmniConvert_${RELEASE_VERSION}_amd64.deb` },
      { label: "RPM package (.rpm)", url: `${REPO}/releases/download/${VERSION}/OmniConvert-${RELEASE_VERSION}-1.x86_64.rpm` }
    ]
  },
];
