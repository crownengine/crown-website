import { graphql, useStaticQuery } from "gatsby"
import React from "react"
import SubMenu from "./sub-menu"

export default function AboutMenu() {
  const data = useStaticQuery(graphql`
    query {
      site {
        siteMetadata {
          about_menu {
            label
            link
          }
        }
      }
    }
  `)

  return (
    <SubMenu
      id="foundation-navigation"
      label="Foundation navigation"
      items={data.site.siteMetadata.about_menu}
    />
  )
}
