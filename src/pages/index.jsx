import React from "react"
import Cta from "../components/cta"
import Features from "../components/features"
import Layout from "../components/layout"
import NewsList from "../components/news-list"
import Clamp from "../components/clamp.jsx"
import Seo from "../components/seo"
import { demos } from "../data/demos"
import editorImage from "../images/index/crown-editor.png"
import discordImage from "../images/index/discord.webp"
import manualImage from "../images/index/manual.webp"
import { graphql, Link } from "gatsby"
import { FaPlay, FaSquareRss } from "react-icons/fa6"

const description =
  "A high-performance, cross-platform game engine designed for fast iteration, creative freedom and complete control."

const resources = [
  {
    description: "Learn how to use Crown to build awesome games.",
    image: manualImage,
    action: "Start Learning",
    href: "https://docs.crownengine.org",
  },
  {
    description: "Share your work, get answers and receive feedback.",
    image: discordImage,
    action: "Join Now",
    href: "https://discord.gg/invite/CeXVWCT",
  },
]

export default function Home({ data }) {
  return (
    <Layout>
      <Cta description={description} />
      <Clamp>
        <section className="mb-16 px-4" aria-labelledby="latest-news">
          <h2 className="group mb-6 flex text-title font-bold text-ink">
            <Link id="latest-news" className="block" to="/news">
              Latest News
            </Link>
            <a
              className="pointer-events-none ml-2 flex items-center text-lead text-ink opacity-0 transition-opacity group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100"
              rel="noreferrer"
              target="_blank"
              href="https://www.crownengine.org/rss.xml"
              title="News RSS feed"
            >
              <FaSquareRss aria-label="News RSS feed" />
            </a>
          </h2>
          {/* Latest news card.*/}
          <div className="grid grid-cols-1 gap-6 flow-root lg:min-h-[402px] lg:grid-cols-4 lg:items-stretch">
            <div className="lg:col-span-3 lg:h-full">
              <NewsList
                edges={data.allMdx.edges}
                start={0}
                limit={1}
                variant="featured"
                excerptClassName="text-body"
                sectionClassName="h-full"
                listClassName="h-full"
                itemClassName="h-full"
                linkClassName="block h-full"
              />
            </div>

            {/* Older news cards. */}
            <div className="lg:col-span-1 lg:h-full">
              <NewsList
                edges={data.allMdx.edges}
                start={1}
                limit={3}
                variant="overlay"
                sectionClassName="lg:h-full"
                listClassName="flex flex-col gap-4 lg:h-full"
                itemClassName="max-lg:[&:nth-child(n+3)]:hidden lg:flex-none"
                linkClassName="block h-full"
              />
            </div>
          </div>
        </section>

        <section className="mb-16 px-4" aria-labelledby="learn-and-discuss">
          <h2 id="learn-and-discuss" className="mb-6 text-title font-bold text-ink">
            Learn and Discuss
          </h2>
          <div className="grid gap-6 md:grid-cols-2">
            {resources.map(({ description, image, action, href }) => (
              <article key={href} className="widget flex flex-col overflow-hidden">
                <div className="overflow-hidden">
                  <img
                    src={image}
                    alt=""
                    width={1200}
                    height={480}
                    className="w-full motion-safe:transition-transform motion-safe:hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col items-start p-6">
                  <p className="mb-5 text-lead text-ink">{description}</p>
                  <a
                    className="button button-primary mt-auto"
                    href={href}
                    rel="noreferrer"
                    target="_blank"
                  >
                    {action}
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="mb-16 px-4" aria-labelledby="playable-demos">
          <h2 id="playable-demos" className="mb-6 text-title font-bold text-ink">
            <Link to="/play">Demos</Link>
          </h2>
          <div className="grid gap-6 md:grid-cols-2">
            {demos.map(({ title, href, src, alt }) => (
              <a
                key={href}
                href={href}
                className="group relative block aspect-video overflow-hidden rounded-widget bg-deepest text-inverse"
                aria-label={`Play the ${title} demo in your browser`}
              >
                <img
                  src={src}
                  alt={alt}
                  loading="lazy"
                  className="h-full w-full object-cover motion-safe:transition-transform motion-safe:group-hover:scale-105"
                />
                <span className="absolute inset-0 m-auto flex size-16 items-center justify-center rounded-full border-2 border-inverse bg-deepest/40">
                  <FaPlay className="ml-1 size-7" aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>
        </section>

        <section className="mb-16 px-4" aria-labelledby="crown-foundation">
          <div className="widget flex flex-col gap-6 px-6 py-14 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex-1">
              <h2 id="crown-foundation" className="text-title font-bold text-ink">
                The Crown Foundation
              </h2>
              <p className="mt-2 max-w-4xl text-lead text-ink">
                We develop Crown Engine, publish ready-to-use releases, and maintain free resources
                that help people build awesome games.
              </p>
              <div className="mt-5 flex flex-wrap gap-4">
                <Link className="button button-primary" to="/about">
                  About the Foundation
                </Link>
                <Link className="button button-secondary" to="/fund">
                  Help our Mission
                </Link>
              </div>
            </div>
          </div>
        </section>
      </Clamp>
      <Features />
    </Layout>
  )
}

export const data = graphql`
  query {
    allMdx(
      filter: { frontmatter: { slug: { glob: "/news/*" } } }
      sort: { frontmatter: { date: DESC } }
    ) {
      edges {
        node {
          id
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
  }
`

export const Head = () => (
  <Seo
    title="A Game Engine Built for Fast Iteration"
    description={description}
    image={editorImage}
  />
)
