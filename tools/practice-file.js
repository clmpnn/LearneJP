// Reads and writes the practice questions. They are stored twice on purpose:
// js/practice-data.js also works from disk, and practice-data.json is what the
// pages fetch when that script is missing.

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SCRIPT = path.join(ROOT, 'js/practice-data.js');
const JSON_FILE = path.join(ROOT, 'practice-data.json');
const START = 'window.PRACTICE_DATA = ';

function readData() {
    const text = fs.readFileSync(SCRIPT, 'utf8');
    return JSON.parse(text.slice(text.indexOf(START) + START.length).replace(/;\s*$/, ''));
}

function writeData(data) {
    const text = fs.readFileSync(SCRIPT, 'utf8');
    const json = JSON.stringify(data, null, 2);
    fs.writeFileSync(SCRIPT, text.slice(0, text.indexOf(START)) + START + json + ';\n');
    fs.writeFileSync(JSON_FILE, json + '\n');
}

module.exports = { readData, writeData, JSON_FILE };
