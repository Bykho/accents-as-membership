# Accents as Membership

Language-model agents that keep training on each other's messages develop group "accents", and the accents work as a membership check.

**Read it:** GitHub Pages serves `index.html` (the blog version); the full paper is `paper.html`, which renders `paper.md`.

## Layout

- `index.html`: the blog version (landing page) with stepped animated figures.
- `paper.md`: the full paper, shown at `paper.html` and linked from the end of the blog. Edit this file and push; the page updates.
- `paper.html`: page template for the paper (renders the Markdown, typesets the math).
- `assets/`: figures and videos.
- `sim.html`: the interactive toy model, embedded in the blog and the paper.
- `code/`: the two Manim scenes behind the videos.

## Preview locally

```
python3 -m http.server 8000
```

then open http://localhost:8000.

## Code notes

The experiment code will be released separately. The videos are illustrative and were rendered with Manim Community (tested with 0.22):

```
manim --resolution 1280,720 --frame_rate 30 code/video_gif.py Swarm
manim --resolution 1280,720 --frame_rate 30 code/video_theory.py Theory
```
