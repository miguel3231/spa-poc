# Loa Teatro

A Spanish-language single-page promotional site for a local theater troupe. Loa Teatro Con Causa is the section for merchandise and raffles. The site uses HTML, CSS and native JavaScript modules. All artwork is drawn with HTML and CSS.

## Preview

Run `python3 -m http.server 8000` from the repository root and open `http://localhost:8000`.

## Update the content

Edit `content.js` before launch:

| Section | Fields |
| --- | --- |
| Cartelera | `title`, `category`. Optional fields include `date` (YYYY-MM-DD), `endDate` (the final day of a multi-day event), `time` (HH:MM), `venue`, `description`, and `url` for event information. Leave the date blank to show “Fecha por anunciar.” Choose `curtain`, `improv`, or `stories` for `poster`. |
| Videos | Add an object such as `{ title: 'Ensayo general', youtubeId: 'YOUR_ID' }`. Use the eleven-character ID of an embeddable YouTube video. |
| Mercancía | `title`, `description`, optional `meta` for price or availability, and `url` for an external order page. |
| Rifas | `title`, `description`, optional `meta` for the drawing date, and `url` for external rules and participation. |
| Redes | Add official HTTPS profile URLs for Instagram, Facebook, and TikTok. |

The site promotes the troupe. Orders and raffle participation take place on the linked external pages. Remove the items marked `demo: true` or replace them with confirmed content. Blank links and empty sections display a pending state.

Set `carouselOrder` on an event or raffle in `content.js` to control its position in the carousel. Lower numbers appear first, followed by entries without a number. Set `hideFromCarousel: true` to keep an entry in its section while omitting it from the carousel.

## Publish on GitHub Pages

Push the files to a public GitHub repository. In **Settings → Pages**, choose **Deploy from a branch**, the `main` branch, and `/(root)`. GitHub displays the live URL when deployment completes. Relative paths support the project's `/<repository>/` URL without configuration.

[GitHub Pages publishing instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
