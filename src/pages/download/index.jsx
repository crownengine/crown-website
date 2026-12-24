import { graphql, Link } from "gatsby"
import { GatsbyImage, getImage } from "gatsby-plugin-image"
import { OutboundLink } from "gatsby-plugin-google-gtag"
import React, { useEffect, useState } from "react"
import { FaAndroid, FaApple, FaChevronDown, FaCode, FaLinux, FaWindows } from "react-icons/fa6"
import Layout from "../../components/layout"
import Clamp from "../../components/clamp"
import DownloadMenu from "../../components/download-menu"
import Seo from "../../components/seo"
import Releases from "../../data/download/releases.json"
import { getPackageType, trackDownload } from "../../utils/download"
import { particle } from "./particles.module.css"

const particles = Array.from({ length: 40 }, (_, i) => {
  const inset = 4 + ((i * 13) % 31)
  const size = 1 + ((i * 7) % 5) * 0.5
  const duration = 12 + ((i * 7) % 13)

  return (
    <span
      key={i}
      className={`${particle} ${i % 3 === 0 ? "bg-ink" : "bg-brand"} ${i >= 25 ? "hidden md:block" : ""}`}
      style={{
        left: `${i % 2 === 0 ? inset : 100 - inset}%`,
        top: `${14 + ((i * 37) % 85)}%`,
        width: size,
        height: size,
        animationDuration: `${duration}s`,
        animationDelay: `-${(i * 3.71) % duration}s`,
        "--drift": `${((i * 17) % 41) - 20}px`,
      }}
    />
  )
})

function trackSourceDownload(url, extension) {
  const version = Releases.tag_name.replace(/^v/, "")
  const name = `crown-${version}.${extension}`
  trackDownload({ name, browser_download_url: url }, "source", version, "stable")
}

const platformIcons = {
  Android: FaAndroid,
  Linux: FaLinux,
  "MacOS X": FaApple,
  Windows: FaWindows,
}

function PlatformIcon({ os }) {
  const Icon = platformIcons[os]
  return Icon ? <Icon aria-hidden="true" /> : null
}

function releaseNewsPath(version) {
  const [major, minor] = version.replace(/^v/, "").split(".")
  return `/news/crown-${major}-${minor}`
}

