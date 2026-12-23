# rh

Reader's notes on the two claimed proofs of the generalized Riemann Hypothesis released on
2026-11-20, and (Part V) a survey of all the 2026 AI-assisted claims on RH, Birch and
Swinnerton-Dyer and Navier–Stokes. None has been accepted; nothing here says any is correct.

- **Alpöge with Claude**: a Lean 4 formalization, mirrored at
  [Deicyde/riemann-hypothesis](https://github.com/Deicyde/riemann-hypothesis).
- **Masullo, "The Music of the Primes"**: a 940-page paper, announced on
  [Ravi Vakil's blog](https://math216.wordpress.com/2026/11/20/hurried-announcement-alessandro-masullo-grh/).

## Read them

- Alpöge atlas: https://claude.ai/artifact/EXZ48NEk5WTGjSKZecH5kE
- Masullo atlas: https://claude.ai/artifact/3pviwieZgDKQsfZ3gVGHxg
- GitHub Pages build of both: https://rlankenau.github.io/rh/

## Layout

| Path | What |
|---|---|
| `atlas/alpoge.html` | The Alpöge atlas, as an HTML fragment (the form the Claude artifact publisher takes). The site wraps it as that part's map page. |
| `atlas/masullo.html` | Source of the Masullo atlas artifact only. On the site the Masullo map is an ordinary chapter, `site/chapters/masullo.html`; edit that one. |
| `site/index.html` | Landing page. |
| `build.py` | Builds the chapters and the Alpöge fragment into pages under `docs/`, which GitHub Pages serves. |
| `notes/masullo-gaps.md` | Unfinished parts of Masullo's paper found by text scan. |
| `tools/pdftext.swift` | Extracts text from a PDF with macOS PDFKit. |
| `tools/gapscan.py` | Produces the gap notes from the extracted text. |
| `tools/outline.py` | Produces `notes/masullo-outline.md`: every numbered section of the paper with its page, ticked when the site has a page for it. |
| `lean/` | Small Lean 4 statements and proofs of pieces of the arguments (Lean 4.29.0, Mathlib v4.29.0). |

The papers themselves are not stored here.

## Updating

```sh
python3 build.py && git add -A && git commit -m "..." && git push   # Pages serves docs/ on main
cd lean && lake exe cache get && lake build                          # Lean
```

## Companion site

https://rlankenau.github.io/rh/ is laid out like a textbook companion: shared background chapters,
then one chapter per step of each proof, each with interactive labs computed in the browser.

- `site/chapters/<slug>.html` — chapter bodies; add a chapter by writing one and listing it in `PARTS` in `build.py` (Part I fundamentals, Part II Masullo's argument for ζ, Part III Masullo's paper section by section, Part IV Alpöge, Part V the 2026 Millennium survey, chapters `mil-*.html`; Part VI the slow path through the RH ideas of chapter `mil-rh`, one idea per chapter, chapters `rh-*.html`). A chapter can be split into section pages by giving it a third element in `PARTS`, a list of `(slug, title)`; the contents rail shows a chapter's sections only while the reader is inside it, and always lists the headings (`<h2>`) of the page being read. In Part III a chapter is a chapter of the paper (`c1.html`, which lists its sections where it says `@@sections@@`) and each section page covers one numbered section and is named `s<chapter>-<section>.html` (`s1-1.html` is §1.1). Chapter numbers are assigned by the build: write `@@n@@` for the chapter's own number and `@@ch:slug@@` for another chapter's. Each chapter ends with a `<div class="ex">` of exercises with solutions in `<details>`; each chapter also has a three-question `<ol class="quiz">` ("Check your understanding": why/what-if questions, not recall), and each part ends with a `quiz-N.html` (`<ol class="quiz">`, see `site/assets/quiz.js`)
- `site/assets/practice.js` — practice problems with typed answers: a `<div class="practice">` with `data-v` slots and `<span class="ans" data-k="…">` blanks in the chapter, and one `Practice.add(id, generator)` per problem in its script; the generator picks fresh numbers and returns the answers, a hint and the worked solution (see the top of the file, and `continuing-zeta.html` for five examples)
- `site/assets/lab.js` — shared numerics (primes, ψ, li, ζ, zeros) and the plot/slider helpers, and the shared components: `Lab.plot` (line plots with a tooltip), `Lab.bind` (sliders and selects to a redraw), `Lab.plane` (grid, arrows, lines and shapes in the plane), `Lab.play` (a Play button for a slider), `Lab.mx` (a matrix as HTML), `Lab.num` and `Lab.put` (number formatting and readouts). Use these in a chapter script rather than writing a local copy, and move a helper here when a second chapter needs it. In markup, `<span class="mx">` is a matrix whose entries a script fills in, and a `data-show="key"` cell in a practice box mirrors the answer typed for that key
- `site/assets/site.css` — shared styles
- `python3 build.py` writes everything to `docs/`, which GitHub Pages serves
- Formulas: write `$$…$$` (display) or `\(…\)` (inline) LaTeX in a chapter; `build.py` renders them to static HTML with KaTeX at build time (run `npm install` once; no JavaScript is shipped for math). Short inline symbols stay as plain HTML italics
- Comments: `site/assets/comments.js` turns a text selection (or the button at the foot of a page) into a prefilled GitHub issue titled `[slug] …`, and lists each page's open issues. Pages show "needs review" until their slug is in `site/reviewed.json`
- `site/glossary.json` — plain-language glossary (terms and people, with Wikipedia links); `build.py` links the first use of each term per chapter as a pop-up and writes the Glossary page
