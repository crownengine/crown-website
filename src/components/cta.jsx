import { graphql, Link, useStaticQuery } from "gatsby"
import { StaticImage } from "gatsby-plugin-image"
import React from "react"
import Clamp from "./clamp"
import DownloadButton from "../components/download-button"

export default function Cta({ description }) {
  const data = useStaticQuery(graphql`
    query {
      site {
        siteMetadata {
          description
        }
      }
    }
  `)

  return (
    <div className="relative mb-16 overflow-hidden bg-deepest">
      <StaticImage
        className="!absolute inset-0 h-full w-full"
        imgClassName="object-cover"
        src="../images/index/crown-editor.png"
        alt="Crown Editor showing the lighting controls for a moonlit boat scene"
        loading="eager"
        fetchPriority="high"
        placeholder="dominantColor"
        quality={90}
        formats={["auto", "webp"]}
      />
      <Clamp>
        <div className="px-4 py-32">
          <section className="relative isolate w-fit">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-10 -z-10 rounded-[3rem] bg-deepest/90 blur-2xl"
            />
            <h1 className="text-display font-bold leading-none text-inverse">
              {data.site.siteMetadata.description}
            </h1>
            <p className="mb-6 mt-4 max-w-xl text-lead leading-relaxed text-inverse">
              {description}
            </p>
            <div className="flex flex-wrap gap-4">
              <DownloadButton>Download Crown</DownloadButton>
              <Link className="button button-inverse" to="/news/crown-0-65">
                See Highlights
              </Link>
            </div>
          </section>
        </div>
      </Clamp>
    </div>
  )
}
