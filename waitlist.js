const form = document.getElementById("waitlist-form");
const email = document.getElementById("email");
const status = document.getElementById("form-status");
const submit = document.getElementById("submit-button");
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
    if (!response.ok) {
      throw new Error("Submission failed");
    }
    email.value = "";
    status.textContent = "Thanks. We received your TORQ Gridiron waitlist request.";
  } catch (error) {
    status.textContent = "Something went wrong. Please try again.";
  } finally {
    pending = false;
    submit.disabled = false;
  }
});

email.addEventListener("input", function () {
  if (!pending) {
    status.textContent = "";
  }
});
