const replies = [
  {
    test: /ledger|activity|transaction/,
    response:
      "This demo does not query live ledger activity. Connect a trusted ledger data provider before using activity summaries for research or trading decisions.",
  },
  {
    test: /market|price|signal|xrp/,
    response:
      "The prices and chart in this workspace are illustrative, not live market signals. Use the paper scenario review to test sizing and risk rules with values you provide.",
  },
  {
    test: /account|balance|wallet/,
    response:
      "I can help interpret account activity once an address or transaction hash is provided. LotusAI is a demonstration workspace and does not currently query live account data.",
  },
];

export function createResponse(message) {
  const normalized = message.toLowerCase();
  return (
    replies.find((reply) => reply.test.test(normalized))?.response ??
    "I’m ready to analyze that. Try asking for an XRP Ledger activity summary, a market signal, or an account explanation."
  );
}

export function evaluatePaperScenario({
  asset,
  entry,
  stop,
  target,
  capital,
  riskPercent,
}) {
  const values = [entry, stop, target, capital, riskPercent];
  if (!values.every(Number.isFinite) || values.some((value) => value <= 0)) {
    throw new Error("Enter positive numbers for every scenario value.");
  }
  if (!(stop < entry && entry < target)) {
    throw new Error("For this long-only demo, prices must satisfy stop < entry < target.");
  }
  if (riskPercent > 2) {
    throw new Error("Risk per trade cannot exceed the 2% demo limit.");
  }

  const riskBudget = capital * (riskPercent / 100);
  const quantity = riskBudget / (entry - stop);
  const exposure = quantity * entry;
  const rewardRisk = (target - entry) / (entry - stop);
  if (![riskBudget, quantity, exposure, rewardRisk].every(Number.isFinite)) {
    throw new Error("Scenario values are outside the supported numeric range.");
  }
  const checks = {
    rewardRisk: rewardRisk >= 1.5,
    exposure: exposure <= capital * 0.25,
  };

  return {
    asset,
    entry,
    stop,
    target,
    capital,
    riskPercent,
    riskBudget,
    quantity,
    exposure,
    rewardRisk,
    checks,
    approved: Object.values(checks).every(Boolean),
  };
}

if (typeof document !== "undefined") {
const chatForm = document.querySelector("#chat-form");
const chatInput = document.querySelector("#chat-input");
const chatMessages = document.querySelector("#chat-messages");
const clearChat = document.querySelector("#clear-chat");
const themeToggle = document.querySelector("#theme-toggle");
const mobileMenu = document.querySelector(".mobile-menu");
const sidebar = document.querySelector(".sidebar");
const scenarioForm = document.querySelector("#scenario-form");
const scenarioError = document.querySelector("#scenario-error");
const agentResults = document.querySelector("#agent-results");
const reviewResult = document.querySelector("#review-result");
const paperOrderButton = document.querySelector("#paper-order");
const paperOrders = document.querySelector("#paper-orders");
const paperOrderCount = document.querySelector("#paper-order-count");
const emptyLog = document.querySelector("#empty-log");
let currentReview = null;
let paperOrderTotal = 0;

const money = (value) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);

function renderAgent(name, description, state) {
  const card = document.createElement("article");
  card.className = "agent-card";
  const indicator = document.createElement("span");
  indicator.className = `agent-indicator ${state.toLowerCase()}`;
  const details = document.createElement("div");
  const title = document.createElement("strong");
  title.textContent = name;
  const summary = document.createElement("small");
  summary.textContent = description;
  details.append(title, summary);
  const stateLabel = document.createElement("span");
  stateLabel.className = "agent-state";
  stateLabel.textContent = state;
  card.append(indicator, details, stateLabel);
  return card;
}

function resetReview() {
  currentReview = null;
  reviewResult.hidden = true;
  paperOrderButton.disabled = true;
  scenarioError.hidden = true;
  agentResults.replaceChildren(
    renderAgent("Scenario analyst", "Waiting for review", "IDLE"),
    renderAgent("Strategy planner", "Waiting for review", "IDLE"),
    renderAgent("Risk officer", "Waiting for review", "IDLE"),
    renderAgent("Execution simulator", "Paper orders only", "IDLE"),
  );
}

