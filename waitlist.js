const form = document.getElementById("waitlist-form");
const email = document.getElementById("email");
const status = document.getElementById("form-status");
const submit = document.getElementById("submit-button");
const share = document.getElementById("share");
const shareButton = document.getElementById("share-button");
const shareStatus = document.getElementById("share-status");
const submitLabel = submit.textContent;
let pending = false;

submit.disabled = false;

function pageUri() {
  const params = new URLSearchParams(window.location.search);
  const kept = new URLSearchParams();
  ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach(function (key) {
    const value = params.get(key);
    if (value) kept.set(key, value);
  });
  const query = kept.toString();
  return window.location.origin + window.location.pathname + (query ? "?" + query : "");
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
    const response = await fetch("https://api.hsforms.com/submissions/v3/integration/submit/247260486/fdd02e12-99ec-4d2b-a90d-49a4c14d0a01", {
      method: "POST",
      signal: AbortSignal.timeout(15000),
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        fields: [
          { objectTypeId: "0-1", name: "email", value: email.value }
        ],
        context: {
          pageUri: pageUri(),
          pageName: "TORQ Gridiron Waitlist"
        }
      })
    });
    if (response.status === 400) {
      status.textContent = "That email address was not accepted. Please check it and try again.";
      return;
    }
    if (!response.ok) {
      throw new Error("Submission failed");
    }
    email.value = "";
    share.hidden = false;
    status.textContent = "You are on the list. We will email you when early access opens.";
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