export default function Download({ data }) {
  const [latest] = data.allMdx.nodes
  const image = getImage(latest?.frontmatter.image)
  const [crown_version, setCrownVersion] = useState(Releases.tag_name)
  const [crown_download_url, setCrownDownloadUrl] = useState()
  const [crown_package_type, setCrownPackageType] = useState()
  const [crown_download_size, setCrownDownloadSize] = useState()
  const [crown_release, setCrownRelease] = useState()

  /* https://stackoverflow.com/questions/38241480/detect-macos-ios-windows-android-and-linux-os-with-js */
  function getUserOS() {
    var userAgent = window.navigator.userAgent,
      platform = window.navigator.platform,
      macosPlatforms = ["Macintosh", "MacIntel", "MacPPC", "Mac68K"],
      windowsPlatforms = ["Win32", "Win64", "Windows", "WinCE"],
      iosPlatforms = ["iPhone", "iPad", "iPod"],
      os = null

    if (macosPlatforms.indexOf(platform) !== -1) os = "osx"
    else if (iosPlatforms.indexOf(platform) !== -1) os = "ios"
    else if (windowsPlatforms.indexOf(platform) !== -1) os = "windows"
    else if (/Android/.test(userAgent)) os = "android"
    else if (!os && /Linux/.test(platform)) os = "linux"

    return os
  }

  function getOSName(os) {
    if (os === "android") return "Android"
    else if (os === "linux") return "Linux"
    else if (os === "osx") return "MacOS X"
    else if (os === "windows") return "Windows"
    else return "Unknown OS"
  }

  function getArchName(arch) {
    if (arch === "arm") return "ARM"
    else if (arch === "arm64") return "ARM64"
    else if (arch === "x64") return "x64"
    else return arch
  }

  function getPackageOS(package_name) {
    const tags = package_name.split("-")
    return getOSName(tags[2])
  }

  function getPackageArch(package_name) {
    const tags = package_name.split("-")
    var arch_and_extensions = tags[3]
    var arch = arch_and_extensions.substring(0, tags[3].indexOf("."))
    return getArchName(arch)
  }

  function listSeparator() {
    return <div className="flex-1 border-b border-line"></div>
  }

  function thanksPath(download_url) {
    return `/download/thanks?url=${encodeURIComponent(download_url)}`
  }

  function downloadEntries() {
    var lastOS = ""
    var urlSizeList = Releases.assets.map(function (data) {
      var separator = lastOS !== "" && lastOS !== getPackageOS(data.name)
      lastOS = getPackageOS(data.name)
      var valid = lastOS !== "Unknown OS"

      return {
        valid: valid,
        os: valid ? getPackageOS(data.name) : "",
        arch: valid ? getPackageArch(data.name) : "",
        format: getPackageType(data.name),
        url: data.browser_download_url,
        size: data.size,
        separator: separator,
        order: 0,
      }
    })

    urlSizeList.push({
      valid: true,
      os: "Linux",
      arch: "x64",
      url: "https://aur.archlinux.org/packages/crown-bin",
      size: 0,
      separator: false,
      alt: "AUR",
      order: 1,
    })

    urlSizeList.sort(function (a, b) {
      if (a.os < b.os) {
        return -1
      }
      if (a.os > b.os) {
        return 1
      }

      if (a.order < b.order) {
        return -1
      }
      if (a.order > b.order) {
        return 1
      }

      return 0
    })

    return urlSizeList.map((data, index) => {
      return (
        <>
          {data.valid && data.separator && listSeparator()}
          {data.valid && data.alt === "AUR" && (
            <OutboundLink rel="noreferrer" target="_blank" href={data.url}>
              <div className="flex flex-row px-4 py-2 text-left transition-colors hover:text-brand-hover">
                <div className="mr-2 flex-none w-6 h-6 text-muted">
                  <PlatformIcon os={data.os} />
                </div>
                <div className="flex-1">
                  {data.os} <span className="text-muted">{data.arch}</span>
                </div>
                <div className="flex-1 text-right">
                  {data.alt != null && data.alt}
                  {data.alt == null && (
                    <>
                      <span className="max-[399px]:hidden">
                        {Math.floor(data.size / 1024 / 1024)} MiB,{" "}
                      </span>
                      {data.format}
                    </>
                  )}
                </div>
              </div>
            </OutboundLink>
          )}
          {data.valid && data.alt !== "AUR" && (
            <Link to={thanksPath(data.url)}>
              <div className="flex flex-row px-4 py-2 text-left transition-colors hover:text-brand-hover">
                <div className="mr-2 flex-none w-6 h-6 text-muted">
                  <PlatformIcon os={data.os} />
                </div>
                <div className="flex-1">
                  {data.os} <span className="text-muted">{data.arch}</span>
                </div>
                <div className="flex-1 text-right">
                  {data.alt != null && data.alt}
                  {data.alt == null && (
                    <>
                      <span className="max-[399px]:hidden">
                        {Math.floor(data.size / 1024 / 1024)} MiB,{" "}
                      </span>
                      {data.format}
                    </>
                  )}
                </div>
              </div>
            </Link>
          )}
        </>
      )
    })
  }

  useEffect(() => {
    function setDownloadDetails(github_assets) {
      // Get details for Windows version by default because market share.
      var os = getUserOS()
      if (os !== "linux" && os !== "windows") os = "windows"

      let selected_asset
      for (const asset of github_assets) {
        if (asset.name.indexOf(os) !== -1 && !asset.name.endsWith(".sha256")) {
          selected_asset = asset
          if (os === "linux" && getPackageType(asset.name) === "AppImage") break
        }
      }

      if (!selected_asset) return

      setCrownDownloadUrl(selected_asset.browser_download_url)
      setCrownPackageType(getPackageType(selected_asset.name))
      const megs = Math.floor(selected_asset.size / 1024 / 1024)
      setCrownDownloadSize(megs.toString() + " MiB")
      setCrownRelease(getOSName(os))
    }

    setCrownVersion(Releases.tag_name)
    setDownloadDetails(Releases.assets)
  }, [])

  return (
    <Layout>
      <div className="overflow-x-clip bg-gradient-to-b from-deepest to-dark">
        <DownloadMenu />
        <Clamp>
          <section className="py-24 px-4 text-center" data-nosnippet>
            <div className="relative isolate w-full max-w-2xl mx-auto">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -bottom-24 left-1/2 -z-10 w-screen max-w-6xl -translate-x-1/2 overflow-hidden text-brand/10"
                style={{
                  backgroundImage: "radial-gradient(ellipse 50% 100% at top, currentColor, transparent)",
                }}
              >
                {particles}
              </div>
              <h1 className="mb-4 pt-2 text-center text-[min(8vw,3.5rem)] leading-none font-bold text-ink">
                Let Your Game Begin
              </h1>
              <p className="mb-12 text-lead text-muted">
                Crown is an open-source game engine with a visual editor and Lua scripting.
              </p>

              <div className="text-lead">
                {crown_download_url ? (
                  <Link
                    className="button button-primary mb-2 text-lead leading-tight"
                    to={thanksPath(crown_download_url)}
                  >
                    Download Crown {crown_version}
                  </Link>
                ) : (
                  <span className="button mb-2 text-lead leading-tight cursor-not-allowed bg-cool-horizon-950 text-cool-horizon-500">
                    Download Crown {crown_version}
                  </span>
                )}
              </div>

              <div className="mb-6">
                <div className="flex flex-wrap justify-center gap-x-2 text-body">
                  {crown_download_url && (
                    <span className="flex gap-x-2 text-inverse">
                      <span>
                        {crown_release} {crown_package_type}
                      </span>
                      <span>•</span>
                      <a
                        className="text-inverse underline font-bold"
                        title="Curious how Crown's size has evolved?"
                        rel="noreferrer"
                        target="_blank"
                        href="https://stats.crownengine.org"
                      >
                        {crown_download_size}
                      </a>
                    </span>
                  )}
                  <span className="flex gap-x-2 max-[499px]:basis-full max-[499px]:justify-center">
                    {crown_download_url && (
                      <span className="text-inverse max-[499px]:hidden">•</span>
                    )}
                    <Link
                      className="text-inverse underline font-bold"
                      to={releaseNewsPath(crown_version)}
                    >
                      What's New?
                    </Link>
                    <span className="text-inverse">•</span>
                    <Link className="text-inverse underline font-bold" to="/crown-license">
                      License
                    </Link>
                  </span>
                </div>
              </div>
            </div>

            {/* All Versions */}
            <details className="widget group container mx-auto mt-24 mb-4 w-11/12 font-bold text-inverse sm:w-9/12 md:w-8/12 xl:w-6/12">
              <summary className="cursor-pointer list-none px-4 py-2 transition-colors hover:text-brand-hover [&::-webkit-details-marker]:hidden">
                <h2 className="flex items-center justify-center gap-2 text-body font-semibold">
                  Other Platforms and Formats
                  <FaChevronDown
                    aria-hidden="true"
                    className="shrink-0 text-small group-open:rotate-180"
                  />
                </h2>
              </summary>
              <div className="flex flex-col space-y-2 px-4 pb-4">
                {downloadEntries()}
                {listSeparator()}
                {
                  <OutboundLink
                    rel="noreferrer"
                    target="_blank"
                    href={Releases.tarball_url}
                    onClick={() => trackSourceDownload(Releases.tarball_url, "tar.gz")}
                  >
                    <div className="flex flex-row px-4 py-2 text-left transition-colors hover:text-brand-hover">
                      <div className="mr-2 flex-none w-6 h-6 text-muted">
                        <FaCode aria-hidden="true" />
                      </div>
                      <div className="flex-1 text-left">Source Code</div>
                      <div className="flex-1 text-right">{getPackageType("gz")}</div>
                    </div>
                  </OutboundLink>
                }
                {
                  <OutboundLink
                    rel="noreferrer"
                    target="_blank"
                    href={Releases.zipball_url}
                    onClick={() => trackSourceDownload(Releases.zipball_url, "zip")}
                  >
                    <div className="flex flex-row px-4 py-2 text-left transition-colors hover:text-brand-hover">
                      <div className="mr-2 flex-none w-6 h-6 text-muted">
                        <FaCode aria-hidden="true" />
                      </div>
                      <div className="flex-1 text-left">Source Code</div>
                      <div className="flex-1 text-right">{getPackageType("zip")}</div>
                    </div>
                  </OutboundLink>
                }
              </div>
            </details>

            <p className="text-body text-center mb-36 leading-tight font-semibold text-inverse">
              Looking for{" "}
              <a
                className="text-inverse underline font-bold"
                rel="noreferrer"
                target="_blank"
                href="https://github.com/crownengine/crown/releases"
              >
                previous versions
              </a>
              ?
            </p>

            {latest && (
              <article className="mx-auto grid max-w-5xl items-center gap-8 text-left md:grid-cols-2 lg:gap-12">
                {image && (
                  <div className="overflow-hidden rounded-widget">
                    <GatsbyImage image={image} alt={latest.frontmatter.title} className="w-full" />
                  </div>
                )}
                <div className={image ? "" : "md:col-span-2"}>
                  <p className="mb-2 text-small text-muted">{latest.frontmatter.date}</p>
                  <h2 className="mb-4 text-title font-bold text-ink">
                    {latest.frontmatter.title}
                  </h2>
                  <p className="mb-6 text-lead text-muted">{latest.excerpt}</p>
                  <Link className="button button-secondary" to={latest.frontmatter.slug}>
                    View Latest News
                  </Link>
                </div>
              </article>
            )}
          </section>
        </Clamp>
      </div>
    </Layout>
  )
}

export const pageQuery = graphql`
  query {
    allMdx(
      filter: { frontmatter: { slug: { glob: "/news/*" } } }
      sort: { frontmatter: { date: DESC } }
      limit: 1
    ) {
      nodes {
        frontmatter {
          date(formatString: "MMMM DD, YYYY")
          slug
          title
          image {
            childImageSharp {
              gatsbyImageData(quality: 90, width: 960, placeholder: DOMINANT_COLOR)
            }
          }
        }
        excerpt(pruneLength: 120)
      }
    }
  }
`

export const Head = () => (
  <Seo
    title="Download"
    description="No account, no internet required. Get a copy, unzip it and start building games."
  />
)
