export function trackDownload(asset, platform, version, channel) {
  window.gtag?.("event", "crown_download", {
    file_name: asset.name,
    link_url: asset.browser_download_url,
    platform,
    version,
    channel,
  })
}

export function getPackageType(package_name) {
  const ext = package_name.substring(package_name.lastIndexOf(".") + 1).toLowerCase()

  if (ext === "appimage") return "AppImage"
  else if (ext === "gz") return "Tarball"
  else if (ext === "zip") return "ZIP"
  else if (ext === "exe") return "Installer"
  else return "Binary"
}
