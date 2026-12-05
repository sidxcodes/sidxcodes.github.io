# Siddharth Bhat's portfolio

https://sidxcodes.github.io — static HTML, CSS and JavaScript, no build step.

An editorial "workshop" design: cream paper, navy ink, copper accents, Bodoni Moda and Jost.
Every project is a blueprint with a machine drawn in code, and a circuit trace builds down the page as you scroll.

- `index.html`: hero, the Abdul Kalam quote, the 20-second version, projects, skills, story, "I discover", contact
- `js/content.js`: all project text, links and skills in one place (add a project here)
- `js/emblem.js`: draws each project's gear machine as SVG
- `js/main.js`: blueprints, project dialog, skills, scroll trace, the connect-the-dots canvas
- `assets/work/`: project screenshots (1100 px JPEGs)
- `assets/fonts/`: self-hosted Bodoni Moda, Jost and Pinyon Script (SIL Open Font License, licences included)
- `assets/Siddharth-Bhat-Resume.pdf`: downloadable resume

A spot for the twin AI is marked in `index.html`, between the projects and the skills.

## Run locally

```bash
python -m http.server 5520
```

Then open http://localhost:5520.

When you change CSS or JS, bump the `?v=` number in `index.html` and in the imports at the top of `js/main.js`.

## Siu, my twin AI

The "Meet Siu" section runs [Siu](https://github.com/sidxcodes/Siu) right in the page, with no server: `js/siu/` is Siu's engine and knowledge, and `js/siu-chat.js` is the chat. After changing Siu, copy the new engine in with:

```bash
node tools/sync-siu.mjs
```
