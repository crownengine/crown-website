exports.onCreateWebpackConfig = ({ actions }) => {
  actions.setWebpackConfig({
    module: {
      rules: [{ test: /\.html$/i, type: "asset/source" }],
    },
  })
}

exports.createPages = async ({ actions, graphql, reporter }) => {
  const { createPage } = actions
  const { data, errors } = await graphql(`
    {
      allMdx(sort: { frontmatter: { date: DESC } }) {
        nodes {
          id
          frontmatter {
            slug
            title
          }
          internal {
            contentFilePath
          }
        }
      }
    }
  `)

  if (errors) {
    reporter.panicOnBuild(`Error querying pages.`, errors)
    return
  }

  const markdownTemplate = require.resolve(`./src/templates/markdown.jsx`)
  const newsTemplate = require.resolve(`./src/templates/news.jsx`)
  const news = []

  for (const node of data.allMdx.nodes) {
    if (node.frontmatter.slug.startsWith("/news/")) {
      news.push(node)
    } else {
      createPage({
        path: node.frontmatter.slug,
        component: `${markdownTemplate}?__contentFilePath=${node.internal.contentFilePath}`,
      })
    }
  }

  news.forEach((node, index) => {
    createPage({
      path: node.frontmatter.slug,
      component: `${newsTemplate}?__contentFilePath=${node.internal.contentFilePath}`,
      context: {
        id: node.id,
        prev: news[index + 1] || null,
        next: news[index - 1] || null,
      },
    })
  })
}
