# LICH · Visual Research

[Academic homepage](https://lich226.github.io/) for work on video generation and world models. GitHub Pages publishes this static site from the root of `main`. There is no build step.

## Editing the page

- Edit the overview, projects and paper link in `index.html`. The public profile uses the name LICH. Keep GeoTrek limited to its public summary.
- Edit the [GeoTrek preview](https://lich226.github.io/geotrek/) in `geotrek/index.html`. It shares the homepage theme. Its viewer moves a frame across one original AI-generated illustration, `geotrek/canyon.webp`. Keep paper files, figures and technical details out of this repository.
- The layout and color palette live in `assets/css/theme-luka.css`. Project styles live in `assets/css/projects.css`.
- The profile uses `assets/avatar.webp`. Project thumbnails in `assets/thumbnails/` are original AI-generated illustrations. The **Paper** link opens the [TexTailor preprint](https://arxiv.org/abs/2609.39335). Link previews use the site emblem.

## Preview and publish

Run `python3 -m http.server 8000 --bind 127.0.0.1` and open [the local preview](http://127.0.0.1:8000/). Check the changes with `git diff`, stage the intended files, commit, and run `git push origin main`. GitHub Pages deploys each push automatically.

## Credits

- Adapted from [Luka Homepage](https://github.com/wzsyyh/luka-homepage-template/tree/9aa7903d88671fae649d0d57b77a94e29b76e9d9). The navigation, sidebar, section layout, typography and theme switch come from the template. Its [MIT license](LUKA-LICENSE.md) is included.
- [Newsreader](https://fontsource.org/fonts/newsreader) and [Inter](https://fontsource.org/fonts/inter) use local Latin variable fonts. See the SIL Open Font Licenses for [Newsreader](assets/fonts/newsreader-OFL.txt) and [Inter](assets/fonts/inter-OFL.txt).
