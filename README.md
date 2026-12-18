# Let'sGetTool – multilingual online tools

This is the first multilingual foundation for Let'sGetTool.

## Included
- Rebranded homepage: Let'sGetTool
- Language selector with 11 planned languages: German, English, Mandarin Chinese, Hindi, Spanish, Standard Arabic, French, Bengali, Portuguese, Indonesian and Urdu
- Translated homepage text and the YouTube creator homepage
- RTL layout direction for Arabic and Urdu
- English is the default homepage language
- YouTube Thumbnail Batch Creator, Shorts Cover Creator and Channel Profile Picture Maker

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


## New: YouTube Thumbnail Batch Creator
Open `youtube-thumbnail-batch.html` to create up to 100 thumbnails in one batch.
- Upload up to 100 JPG, PNG or WebP images.
- Import CSV or Excel (.xlsx/.xls) title lists.
- Use a `title` or `titel` column; optionally add `filename` or `dateiname` to match titles to exact images. Otherwise rows are applied in upload order.
- Set shared text style, position, numbering and image fit/crop behavior.
- Export all outputs as a ZIP of PNG files.
- Image processing happens in the browser. SheetJS and JSZip are loaded from jsDelivr CDN.


## YouTube creator direction
English-first YouTube creator toolkit with YouTube-inspired charcoal/red styling. New tools: Shorts Cover Creator (9:16 PNG export) and Channel Profile Picture Maker (circle crop, border, brightness, contrast, saturation, hue and gamma; transparent PNG export).
