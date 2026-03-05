# resume-gap-explainer

This project queries Anthropic Claude to generate explanations for resume gaps. Turn an employment gap into a well framed narrative. Enter your gap dates, reason, and tone to get three AI-generated explanations ready for interviews, cover letters, or LinkedIn. Built with React, Vite, and Tailwind CSS. This project was inspired by a friend who was struggling to explain a resume gap and was looking for advise on how to frame it. I thought it would be a fun and useful project to build to help him out a bit.

## API Key Security

This project currently uses a **Vite dev proxy** to forward API requests server-side, which keeps the key out of the browser bundle during development. However, storing secrets in a `.env` file carries risks, especially if you accidentally commit it. Store your secrets as a git secret or vault for production and use a serverless function or backend route to handle API requests securely.

## Getting Started

```bash
git clone https://github.com/smoondev/resume-gap-explainer.git
cd resume-gap-explainer
npm install
```

Add your Anthropic API key to a `.env` file:

```
ANTHROPIC_API_KEY=sk-ant-...
```

Then start the dev server:

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

## Build

```bash
npm run build
```

## Usage

1. **Enter your gap dates:** Pick the start and end month/year of your employment gap.
2. **Choose a reason:** Select the category that best describes why the gap occurred.
3. **Set tone & use case:** Pick a tone (Professional, Warm & Personal, or Concise) and where you plan to use the explanation (Interview, Cover Letter, or LinkedIn).
4. **Generate:** Click _Generate Explanations_ to receive three distinct, narratives from Claude AI.
5. **Copy:** Use the copy button on any card to paste the explanation and paste into whichever doc/form/app for use or edits.

## API

- **Anthropic Claude** - generates the gap explanations (`claude-sonnet-4-6`)
  https://docs.anthropic.com/en/api/getting-started

  > The API key is injected server-side via the Vite dev proxy and is never exposed to the browser. For production, replace the proxy with a serverless function or backend route.

## Customisation

**Prompt:** Edit `src/gapUtils.js` -> `buildPrompt()`. The instructions, tone guidance, output format, and number of results are all defined there as a plain template string.

**Response length:** In `src/ResumeGapExplainer.jsx` -> `handleGenerate()`, change `max_tokens` in the fetch body:

```js
max_tokens: 1200; // increase for longer explanations, decrease to save tokens
```

**Model:** Same fetch body, change the `model` field:

```js
model: "claude-sonnet-4-6"; // swap for any Anthropic model slug
```

**Number of results:** Change the number in the prompt inside `buildPrompt()` (`"Generate exactly 3 distinct ways"`) and update the divider label in the JSX (`"3 ways to frame your gap"`) to match.

## Stack

- [React 19](https://react.dev)
- [Vite 6](https://vite.dev)
- [Tailwind CSS 3](https://tailwindcss.com)
- [react-icons](https://react-icons.github.io/react-icons)
