# Let'sGetTool – multilingual online tools

This is the first multilingual foundation for Let'sGetTool.

## Included
- Rebranded homepage: Let'sGetTool
- Language selector with 11 planned languages: German, English, Mandarin Chinese, Hindi, Spanish, Standard Arabic, French, Bengali, Portuguese, Indonesian and Urdu
- Translated homepage text and the three existing tools
- RTL layout direction for Arabic and Urdu
- Locale-aware number formatting
- Existing percentage, rule-of-three and length conversion calculators

## Files
- `index.html` – page structure
- `style.css` – layout and responsive styling
- `script.js` – translations and calculator logic

## Test locally
Open `index.html` in a browser. No build step is required.

## Deploy
Upload/replace these three files in the root of the existing GitHub repository. Cloudflare Pages should deploy automatically after the commit.

## Important next steps
- The translations are a first working draft and should be reviewed by native speakers before a public launch.
- Individual SEO pages, localized metadata, sitemap/hreflang links and translated legal pages are not implemented yet.
- The language switch currently translates the homepage and current calculators; it does not yet create separate indexable URLs for each language.
- The site still uses Google Fonts from an external source.
