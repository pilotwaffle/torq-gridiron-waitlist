import { initBotId } from "botid/client/core";

const form = document.getElementById("waitlist-form");
const email = document.getElementById("email");
const status = document.getElementById("form-status");
const submit = document.getElementById("submit-button");
const share = document.getElementById("share");
const shareButton = document.getElementById("share-button");
const shareStatus = document.getElementById("share-status");
const submitLabel = submit.textContent;
let pending = false;

// Vercel's bot check. It adds its proof to this one request and runs without a puzzle.
initBotId({
  protect: [{ path: "/api/join", method: "POST", advancedOptions: { checkLevel: "basic" } }]
});

submit.disabled = false;

function campaign() {
  const params = new URLSearchParams(window.location.search);
  const kept = {};
  ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach(function (key) {
    const value = params.get(key);
    if (value) kept[key] = value;
  });
  return kept;
}

form.addEventListener("submit", async function (event) {
  event.preventDefault();
  if (pending) {
    return;
  }
  email.value = email.value.trim();
  if (!form.reportValidity()) {
    return;
  }

  pending = true;
  submit.disabled = true;
  submit.textContent = "Joining...";
  status.textContent = "";

  try {
    const response = await fetch("/api/join", {
      method: "POST",
      signal: AbortSignal.timeout(20000),
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email: email.value, utm: campaign() })
    });
    if (response.status === 422) {
      status.textContent = "That email address was not accepted. Please check it and try again.";
      return;
    }
    if (response.status === 403) {
      status.textContent = "We could not check your browser. Turn off any ad blocker for this page, reload it and try again.";
      return;
    }
    if (!response.ok) {
      throw new Error("Submission failed");
    }
    email.value = "";
    share.hidden = false;
    status.textContent = "Almost there. Check your inbox and press the button in our email to confirm your spot. If you do not see it, look in spam.";
  } catch (error) {
    status.textContent = "We could not add you just now. Please try again in a minute.";
  } finally {
    pending = false;
    submit.disabled = false;
    submit.textContent = submitLabel;
  }
});

email.addEventListener("input", function () {
  if (!pending) {
    status.textContent = "";
  }
});

shareButton.addEventListener("click", async function () {
  const url = window.location.origin + "/";
  shareStatus.textContent = "";
  if (navigator.share) {
    try {
      await navigator.share({ title: "TORQ Gridiron", text: "Run a team against me in TORQ Gridiron.", url: url });
    } catch (error) {
      // The person closed the share sheet.
    }
    return;
  }
  try {
    await navigator.clipboard.writeText(url);
    shareStatus.textContent = "Link copied.";
  } catch (error) {
    shareStatus.textContent = url;
  }
});
