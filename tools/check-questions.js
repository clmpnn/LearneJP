// Checks the practice questions. GitHub runs this before every release.
//
//     node tools/check-questions.js
//
// It was written after a visitor of the N3 grammar quiz could get the same
// question fifteen times, and after a vocabulary question marked a right answer
// as wrong, because two of its choices fitted.

const fs = require('fs');
const path = require('path');
const { readData, JSON_FILE } = require('./practice-file.js');

const ROOT = path.join(__dirname, '..');
const data = readData();
const problems = [];
let checked = 0;

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const textOf = q => (q.passage || '') + '\n' + q.question;
const rightAnswer = q => q.choices[q.answer];

for (const [level, sections] of Object.entries(data)) {
    for (const [section, questions] of Object.entries(sections)) {
        const answers = new Map(); // text of a question -> every right answer it has
        for (const q of questions) {
            if (!answers.has(textOf(q))) answers.set(textOf(q), []);
            answers.get(textOf(q)).push(rightAnswer(q));
        }
        questions.forEach((q, i) => {
            const say = what => problems.push(`${level} ${section} ${i + 1}: ${what} (${q.question.slice(0, 30)})`);
            checked++;
            if (new Set(q.choices).size !== 4) say('needs four different choices');
            if (!rightAnswer(q)) say('has no right answer');
            const accepted = answers.get(textOf(q));
            if (accepted.filter(a => a === rightAnswer(q)).length > 1) say('is there twice');
            if (q.choices.some(c => c !== rightAnswer(q) && accepted.includes(c))) say('has two right answers');
            for (const file of [q.audio, q.image]) {
                if (file && file.startsWith('../') && !fs.existsSync(path.join(ROOT, 'html', file))) say(`misses ${file}`);
            }
        });
    }
}

if (!same(data, JSON.parse(fs.readFileSync(JSON_FILE, 'utf8')))) {
    problems.push('practice-data.json and js/practice-data.js are not the same');
}

const home = fs.readFileSync(path.join(ROOT, 'html/index.html'), 'utf8');
if (!home.includes(`${checked.toLocaleString('en')} questions`)) {
    problems.push(`the home page does not say ${checked.toLocaleString('en')} questions`);
}

problems.slice(0, 20).forEach(p => console.log('  ' + p));
console.log(`${checked.toLocaleString('en')} questions, ${problems.length.toLocaleString('en')} problems`);
process.exit(problems.length ? 1 : 0);
