import React from "react"
import Layout from "../components/layout"
import Seo from "../components/seo"

export default function MDTemplate({ children }) {
  return (
    <Layout>
      <div className="markdown mb-4 mx-2 lg:mx-32 text-justify break-words">
        {children}
      </div>
    </Layout>
  )
}

export const Head = ({ pageContext }) => {
  const { title, noindex } = pageContext.frontmatter

  return (
    <Seo title={title}>
      {noindex && <meta name="robots" content="noindex, follow" />}
    </Seo>
  )
}
