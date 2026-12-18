# KIWI GitHub Code Reviewer — Phase-wise UI Development Prompt

## Project context

Build a custom, responsive UI for the existing GitHub Code Reviewer n8n workflow. Use the workflow export in this folder as the source of truth; do not assume it reviews pull requests or repositories through the GitHub API.

The provided export currently:

- Starts with an n8n Form Trigger whose field accepts a GitHub raw-file URL.
- Fetches the source using an HTTP Request node. Its URL is currently hard-coded.
- Passes the fetched `data` field to a Basic LLM Chain for Java code review.
- Produces review text in the LLM Chain's `text` field.
- Sends an email after the review.
- Is inactive.

The supplied original export contains credential references and remains unchanged. A separate webhook workflow export was imported into n8n and published; the user-provided execution screenshot confirms all workflow nodes succeeded. Never include credential IDs, credential values, or personal contact details in a public export.

The user supplied `http://localhost:5678/webhook-test/github-code-reviewer` as the test URL. The UI now uses the published production route at `http://localhost:5678/webhook/github-code-reviewer`. Because this host is `localhost`, the integration is intended for use on the same machine as n8n.

## Branding direction

Use the organization name **KIWI GitHub** and product name **Code Reviewer Agent**. Create a custom kiwi-fruit slice logo as an inline SVG. Use kiwi greens, deep leafy green for contrast, warm golden accents inspired by the fruit, soft cream/white surfaces, and a subtle repeating pattern of small flowers in light, brighter kiwi-green and warm-gold tones. Do not use an unrelated or unprovided organization logo.

## Phase 1 — Inspect and confirm the workflow contract

Inspect the existing workflow export and map every node, input, output, credential reference, and connection that affects the code review. Confirm that the current input is a raw GitHub file URL and that the reviewed content is Java source. Do not claim support for GitHub PR URLs, private repositories, multiple languages, or GitHub API access unless the workflow is explicitly updated to support them.

Before changing the workflow, document the proposed webhook contract and explain any effect on the existing email behavior. Keep the original export unchanged.

**Acceptance checks**

- Identify the current form input, hard-coded HTTP Request URL, LLM input/output fields, and email action.
- Clearly separate facts from proposed changes.
- Do not expose credential values or personal contact details.

## Phase 2 — Update an export copy of the n8n workflow

Create a separate updated workflow JSON; do not overwrite the supplied original. Replace the Form Trigger with a Webhook node as the first node and provide a Respond to Webhook node as the final response node. Connect the workflow so it receives the submitted source URL, fetches that URL dynamically, preserves the existing Java-review prompt and model connection, and returns the actual review text to the caller.

Use one documented request format consistently in both the workflow and UI. Proposed contract:

```json
{
  "sourceUrl": "https://raw.githubusercontent.com/OWNER/REPOSITORY/BRANCH/PATH/FILE.java"
}
```

Use a documented webhook path such as `github-code-reviewer`, unless the user specifies another. Validate the URL and surface workflow errors as non-success responses. Configure CORS for the intended UI origin. Preserve the existing email action only if it can be retained without preventing or corrupting the webhook response; otherwise explain the trade-off and ask before removing it.

Do not claim the live n8n instance was updated. Import, activation, credentials, and endpoint availability require access to that instance and must be verified there.

**Acceptance checks**

- Webhook is the first trigger node.
- Respond to Webhook returns the review text and is the final node in the response path.
- The HTTP Request URL comes from the webhook input rather than a hard-coded example.
- The original export remains available unchanged.

## Phase 3 — Build the responsive UI

Create a polished, professional interface titled **KIWI GitHub | Code Reviewer**. Use the headline **“Grow code quality with every review.”**, an appealing local display-font stack, the KIWI GitHub brand direction above, a clear header and footer, an accessible form for a raw GitHub file URL, a review button, and a distinct results panel with an initial waiting state.

Support desktop, tablet, and mobile layouts. Use semantic HTML, keyboard-accessible controls, visible focus states, and reduced-motion-aware animations. Keep the implementation aligned with the existing project conventions and avoid unnecessary dependencies.

**Acceptance checks**

- The interface is readable and usable at desktop, tablet, and mobile widths.
- Labels, focus indicators, and status messages are accessible.
- The URL field and helper text accurately state that the workflow reviews a publicly accessible raw source file, currently Java.

## Phase 4 — Connect the UI and implement request states

Connect the form to the confirmed n8n test webhook while testing, using the documented JSON contract. Do not submit to a guessed endpoint. Replace it with the confirmed production webhook URL only after the workflow is imported and activated. Never put credentials or API keys in frontend code.

Implement:

- Empty and malformed URL validation.
- Loading state while the review runs.
- Success state displaying the returned review text safely.
- Clear error states for network failures, non-2xx responses, and unexpected response shapes.
- A way to submit another source URL.

Do not render model output as trusted HTML. Do not use mock results in place of a real workflow response without labeling them as test data.

**Acceptance checks**

- The browser sends the documented request body to the confirmed webhook.
- The review result shown is the actual response from the workflow.
- Error responses do not appear as successful reviews.

## Phase 5 — Verify and prepare handoff

Run focused checks for validation, loading, success, failure, and responsive layout. Test against the real n8n endpoint only when the workflow is imported, configured, active, and the user has approved a test. Clearly report which checks were mocked and which were end-to-end.

Prepare the updated workflow export, UI source files, this phase-wise prompt, workflow screenshot, final UI/result screenshots, repository link, and demo video only when available. Do not fabricate screenshots, links, test results, or credentials.

**Acceptance checks**

- The updated workflow JSON is parseable and its node connections are verified.
- UI checks pass at representative viewport sizes.
- Any blocked live test is listed with the exact missing prerequisite.
- Submission files are organized in the assignment folder without modifying unrelated projects.
