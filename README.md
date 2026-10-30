# majidfarooq.info — academic research website

A complete static multi-page academic website inspired by the **editorial, research-forward approach** of gowharmeraj.com, with an original design, copy and information architecture for Dr. Majid Farooq. Prepared 30 October 2026.

## What's included

- `index.html` — editorial homepage, professional photograph, research overview, mapped locations, selected papers
- `about.html` — academic biography, experience, education, honors
- `research.html` — six research areas and methods
- `projects.html` — selection of climate, GIS and environmental projects
- `atlas.html` — interactive research geography and downloadable Google Earth KML
- `publications.html` — searchable/filterable archive; BibTeX; DOI/search links; public ORCID integration
- `notes.html` — blog landing page, with three editable starter explainers in `note-*.html`
- `contact.html` — email, office affiliation, academic profiles
- `credits.html` — source and data provenance
- `assets/` — shared CSS/JS, bibliography, maps, photographs, public CV
- `CNAME`, `.nojekyll`, `sitemap.xml`, `robots.txt` — GitHub Pages + indexing support

**No backend, subscription, API key, Node installation or build step.** Photographs and CV are stored locally, not hot-linked. Browser loads external Google Fonts optionally; fallback fonts work without connection. A public ORCID request may be made when visitors open the publications page, but the static CV-derived archive remains usable if ORCID is unavailable.

### Publication library

The archive contains **82 distinct records from the supplied CV**: 55 unique journal items, 6 conference papers, 12 book chapters and 9 books/edited works. Three repeated journal entries are consolidated. Data is in `assets/works.js`. The 82 count is *not* a real-time Scopus or Scholar total. ORCID fetches public work groups from `https://pub.orcid.org/v3.0/0000-0002-7813-3474/works` and de-duplicates by normalized title when accessible. Journal metadata is incomplete for some CV entries, so DOI/PDF is not invented; a title search link is shown when there is no verified DOI. BibTeX is an editable starting citation and should be verified against the publisher before publication.

### Research atlas

A real Natural Earth-derived world outline is bundled locally as `assets/world.svg`. Reference points and their textual descriptions are in `assets/locations.js`, and a downloadable `assets/research-locations.kml` is provided. **Map markers are illustrative geographical reference points, not sampled coordinates or study footprints.**

## Preview

For a quick preview double-click `index.html` on your computer. Use `http://localhost` or a real hosted URL to test ORCID (the browser may block a request made from `file://`). If Python is installed, start a local server from the extracted directory:

```bash
python -m http.server 8000
```

Open `http://localhost:8000/`.

## Deploy on GitHub Pages + GoDaddy domain `majidfarooq.info`

1. Sign in to GitHub and create a **public** repository, e.g. `majidfarooq-website`.
2. Upload all website files **in the repository root**, keeping the `assets` directory intact. The root must contain `index.html`, `CNAME`, `.nojekyll`, and all `.html` pages.
3. Open **Settings → Pages**. Set **Source: Deploy from a branch**, **Branch: main**, **Folder: /(root)**, and **Save**.
4. In **Settings → Pages → Custom domain**, enter **`majidfarooq.info`** and save. The included `CNAME` file already contains that domain. Keep the same custom-domain value in GitHub Pages settings.
5. In GoDaddy → My Domains → `majidfarooq.info` → **DNS → Manage DNS**, set the following *apex* A records for `@`:

| Type | Name | Data |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |

6. For the **`www`** subdomain, add/edit a CNAME record named `www` pointing to `YOUR-GITHUB-USERNAME.github.io` (replace username; do **not** append your repository name). Remove only conflicting `@` A and `www` CNAME records used by an old website. **Do not delete MX, SPF, DKIM, DMARC or email-related TXT records.** If GoDaddy is not your authoritative DNS host, edit DNS at the actual nameserver provider instead.
7. After DNS validation and certificate issuance, enable **Enforce HTTPS** under GitHub Pages. Confirm both `https://majidfarooq.info` and `https://www.majidfarooq.info` work and redirect consistently. DNS may take up to 48 hours.

Official GitHub documentation: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site

## Deploy on Vercel instead

1. Import the GitHub repository to https://vercel.com/new.
2. Choose **Other** / no framework, leave build command unset, publish the repository root as a static site.
3. Go to Vercel project **Settings → Domains** and add `majidfarooq.info` (and `www.majidfarooq.info` if desired).
4. Use the **specific DNS records Vercel shows in your project** in GoDaddy; remove conflicting old GitHub Pages website A/CNAME records if switching. Keep mail-related DNS intact.

## Customize and maintain

- **Bio / project copy / headings:** Edit their respective `.html` files using VS Code.
- **Style and layout:** Edit `assets/style.css` (colors are declared at the top as CSS custom properties).
- **Navigation, ORCID, map and archive interactions:** `assets/site.js`.
- **Add a publication:** add one object to the array in `assets/works.js`, retaining `id`, `type` (`journal`, `conference`, `book`, `chapter`, `preprint`), `year`, `title`, `authors`, `venue`, optional `doi` and `pdf`.
- **Academic notes:** Edit `notes.html` and corresponding `note-*.html` article files; create additional articles by copying an existing one and linking to it.
- **Research atlas:** `assets/locations.js` contains reference-point data; if you edit locations, update `research-locations.kml` accordingly.
- **Portraits:** Replace `assets/majid-formal.webp` or `assets/majid-outdoor.webp` with optimized photos retaining their filenames.
- **CV:** Update the *public* PDF `assets/Majid_Farooq_Public_CV.pdf`. Never upload a CV containing home address, date of birth or private referees' contacts if you do not want them public.
- **Profile links and email:** Search in `.html` for the current ORCID, Google Scholar, LinkedIn and government email URLs and update as required. ResearchGate was not linked because no verified public URL was supplied.
- **Metadata and custom domain:** Update canonical and OG URL values and `CNAME` if changing the website domain.

### Notes on privacy and accuracy

This is a personal academic website, **not an official government portal**. Professional details are based on the user-supplied CV and may require updates as roles change. Google Scholar provides no supported public anonymous client API for reliable live citation totals; citation metrics are deliberately not fabricated. The public CV was previously prepared with residential and referee-private details removed. The notes are original general-audience explainers, not reported findings of new studies. The world map is generated from Natural Earth low-resolution public-domain data.

© Dr. Majid Farooq. Original site design and structure for `majidfarooq.info`.
