# LICH · Visual Research

[Academic homepage](https://lich226.github.io/) for work on video generation and world models. GitHub Pages publishes this static site from the root of `main`. There is no build step.

## Editing the page

- Edit the overview, projects and paper link in `index.html`. The public profile uses the name LICH. Keep GeoTrek limited to its public summary.
- The layout and color palette live in `assets/css/theme-luka.css`. Project and gallery styles live in `assets/css/projects.css`.
- The profile uses `assets/avatar.webp`. Project thumbnails in `assets/thumbnails/` are original AI-generated illustrations. They represent the project themes and are separate from the paper figures. Link previews use the site emblem.
- The gallery in `assets/js/results.js` loads each comparison only after a visitor opens **View results**. Files in the repository remain public.

## Preview and publish

Run `python3 -m http.server 8000 --bind 127.0.0.1` and open [the local preview](http://127.0.0.1:8000/). Check the changes with `git diff`, stage the intended files, commit, and run `git push origin main`. GitHub Pages deploys each push automatically.

## Credits

- Adapted from [Luka Homepage](https://github.com/wzsyyh/luka-homepage-template/tree/9aa7903d88671fae649d0d57b77a94e29b76e9d9). The navigation, sidebar, section layout, typography and theme switch come from the template. Its [MIT license](LUKA-LICENSE.md) is included.
- [Newsreader](https://fontsource.org/fonts/newsreader) and [Inter](https://fontsource.org/fonts/inter) use local Latin variable fonts. See the SIL Open Font Licenses for [Newsreader](assets/fonts/newsreader-OFL.txt) and [Inter](assets/fonts/inter-OFL.txt).
- The comparison images in `assets/textailor/` come from [Figure 7](https://arxiv.org/html/2609.39335v1#A1.F7) and [Figure 8](https://arxiv.org/html/2609.39335v1#A1.F8) of the [TexTailor preprint](https://arxiv.org/abs/2609.39335). The template license applies to the template code only.
