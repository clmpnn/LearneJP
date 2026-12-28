# LearneJP

[![Check and publish](https://github.com/clmpnn/LearneJP/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/clmpnn/LearneJP/actions/workflows/deploy-pages.yml)

A free study site for Japanese and the JLPT, from the first hiragana to N1. It runs
in the browser, with no account and nothing to install.

**Open it:** https://clmpnn.github.io/LearneJP/

![The dictionary takes a sentence apart. Every word has its reading below it, and a second line shows the literal meaning with the role of each particle.](screenshots/sentence.png)

## What it does

- Leads through 60 stages with 237 lessons, and brings questions back when you are
  about to forget them
- Takes a sentence apart, with the reading and the meaning of every word
- Shows the stroke order of 2,560 characters, and lets you trace them
- Looks up 22,620 common words
- Shows all kana, and 2,383 kanji with readings and meanings
- Explains keigo, the polite forms
- Asks 4,664 practice questions for N5 to N1. The ones you miss come back sooner
- Reads short texts aloud with the Japanese voice of your browser, for listening
- Lets you add your own questions

## How it is built

- Plain JavaScript, HTML and CSS, with no framework and no build step
- The dictionary, the kanji and the strokes come from open data: JMdict, KANJIDIC2 and
  KanjiVG
- Japanese is written without spaces. So `js/sentence.js` looks for the cut that explains
  the whole line with the fewest and best known words, and turns each verb back into its
  dictionary form
- GitHub checks every practice question before each release: four different choices,
  one right answer, and nothing twice

If you have two minutes, these show the project best:

- [How a sentence is taken apart](js/sentence.js)
- [What is checked in the questions](tools/check-questions.js)
- [How the vocabulary questions are made](tools/build-vocabulary.js)

Known limits are in [the notes](docs/NOTES.md), such as three sentences that it still
reads wrong.

## Run it on your machine

    git clone https://github.com/clmpnn/LearneJP.git
    cd LearneJP
    python -m http.server 8000

Then open http://localhost:8000.

## Run the checks

    node tools/check-questions.js
    node tools/check-links.js

## License

The code is GPL-3.0-or-later, see [LICENSE](LICENSE). The dictionary, the kanji and the
stroke data keep their own licenses: JMdict and KANJIDIC2 are © EDRDG (CC BY-SA 4.0),
and KanjiVG is © Ulrich Apel (CC BY-SA 3.0). The vocabulary questions for N4 to N1 are
made from JMdict and share its license.
