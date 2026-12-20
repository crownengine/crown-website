# crown-website

![Website](https://img.shields.io/website?down_message=down&up_message=up&url=https%3A%2F%2Fcrownengine.org)

## 🚀 Get up and running

1. **Install project dependencies.**

```shell
npm install
```

2. **Start the development server.**

```shell
npm run develop
```

## Deploy

`bash ./deploy.sh` builds the site and commits the contents of `public/` to a local
`gh-pages` branch in a temporary worktree. Your source checkout stays on its current branch.
Use `bash ./deploy.sh --push` to publish. GitHub Actions runs this on pushes to `master`.

### IndexNow

After a successful push, `deploy.sh` waits for the new commit to appear at
`/deployment.txt`, then submits added, updated and removed sitemap URLs in one
IndexNow request. It uses `curl`, `jq` and the existing key in `static/<key>.txt`.
IndexNow failures produce a warning and leave the deployment intact.
