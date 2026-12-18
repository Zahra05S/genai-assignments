const WEBHOOK_URL = "http://localhost:5678/webhook/github-code-reviewer";
const REQUEST_TIMEOUT_MS = 120_000;

const form = document.querySelector("#review-form");
const sourceInput = document.querySelector("#source-url");
const sourceError = document.querySelector("#source-error");
const submitButton = document.querySelector("#submit-button");
const submitLabel = document.querySelector("#submit-label");
const waitingState = document.querySelector("#waiting-state");
const loadingState = document.querySelector("#loading-state");
const successState = document.querySelector("#success-state");
const errorState = document.querySelector("#error-state");
const errorDetail = document.querySelector("#error-detail");
const resultOutput = document.querySelector("#review-output");
const resultStatus = document.querySelector("#result-status");
const resultStatusLabel = document.querySelector("#result-status-label");

let requestInProgress = false;

function setResultState(state) {
  waitingState.hidden = state !== "waiting";
  loadingState.hidden = state !== "loading";
  successState.hidden = state !== "success";
  errorState.hidden = state !== "error";
  resultOutput.hidden = state !== "success";

  resultStatus.className = "result-status";
  if (state === "loading") resultStatus.classList.add("result-status--loading");
  if (state === "success") resultStatus.classList.add("result-status--success");
  if (state === "error") resultStatus.classList.add("result-status--error");

  const labels = {
    waiting: "Waiting",
    loading: "Reviewing",
    success: "Complete",
    error: "Action needed",
  };
  resultStatusLabel.textContent = labels[state];
}

function showValidationError(message) {
  sourceInput.setAttribute("aria-invalid", "true");
  sourceError.textContent = message;
  sourceError.hidden = false;
  sourceInput.focus();
}

function clearValidationError() {
  sourceInput.removeAttribute("aria-invalid");
  sourceError.hidden = true;
}

function isSupportedSourceUrl(value) {
  try {
    const url = new URL(value);
    const pathSegments = url.pathname.split("/").filter(Boolean);
    const fileName = pathSegments[pathSegments.length - 1] ?? "";
    return (
      url.protocol === "https:" &&
      url.hostname === "raw.githubusercontent.com" &&
      !url.username &&
      !url.password &&
      !url.port &&
      pathSegments.length >= 4 &&
      fileName.toLowerCase().endsWith(".java")
    );
  } catch {
    return false;
  }
}

function setBusy(isBusy) {
  requestInProgress = isBusy;
  sourceInput.disabled = isBusy;
  submitButton.disabled = isBusy;
  submitButton.classList.toggle("is-loading", isBusy);
  submitButton.setAttribute("aria-busy", String(isBusy));
  submitLabel.textContent = isBusy ? "Reviewing…" : "Review source";
}

function displayReview(review) {
  const formattedReview = document.createElement("pre");
  formattedReview.textContent = review;
  resultOutput.replaceChildren(formattedReview);
  setResultState("success");
}

function displayError(message) {
  errorDetail.textContent = message;
  setResultState("error");
}

sourceInput.addEventListener("input", clearValidationError);

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (requestInProgress) return;

  clearValidationError();
  const sourceUrl = sourceInput.value.trim();

  if (!sourceUrl) {
    showValidationError("Enter the raw GitHub URL for the Java file you want reviewed.");
    return;
  }

  if (!isSupportedSourceUrl(sourceUrl)) {
    showValidationError(
      "Use an HTTPS raw.githubusercontent.com URL that points to a public .java file.",
    );
    return;
  }

  setBusy(true);
  setResultState("loading");

  const controller = new AbortController();
  const timeoutId = window.setTimeout(
    () => controller.abort(),
    REQUEST_TIMEOUT_MS,
  );

  try {
    const response = await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sourceUrl }),
      signal: controller.signal,
    });

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error(
          "The production webhook was not found. Confirm the n8n workflow is published and the webhook path is correct.",
        );
      }
      if (response.status >= 500) {
        throw new Error(
          "The review workflow failed. Check the latest execution in n8n and try again.",
        );
      }
      throw new Error(
        `The webhook rejected the request (HTTP ${response.status}). Check the workflow input and try again.`,
      );
    }

    let payload;
    try {
      payload = await response.json();
    } catch {
      throw new Error("The webhook response was not valid JSON.");
    }

    if (!payload || typeof payload.text !== "string" || !payload.text.trim()) {
      throw new Error(
        "The webhook response did not contain review text. Check the Respond to Webhook node output.",
      );
    }

    displayReview(payload.text);
  } catch (error) {
    if (error.name === "AbortError") {
      displayError(
        "The review took too long. Check the n8n execution and try again.",
      );
    } else if (error instanceof TypeError) {
      displayError(
        "Could not reach n8n. Confirm the n8n service is running and its webhook allows requests from this UI.",
      );
    } else {
      displayError(error.message);
    }
  } finally {
    window.clearTimeout(timeoutId);
    setBusy(false);
  }
});
