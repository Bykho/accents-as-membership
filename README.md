# Accents as Membership

Language-model agents that keep training on each other's messages develop group "accents", and the accents work as a membership check.

**Read it:** the paper is the page served from this repo by GitHub Pages (`index.html` renders `paper.md`).

## Layout

- `blog.html`: the short, blog-style version (Blog tab) with stepped animated figures.
- `paper.md`: the full paper (Paper tab). Edit this file and push; the page updates.
- `index.html`: page template (renders the Markdown, typesets the math).
- `assets/`: figures and videos.
- `sim.html`: the interactive toy model, embedded in Section 5.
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
