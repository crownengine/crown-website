import { graphql, useStaticQuery } from "gatsby"
import { GatsbyImage } from "gatsby-plugin-image"
import React, { useEffect, useState } from "react"
import slides from "../data/carousel.json"

// Keep one order for the lifetime of the page, including Gatsby navigations.
const shuffled = [...slides]
if (typeof window !== "undefined") {
  for (let i = shuffled.length - 1; i > 0; --i) {
    const j = Math.floor(Math.random() * (i + 1))
    const slide = shuffled[i]
    shuffled[i] = shuffled[j]
    shuffled[j] = slide
  }
}

export default function Carousel() {
  const { allFile } = useStaticQuery(graphql`
    query {
      allFile(
        filter: { sourceInstanceName: { eq: "images" }, relativeDirectory: { eq: "index" } }
      ) {
        nodes {
          base
          childImageSharp {
            gatsbyImageData(
              layout: FULL_WIDTH
              quality: 90
              formats: [AUTO, WEBP]
              placeholder: DOMINANT_COLOR
            )
          }
        }
      }
    }
  `)
  const [sequence, setSequence] = useState(slides)
  const [step, setStep] = useState(0)
  useEffect(() => setSequence(shuffled), [])

  if (!sequence.length) return null
  const index = step % sequence.length
  const { title, author, href } = sequence[index]

  return (
    <section
      className="carousel absolute inset-0 isolate"
      data-ready={sequence === shuffled || sequence.length === 1}
      aria-label="Featured projects"
      aria-roledescription="carousel"
    >
      <div className={step ? "carousel-crossfade" : ""}>
        {sequence.map(({ image, alt, position }, i) => {
          const file = allFile.nodes.find(node => node.base === image)
          if (!file?.childImageSharp) throw new Error(`Missing carousel image: ${image}`)

          return (
            <div
              key={image}
              className={`absolute inset-0 ${sequence.length > 1 ? "carousel-slide" : ""}`}
              aria-hidden={i !== index}
              onAnimationEnd={() => setStep(step + 1)}
            >
              <GatsbyImage
                className="h-full w-full"
                image={file.childImageSharp.gatsbyImageData}
                alt={alt}
                objectPosition={position}
                loading={i === 0 ? "eager" : "lazy"}
                fetchPriority={i === 0 ? "high" : "low"}
              />
            </div>
          )
        })}
      </div>
      <a
        className="absolute bottom-4 right-4 z-10 max-w-[calc(100%-2rem)] rounded-widget bg-button-white/75 px-2 py-1 text-small font-semibold leading-tight text-cool-horizon-800 line-clamp-2"
        href={href}
        target="_blank"
        rel="noreferrer"
      >
        <span className="text-deepest">{title}</span> | {author}
      </a>
    </section>
  )
}
