import { graphql, useStaticQuery } from "gatsby"
import React from "react"
import SubMenu from "./sub-menu"

export default function DownloadMenu() {
  const data = useStaticQuery(graphql`
    query {
      site {
        siteMetadata {
          download_menu {
            label
            link
          }
        }
      }
    }
  `)

  return (
    <SubMenu
      id="download-navigation"
      label="Download navigation"
      items={data.site.siteMetadata.download_menu}
    />
  )
}
