# TOEFL Study 2026 — English from zero (Russian / English)
Version 2.4.0. Independent study companion. 83 guided A0–C1 lessons, 500 bilingual vocabulary entries, 49 original study cards (632 cards with associated quizzes), 26 additional beginner typed-answer drills, and 144 practice tasks. All 12 current TOEFL task types at B1, B2 and C1. 

## Use
Open https://aborisovny-ctrl.github.io/TOEFL-Study/ in Safari. On iPhone use Share → Add to Home Screen. To update, open online and tap Обновить. Progress is saved locally, including unfinished written drafts. Export a JSON backup from Прогресс. Course preferences are local and not part of the backup.

Курс: sequential lessons and informal placement; Карточки: recall and spaced repetition, including Russian → English; Практика: study or no-hints mode, one playback in no-hints mode, open responses with self-review checklists. Existing IDs and progress key are preserved.

## Scope and limitations
Original materials, not an official ETS test or a validated CEFR course. Learn beyond this starter curriculum using extensive listening, reading, conversation and guided lessons. All 91 audio-enabled exercises, lesson examples and flashcard playback now use device speech synthesis instead of packaged MP3s. Local voices marked Premium or Enhanced in their browser-exposed name or URI take priority, with US English preferred within that pool. If only one enhanced voice is exposed, dialogues reuse it rather than downgrade. If enhanced voices are not exposed by Safari, the app falls back to available English voices and explicitly reports the fallback in Прогресс → Озвучивание. This section includes a voice selector, preview and refresh button. A0 lessons have individual bilingual audio examples; alphabet has four groups, letter/word playback and 26 separate listening exercises. Voice synthesis is not a guaranteed pronunciation model; compare with official or human-recorded material. Old MP3s remain in the repository but are no longer played or precached. 12 new A0–A2 sound-discrimination and listening exercises focus on common Russian-speaker contrasts. Voice availability, intelligibility and offline speech vary by device. Recordings are session-only. Writing/speaking use self-assessment or text feedback through ChatGPT, not an official score. No-hints mode is not a full-length adaptive exam simulator.

## Sources
- TOEFL format: https://www.ets.org/toefl/test-takers/ibt/about/content.html?version=after-jan-2026
- Official full-length practice, audio, and rubrics: https://www.ets.org/toefl/teachers-advisors-agents/ibt/teaching/preparing-students.html?version=after-jan-2026
- Guided learning hours: https://support.cambridgeenglish.org/hc/en-gb/articles/202838506-Guided-learning-hours
- Additional English: https://learnenglish.britishcouncil.org/

## Regression checks
Run `node test-study.js` using Node.js 18 or later. Checks validate data structures, answer keys, cloze lengths, sentence token ordering, progress migration, core UI rendering and offline byte ranges. Actual iPhone/Safari audio and recording still require on-device testing.
