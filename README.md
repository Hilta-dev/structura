# Structura

**Think in algorithms. Understand through structure.**

Structura is a 3D, step-by-step learning app for data structures. Watch linked lists, stacks and queues work in 3D, follow the pseudocode line by line, see exactly what sits in memory, ask an AI tutor questions, and then test yourself in a practice arena.

Built for **SLAY HACKS 2026**. Structura is not a one-off hackathon demo: it is being built to keep growing as a study companion for students taking **Data Structures and Algorithms 1 (DSA 1)**, the pseudocode-based module at my university, which I have completed. Once I have taken **DSA 2**, the coding module, I plan to bring its features into Structura too.

- **Live demo:** https://structura-eight-red.vercel.app
- **Source code:** https://github.com/Hilta-dev/structura

---

## Contents

1. [Inspiration](#inspiration)
2. [What Structura does](#what-structura-does)
3. [Try it in two minutes](#try-it-in-two-minutes)
4. [How it works](#how-it-works)
5. [Tech stack](#tech-stack)
6. [Project structure](#project-structure)
7. [Testing](#testing)
8. [Deployment](#deployment)
9. [Current scope](#current-scope)
10. [What happens after the hackathon](#what-happens-after-the-hackathon)
11. [Author](#author)

---

## Inspiration

Structura comes from my own experience with DSA 1.

I took the module in my first year, second semester. It was assessed through continuous assessment: two tests, a group assignment and a quiz. I failed the first test because I did not understand the material, and above all I did not understand pseudocode. I asked for help, but it still did not make sense to me. The pseudocode explanations I found online, including on YouTube, were very hard to follow too.

I kept trying and passed the second test, but only just. My group and I worked hard on the group assignment, and I did well in the quiz. I then wrote the supplementary test to replace my first test mark, and I did better. So I know this material can be learned. What I needed, and could not find, was a way to see it: not a finished diagram, but what happens to the pointers and the values at every step, right next to the pseudocode that makes it happen.

The other thing that pushed me is fear. Senior students told us juniors that DSA 2 is hard, and they still say it today. I would like students to meet DSA 1, and later DSA 2, with confidence instead of fear. That is why I built Structura, and why I plan to keep building it after this hackathon: the rest of DSA 1 first, then DSA 2 once I have taken it myself.

---

## What Structura does

Data structures are hard to picture. Slides and textbooks show a diagram of the end result, but the learning happens in the steps in between: which pointer changed, which value moved, what is actually stored where. Structura shows those steps, one at a time, and lets you control them.

The app has three pages:

| Page | What it is |
|---|---|
| **Home** | A cinematic landing page that introduces the three structures and links straight into the matching Playground tab |
| **Playground** | The interactive 3D lab where you run operations and watch them happen |
| **Practice** | A practice arena with questions, hints, explanations, a score and saved progress |

### Playground

Pick **Linked list**, **Stack** or **Queue**, run an operation, and Structura animates it in 3D while the matching pseudocode and a plain-language caption follow each step.

| Structure | Operations |
|---|---|
| Linked list | Insert (head, tail, at a position), delete (head, tail, at a position), traverse, find. Several values can be inserted at once |
| Stack | Push, pop, peek, isEmpty, with an adjustable size and overflow and underflow handling |
| Queue | Enqueue, dequeue, peek, isEmpty, with an adjustable size and overflow and underflow handling |

Key features:

- **3D scene.** Each structure is drawn as 3D objects that move, highlight and connect as the operation runs.
- **Pseudocode panel.** The pseudocode for the operation you ran is shown next to the scene, so you can connect each visual step to a line of pseudocode.
- **Time Machine.** A playback bar to step backwards and forwards, play, pause and change the speed. You can scrub back to any earlier step.
- **Memory table.** A panel that shows what is stored in memory. The linked list table shows each node with its address and where `head` points. The stack and queue tables show every slot of the array with its index, address and value, with **TOP**, **FRONT** and **REAR** markers. The table follows the Time Machine, so it always matches the step you are looking at. It can be hidden.
- **Step captions.** Each step has a short explanation of what is happening and why.
- **Shareable links.** The tabs have their own addresses (`#/playground/linked-list`, `#/playground/stack`, `#/playground/queue`), so a link can open the exact structure you want.

### Luna, the AI tutor

Luna is a tutor panel inside the Playground. You can ask her any question about the structure you are looking at, for example "Why did the head change?" or "What is a queue?". Luna is given a snapshot of what is currently on screen (the structure, the operation and the current step), so her answers are about what you are actually looking at, not generic textbook answers.

Luna's requests go through a small server-side function (`api/chat.ts`), so the API key is never exposed in the browser.

### Practice Arena

A practice page for each of the three topics:

- Multiple-choice questions (6 per topic) plus fill-in-the-blank pseudocode questions (2 per topic) at Easy and Medium levels
- A hint for every question and an explanation after your first check
- Retry as many times as you like, or skip a question and come back to it
- A results screen with a score ring, a message that fits your score, and how many you got right on the first try
- Buttons to retry unsolved questions, retake a topic, or move to the next topic
- A "Try it in the Playground" link from each explanation, so you can go and watch the concept in 3D
- Progress is saved in your browser, so your score is still there when you come back. No account is needed

---

## Try it in two minutes

1. Open the [live demo](https://structura-eight-red.vercel.app). You land on **Home**.
2. Click the **Stacks** card. The Playground opens on the **Stack** tab.
3. Type `5` and press **Push**, then push `8` and `3`. Watch the 3D stack and the pseudocode.
4. Look at the **Memory** table in the top right of the 3D scene: the values sit in array slots, with **TOP** on the last one.
5. Press **Pop**, then drag the **Time Machine** slider back to replay the earlier steps. The memory table goes back with it.
6. Click the **Linked list** tab, insert a few values (for example `5, 8, 3`), and watch the nodes and their addresses.
7. Ask **Luna** a question, for example `What is a queue?`.
8. Open **Practice**, answer a question, check the hint and explanation, and finish a topic to see the results screen.

---

## How it works

Structura is split into clear layers so the learning logic stays correct and testable.

- **Engine (`src/engine`).** Pure TypeScript functions for each structure. An operation does not just return the new state: it returns a list of **steps** (what changed, which pseudocode line, what to highlight, what the caption says). Because the engine knows nothing about React or 3D, it can be tested on its own.
- **Stores (`src/store`).** Zustand stores hold the current structure, the list of steps, the current step and the playback state. The 3D scene, the pseudocode panel, the memory table and the Time Machine all read the same current step, which is why they always agree with each other.
- **3D scenes (`src/scene`).** React Three Fiber scenes turn the current step into 3D objects.
- **Components (`src/components`).** The control panels, the pseudocode panel, the memory tables, the Time Machine and the Luna panel.
- **Luna (`src/ai` and `api/chat.ts`).** The front end builds a snapshot of what is on screen and sends it to a serverless function, which adds the tutor instructions, calls the language model and returns the answer.
- **Pages (`src/pages`).** Home and Practice. Practice keeps its questions and scoring logic in separate, tested modules.
- **Routing.** A small hash router (`#/`, `#/playground`, `#/practice`) with no extra dependency, so any page or tab can be linked directly.

---

## Tech stack

| Area | Technology |
|---|---|
| UI | React 19, TypeScript |
| Build tool | Vite |
| Styling | Tailwind CSS 4 and CSS variables for the theme |
| State | Zustand |
| 3D | Three.js through React Three Fiber |
| AI tutor | A large language model through Meta's AI API (`api.meta.ai`), called from a serverless function |
| Tests | Vitest |
| Hosting | Vercel (static site plus a serverless function) |

---

## Project structure

```
structura/
├── api/                  Serverless function for the Luna tutor
├── src/
│   ├── engine/           Pure logic for linked list, stack and queue (steps, pseudocode)
│   ├── store/            Zustand stores (structure, steps, playback)
│   ├── scene/            3D scenes (React Three Fiber)
│   ├── components/       Controls, pseudocode panel, memory tables, Luna panel
│   ├── lessons/          Lesson content
│   ├── ai/               Builds the on-screen snapshot that Luna receives
│   ├── pages/            Home and Practice (plus questions and scoring)
│   ├── App.tsx           Top bar, hash routing and the Playground
│   └── index.css         Theme variables and shared styles
└── package.json
```

---

## Testing

The project has a few hundred automated tests covering the engine for all three structures, the stores, the scene logic, the step captions, the snapshot sent to Luna, and the Practice questions and scoring.

```bash
npm test
```

---

## Deployment

Structura is deployed on Vercel from the `main` branch. The Vite app is built as a static site, and the `api/` folder runs as a serverless function. Two environment variables are set in the Vercel project settings, `MODEL_API_KEY` and `MODEL_NAME`. They are read only on the server, never in the browser. The app uses hash routes, so no extra routing configuration is needed.

---

## Current scope

Structura currently covers the first part of DSA 1 at my university, in **pseudocode** rather than in a programming language:

- Linked lists
- Stacks
- Queues

The rest of DSA 1, such as sorting algorithms, trees and other topics, is not built yet. It is on the roadmap below, and I am still adding to the app. Structura also does not run real code. That is deliberate: it is a focused tool for one module, built to be correct before it is broad.

---

## What happens after the hackathon

Structura will keep going after SLAY HACKS 2026. The aim is to turn it into a real study companion for students taking **DSA 1**, especially at my university, where this module is taught in pseudocode and where I found it very hard to picture what the structures were doing.

**Next, for DSA 1**

- Finish DSA 1: add sorting algorithms, trees and the other topics from the module, each with the same step-by-step 3D view, pseudocode and practice questions, and match the module's pseudocode style closely
- Grow the practice arena with more questions, more levels and more question types
- Ask Luna to explain a whole operation, not just the current step
- Let students write their own pseudocode and have Luna check and give feedback on it
- A "predict the next step" mode that pauses the animation and asks what happens next
- Big-O badges on every operation
- A side-by-side Stack and Queue view to make last in, first out and first in, first out obvious
- Share it with other students taking the module and improve it from their feedback

**Later, for DSA 2**

DSA 2 is the coding module, which I have not taken yet. Once I have completed it, I want to add its features to Structura, so the app grows with my own studies and helps students through DSA 2 the way it is meant to help them through DSA 1.

---

## Author

**Hilta Nuusiku Iita**, second-year Computer Science student at the Namibia University of Science and Technology (NUST).

- GitHub: [Hilta-dev](https://github.com/Hilta-dev)
