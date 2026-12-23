cookbook.nodered.org
====================

The Node-RED Cookbook has moved to **[nodered.org/cookbook](https://nodered.org/cookbook/)**.

Its recipes are now part of the main website. To suggest or fix a recipe, use
the [node-red.github.io](https://github.com/node-red/node-red.github.io)
repository: see its README, and the
[guide to contributing a recipe](https://nodered.org/cookbook/contributing).

This repository now only serves `cookbook.nodered.org`, so that old links keep
working. Every page that was published here is a redirect to its new address:

- `_layouts/redirect.html` is the redirect page. GitHub Pages can't send HTTP
  redirects, so it uses an immediate meta refresh, a canonical link and
  `noindex`, and a script that keeps any `#hash`.
- Each old page (`basic/trigger-on-start.md`, ...) is front matter only,
  giving its new address in `redirect_to`. Jekyll builds it at the old path,
  so the address works with and without `.html`.
- `404.html` sends any other address to the Cookbook's index page.
- `images/` keeps the old screenshots, which other sites may link to directly.