scenarioForm.addEventListener("input", resetReview);
scenarioForm.addEventListener("change", resetReview);
scenarioForm.addEventListener("submit", (event) => {
  event.preventDefault();
  scenarioError.hidden = true;
  try {
    const form = new FormData(scenarioForm);
    currentReview = evaluatePaperScenario({
      asset: form.get("asset"),
      entry: Number(form.get("entry")),
      stop: Number(form.get("stop")),
      target: Number(form.get("target")),
      capital: Number(form.get("capital")),
      riskPercent: Number(form.get("riskPercent")),
    });

    const result = currentReview;
    const riskNotes = [
      result.checks.rewardRisk ? null : "Reward/risk is below the 1.5 minimum.",
      result.checks.exposure ? null : "Position exposure exceeds 25% of paper balance.",
    ].filter(Boolean);
    const decision = result.approved ? "PASS" : "BLOCKED";
    agentResults.replaceChildren(
      renderAgent("Scenario analyst", `${result.asset} long scenario inputs validated`, "DONE"),
      renderAgent("Strategy planner", `${result.rewardRisk.toFixed(2)}R potential reward/risk`, "DONE"),
      renderAgent(
        "Risk officer",
        riskNotes.length ? riskNotes.join(" ") : "Risk and exposure limits passed",
        result.approved ? "PASS" : "BLOCKED",
      ),
      renderAgent(
        "Execution simulator",
        result.approved ? "Awaiting your paper-order approval" : "Blocked by the risk gate",
        result.approved ? "READY" : "BLOCKED",
      ),
    );
    document.querySelector("#review-status").textContent = decision;
    document.querySelector("#review-status").className = result.approved ? "gate-pass" : "gate-blocked";
    document.querySelector("#review-details").textContent = result.approved
      ? "Scenario passes demo limits. Recording it creates a local paper order only."
      : riskNotes.join(" ");
    document.querySelector("#review-quantity").textContent = `${result.quantity.toFixed(6)} ${result.asset}`;
    document.querySelector("#review-exposure").textContent = money(result.exposure);
    document.querySelector("#review-risk").textContent = money(result.riskBudget);
    document.querySelector("#review-ratio").textContent = `${result.rewardRisk.toFixed(2)} : 1`;
    reviewResult.hidden = false;
    paperOrderButton.disabled = !result.approved;
  } catch (error) {
    currentReview = null;
    scenarioError.textContent = error.message;
    scenarioError.hidden = false;
    resetReview();
    scenarioError.textContent = error.message;
    scenarioError.hidden = false;
  }
});

paperOrderButton.addEventListener("click", () => {
  if (!currentReview?.approved) return;
  const order = document.createElement("li");
  order.className = "paper-order";
  const headline = document.createElement("strong");
  headline.textContent = `${currentReview.asset} · BUY · ${currentReview.quantity.toFixed(6)}`;
  const details = document.createElement("span");
  details.textContent = `Limit ${money(currentReview.entry)} · stop ${money(currentReview.stop)} · target ${money(currentReview.target)} · simulated`;
  order.append(headline, details);
  paperOrders.prepend(order);
  paperOrderTotal += 1;
  paperOrderCount.textContent = `${paperOrderTotal} ${paperOrderTotal === 1 ? "order" : "orders"}`;
  emptyLog.hidden = true;
  paperOrderButton.disabled = true;
  agentResults.replaceChildren(
    renderAgent("Scenario analyst", "Scenario inputs validated", "DONE"),
    renderAgent("Strategy planner", `${currentReview.rewardRisk.toFixed(2)}R potential reward/risk`, "DONE"),
    renderAgent("Risk officer", "Risk and exposure limits passed", "PASS"),
    renderAgent("Execution simulator", "Paper order recorded in this session", "RECORDED"),
  );
});

function appendMessage(text, role) {
  const message = document.createElement("div");
  message.className = `message ${role}`;

  if (role === "assistant") {
    message.innerHTML = `
      <div class="message-avatar" aria-hidden="true">
        <svg viewBox="0 0 32 32"><path d="M16 3C10 7 7 12 7 18c0 6 4 10 9 11 5-1 9-5 9-11 0-6-3-11-9-15Z"/><path d="M16 8v16M10 17c2 0 4 2 6 7 2-5 4-7 6-7"/></svg>
      </div>`;
  }

  const body = document.createElement("div");
  body.className = "message-body";
  if (role === "assistant") body.innerHTML = "<strong>Lotus</strong>";
  const paragraph = document.createElement("p");
  paragraph.textContent = text;
  body.append(paragraph);
  message.append(body);
  chatMessages.append(message);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const message = chatInput.value.trim();
  if (!message) return;
  appendMessage(message, "user");
  chatInput.value = "";
  window.setTimeout(() => appendMessage(createResponse(message), "assistant"), 260);
});

document.querySelectorAll("[data-prompt]").forEach((button) => {
  button.addEventListener("click", () => {
    chatInput.value = button.dataset.prompt;
    chatForm.requestSubmit();
  });
});

clearChat.addEventListener("click", () => {
  chatMessages.replaceChildren();
  appendMessage(
    "Conversation cleared. What would you like to explore?",
    "assistant",
  );
});

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("light");
  themeToggle.setAttribute(
    "aria-label",
    document.body.classList.contains("light")
      ? "Switch to dark theme"
      : "Switch to light theme",
  );
});

mobileMenu.addEventListener("click", () => {
  const open = sidebar.classList.toggle("open");
  mobileMenu.setAttribute("aria-expanded", String(open));
});

document.querySelectorAll(".asset").forEach((asset) => {
  asset.addEventListener("click", () => {
    document.querySelectorAll(".asset").forEach((item) => item.classList.remove("active"));
    asset.classList.add("active");
  });
});
}
