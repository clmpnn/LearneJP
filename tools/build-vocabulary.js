// Makes the vocabulary questions for N4 to N1 from the dictionary of this site.
//
//     node tools/build-vocabulary.js
//
// Each question shows a word with its reading and asks for the meaning. The
// level of a word is the level of its hardest kanji. JMdict has no levels and
// no frequencies, so this is an estimate, and the site says so.
//
// The dictionary is JMdict (EDRDG, CC BY-SA 4.0), so these questions are under
// the same license.

const path = require('path');
const { readData, writeData } = require('./practice-file.js');

const ROOT = path.join(__dirname, '..');
global.window = {};
require(path.join(ROOT, 'js/dictionary-data.js'));
require(path.join(ROOT, 'js/kanji-data.js'));

const PER_LEVEL = 300;
const LEVELS = ['n5', 'n4', 'n3', 'n2', 'n1']; // from the easiest to the hardest

const levelOf = new Map();
LEVELS.forEach((level, i) => window.KANJI_DATA[level].forEach(k => levelOf.set(k.c, i)));

const isKanji = c => /[\u4e00-\u9fff]/.test(c);

/** The words of a meaning that matter when two meanings are compared. */
const SMALL = new Set(['a', 'an', 'the', 'to', 'of', 'in', 'on', 'at', 'for', 'be', 'is',
    'and', 'or', 'with', 'by', 'as', 'one', 'ones', 'someone', 'something', 'from', 'up', 'out']);
const wordsOf = text => text.toLowerCase().split(/[^a-z]+/)
    .filter(w => w && !SMALL.has(w))
    .map(w => w.replace(/(ing|ed|es|s|ly)$/, ''));

/** Every dictionary entry that makes a clear question, by level. */
function candidates() {
    const byLevel = LEVELS.map(() => []);
    for (const [kanjiForms, kanaForms, senses] of window.DICTIONARY_DATA) {
        const word = kanjiForms[0];
        const reading = kanaForms[0];
        if (!word || !word[1] || !reading || !reading[1] || kanaForms.length > 1) continue;

        const kanji = [...word[0]].filter(isKanji);
        if (!kanji.length || kanji.some(c => !levelOf.has(c))) continue;
        if (kanji.length === 1 && word[0].length === 1) continue;

        const meaning = senses[0][0];
        if (!/^[a-z][a-z' -]{2,28}$/.test(meaning)) continue;

        const level = Math.max(...kanji.map(c => levelOf.get(c)));
        const all = new Set(senses.flat().flatMap(wordsOf));
        byLevel[level].push({ word: word[0], reading: reading[0], meaning, all });
    }
    return byLevel;
}

/** Takes words from all over the list, so that they do not all start alike. */
function spread(list, count) {
    const step = list.length / count;
    return Array.from({ length: Math.min(count, list.length) }, (_, i) => list[Math.floor(i * Math.max(step, 1))]);
}

/** Three wrong meanings of the same kind that share no word with the right one. */
function wrongAnswers(entry, index, words) {
    const verb = entry.meaning.startsWith('to ');
    const found = [];
    for (let step = 1; step < words.length && found.length < 3; step++) {
        const other = words[(index + step * 37) % words.length];
        if (other === entry || other.meaning.startsWith('to ') !== verb) continue;
        if (wordsOf(other.meaning).some(w => entry.all.has(w))) continue;
        if (wordsOf(entry.meaning).some(w => other.all.has(w))) continue;
        if (found.some(f => f.meaning === other.meaning)) continue;
        found.push(other);
    }
    return found.map(f => f.meaning);
}

const data = readData();
candidates().forEach((list, i) => {
    if (i === 0) return; // N5 has questions with whole sentences
    const seen = new Set();
    const words = spread(list.filter(e => !seen.has(e.word) && seen.add(e.word)), PER_LEVEL);
    data[LEVELS[i]].vocabulary = words.map((entry, index) => {
        const choices = wrongAnswers(entry, index, words);
        const answer = index % 4; // the page shuffles them anyway
        choices.splice(answer, 0, entry.meaning);
        return { question: `「${entry.word}（${entry.reading}）」の いみは？`, choices, answer };
    }).filter(q => q.choices.length === 4);
    console.log(LEVELS[i], list.length, 'words fit,', data[LEVELS[i]].vocabulary.length, 'questions');
});
writeData(data);
