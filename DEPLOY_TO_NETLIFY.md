Netlify deployment

- Connect this repository to Netlify (Site > New site > Import from Git).
- Set the build command to `npm run build` and the publish directory to `dist`.
- For single-page routing, `_redirects` is included in the `public/` folder and `netlify.toml` is present at project root.

Optional (CLI deploy):

1. Install the Netlify CLI: `npm install -g netlify-cli`
2. Build the site: `npm run build`
3. Deploy: `netlify deploy --prod --dir=dist`

Environment variables: configure them in the Netlify site settings (Build & deploy > Environment).
