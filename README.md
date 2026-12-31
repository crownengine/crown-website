# crown-website

![Website](https://img.shields.io/website?down_message=down&up_message=up&url=https%3A%2F%2Fcrownengine.org)

## Development

```shell
npm install
npm run develop
```

## Deploy

GitHub Actions publishes the site on pushes to `master`.

Run `bash ./deploy.sh` to build the site and commit it locally to `gh-pages`.
Add `--push` to publish.
