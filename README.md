# Visual Research

[Live site](https://lich226.github.io/) for projects in video generation and world models.

## Editing

- Edit the research overview and project descriptions in `index.html`.
- Adjust the layout and colors in `style.css`.
- The theme switch, point surface, and comparison gallery live in `research.js`.
- The garment images and frame sequences in `assets/textailor/` come from [Figure 7](https://arxiv.org/html/2609.39335v1#A1.F7) and [Figure 8](https://arxiv.org/html/2609.39335v1#A1.F8) of the TexTailor preprint. The landscape is an illustration.

## Preview and publish

Run `python3 -m http.server 8000 --bind 127.0.0.1` from the repository root, then open <http://127.0.0.1:8000/>. No build step is required.

GitHub Pages serves the root of `main`. Check the staged files before pushing. Everything committed to this repository is public.
