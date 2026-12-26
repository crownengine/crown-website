import { Link } from "gatsby"
import React, { useEffect, useRef, useState } from "react"
import { FaBookOpen, FaDiscord } from "react-icons/fa6"
import Clamp from "../../components/clamp"
import DonationBox from "../../components/donation-box"
import Layout from "../../components/layout"
import Seo from "../../components/seo"
import StatsBanner from "../../components/stats-banner"
import Releases from "../../data/download/releases.json"
import heart from "../../images/download/heart.svg"
import { trackDownload } from "../../utils/download"

const downloadLink =
  "block w-fit mx-auto font-semibold text-brand underline underline-offset-4 hover:text-ink sm:inline"

function trackStableDownload(asset) {
  trackDownload(asset, asset.name.split("-")[2], Releases.tag_name.replace(/^v/, ""), "stable")
}

export default function Thanks({ location }) {
  const [asset, setAsset] = useState()
  const timer = useRef()

  useEffect(() => {
    const url = new URLSearchParams(location.search).get("url")
    const download = Releases.assets.find(
      file => file.browser_download_url === url && !file.name.endsWith(".sha256"),
    )
    setAsset(download)

    if (url) {
      window.history.replaceState(window.history.state, "", window.location.pathname)
    }
    if (!download) return

    timer.current = setTimeout(() => {
      trackStableDownload(download)
      window.location.assign(download.browser_download_url)
    }, 400)

    return () => clearTimeout(timer.current)
  }, [location.search])

  return (
    <Layout>
      <Clamp>
        <header className="mx-4 border-b border-line py-12 text-center sm:py-16 lg:py-20">
          <h1 className="text-balance text-[min(8.5vw,2.25rem)] sm:text-[clamp(2rem,4.6vw,3.5rem)] font-bold leading-[1.1]">
            Thanks for downloading Crown!
          </h1>
          <p role="status" className="mt-4 text-muted sm:text-lead">
            {asset ? (
              <>
                Your download should start shortly.{" "}
                <a
                  className={downloadLink}
                  href={asset.browser_download_url}
                  title={asset.name}
                  onClick={() => {
                    clearTimeout(timer.current)
                    trackStableDownload(asset)
                  }}
                >
                  Download manually
                </a>
              </>
            ) : (
              <>
                Need another copy?{" "}
                <Link className={downloadLink} to="/download">
                  Go to downloads
                </Link>
              </>
            )}
          </p>
          <div className="mt-6 grid justify-center gap-3 min-[375px]:flex min-[375px]:flex-wrap">
            <a
              className="button button-secondary gap-2"
              href="https://docs.crownengine.org/html/latest/getting_started/basic_concepts.html"
              rel="noreferrer"
              target="_blank"
            >
              <FaBookOpen aria-hidden="true" />
              Getting Started
            </a>
            <a
              className="button button-secondary gap-2"
              href="https://discord.gg/invite/CeXVWCT"
              rel="noreferrer"
              target="_blank"
            >
              <FaDiscord aria-hidden="true" />
              Join Discord
            </a>
          </div>
        </header>

        <section
          className="mx-auto grid max-w-lg items-center gap-8 px-4 py-12 lg:max-w-5xl lg:grid-cols-2 lg:gap-16 lg:py-16"
          aria-labelledby="support-crown"
        >
          <div className="text-center lg:text-left">
            <img src={heart} alt="" width="52" height="44" className="mx-auto mb-4 lg:mx-0" />
            <h2
              id="support-crown"
              className="text-[min(8vw,2rem)] sm:text-[clamp(2rem,3.4vw,2.75rem)] font-bold leading-[1.15]"
            >
              Help keep Crown free
            </h2>
            <p className="mt-4 text-pretty text-muted sm:text-lead">
              Your donation helps pay Crown’s core contributors to fix bugs, improve the editor and
              build new features.
            </p>
          </div>
          <div id="donation-box">
            <DonationBox compact />
          </div>
        </section>

        <section className="mx-4 border-t border-line py-10 lg:py-14" aria-label="Crown in numbers">
          <StatsBanner compact />
        </section>
      </Clamp>
    </Layout>
  )
}

export const Head = () => (
  <Seo title="Thanks for downloading Crown!">
    <meta name="robots" content="noindex" />
  </Seo>
)
