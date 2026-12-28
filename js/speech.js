// LearneJP — a Japanese (JLPT) study app for writing practice, quizzes, and dictionary lookup
// Copyright (C) 2026  Claudia Mithesa Peranginangin
//
// This program is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// This program is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with this program.  If not, see <https://www.gnu.org/licenses/>.
//
// Contact: clmpnn@gmail.com · https://github.com/clmpnn

// Reads Japanese aloud with the best Japanese voice of this browser (Web Speech
// API). Neural voices ("Google 日本語", Microsoft "…Natural") sound the most
// accurate, so they come first, then the system voices, then any other one. No
// recordings are needed, and voices on the computer also work offline.

const speech = window.speechSynthesis || null;
let jpVoice = null;

function pickJapaneseVoice() {
    if (!speech) return null;
    const japanese = speech.getVoices().filter(v => (v.lang || '').toLowerCase().startsWith('ja'));
    const rank = v => {
        const n = v.name.toLowerCase();
        if (n.includes('google')) return 0;                            // Chrome neural
        if (n.includes('natural') || n.includes('online')) return 1;   // Edge neural
        if (n.includes('enhanced') || n.includes('premium')) return 2; // Apple upgraded
        if (n.includes('nanami') || n.includes('keita')) return 3;
        if (n.includes('kyoko') || n.includes('otoya')) return 4;
        return 5;
    };
    japanese.sort((a, b) =>
        rank(a) - rank(b) || (b.localService === true) - (a.localService === true));
    return japanese[0] || null;
}

if (speech) {
    jpVoice = pickJapaneseVoice();
    // Chrome fills its voice list a moment later, so pick again when it arrives.
    speech.addEventListener('voiceschanged', () => { jpVoice = pickJapaneseVoice(); });
}

/** Much below a rate of 0.7, most voices sound stretched and not just slow. */
function speakJapanese(text, rate = 0.85) {
    if (!speech || !text) return;
    speech.cancel(); // stop anything that is still playing
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ja-JP';
    if (!jpVoice) jpVoice = pickJapaneseVoice();
    if (jpVoice) utterance.voice = jpVoice;
    utterance.rate = rate;
    speech.speak(utterance);
}
