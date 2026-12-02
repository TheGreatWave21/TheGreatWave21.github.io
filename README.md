# Personal Website

This repository contains my personal static website, hosted with GitHub Pages:
https://thegreatwave21.github.io/

A single scrolling page in dark green: hero, About + focus areas, selected
work, what I'm currently exploring, and contact.

## Editing

- All text and links are plain HTML in `index.html` (one `<section>` each).
- Colours, fonts and sizes are the variables at the top of `style.css`.
- `script.js` only adds extras: header highlight, fade-in on scroll, card
  spotlight, hidden commands and a screensaver. The page works without it.
- The hero has a live double pendulum (`initPendulum` in `script.js`). It
  uses the real equations of motion, so lengths, masses, gravity and
  friction are constants at the top of that function.
- "Latest on GitHub" (`initActivity` in `script.js`) lists the most
  recently updated public repos. Add a repo name to `HIDE` to leave it out.
- "Chess on Lichess" (`initChess`) shows live Lichess ratings for `Schildie`.
- The ginger cat on the contact box opens **Schrödinger’s Cat** (`schrodinger` in
  `script.js`), a small quantum game: the cat is spread over three lanes and
  moves by the real Schrödinger equation. Typing `play` opens it too.
- `/barcona-systems/` and `/flow/` are separate project-page repos.
- After editing `style.css` or `script.js`, bump the `?v=` number on their
  links in `index.html` so browsers fetch the new version.

## Built with

- HTML
- CSS
- JS (vanilla, no build step)
- GitHub Pages
