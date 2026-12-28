# Ruby Spa — Hostinger Static Hosting Deployment Guide

**Production Target:** `https://rubyspa.noorweb.in/`
**Deployment Package:** `RUBY-SPA-840-HOSTINGER-FINAL.zip` (packaged strictly from `./dist`)

## 1. Pre-Upload Verification Checklist
- 131 static HTML pages (130 indexable URLs + `/404.html`) generated in `./dist`.
- `./dist/assets/data/directory-index.json` (860 locations across all 36 States & Union Territories).
- Split XML sitemaps (`sitemap.xml`, `sitemap-pages.xml`, `sitemap-services.xml`, `sitemap-states.xml`, `sitemap-locations.xml`, `sitemap-blogs.xml`).
- Production `robots.txt` and Hostinger Apache `.htaccess` included at the root of `./dist`.

## 2. Hostinger hPanel Deployment Steps
1. Open Hostinger **hPanel -> Websites -> `rubyspa.noorweb.in` -> File Manager**.
2. Open `public_html` for the `rubyspa.noorweb.in` subdomain (ensure old single-page files are cleared or backed up).
3. Click **Upload -> File** and upload `RUBY-SPA-840-HOSTINGER-FINAL.zip`.
4. Right-click the ZIP inside `public_html` and choose **Extract** into `.` so `index.html`, `.htaccess`, `robots.txt`, `sitemap.xml`, `assets/`, `services/`, `service-areas/`, and `blog/` sit directly at the subdomain web root.
5. Delete the uploaded `.zip` file from `public_html` once extracted cleanly.

## 3. Post-Deploy Verification
1. Visit `https://rubyspa.noorweb.in/` and verify HTTPS + non-www redirect in browser DevTools.
2. Check `https://rubyspa.noorweb.in/sitemap.xml` and `https://rubyspa.noorweb.in/robots.txt` return HTTP 200.
3. Paste `https://rubyspa.noorweb.in/` into a WhatsApp chat and verify the `ruby-spa-social-preview.jpg` (1200×630) preview card loads properly.
4. Submit `https://rubyspa.noorweb.in/sitemap.xml` in **Google Search Console** under Sitemaps.

## 4. Rollback Plan
- Original single-page v1 website is preserved intact in repository backup `_backup/v1-single-page/` and git tag `v1-single-page`.
