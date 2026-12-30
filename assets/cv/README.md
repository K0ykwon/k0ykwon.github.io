# Youngkwon Ko — CV

Edit `youngkwon-ko-cv.tex` and compile twice with XeLaTeX to refresh the page count.

```sh
xelatex youngkwon-ko-cv.tex
xelatex youngkwon-ko-cv.tex
```

The two-page English CV uses a warm paper background, charcoal text, thin rules and serif headings. TeX Gyre Heros and Pagella are preferred, with Latin Modern Sans and URW P052 or Latin Modern Roman as fallbacks.

The first page groups research by publication status. Each title links to the corresponding portfolio page. Keep author order, venue and status in sync with Research. The second page contains experience, awards and technical skills.

Update the dates and download URLs in `manifest.js` and the PDF link in the About section of `index.html` when changing the CV. Verify both pages and each research link before publishing. Keep build logs and auxiliary files out of the repository.
