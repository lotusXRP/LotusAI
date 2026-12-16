const replies = [
  {
    test: /ledger|activity|transaction/,
    response:
      "The ledger is processing normally. Recent activity shows steady transaction volume, with payment and DEX flows remaining the dominant movement types.",
  },
  {
    test: /market|price|signal|xrp/,
    response:
      "The current signal is bullish: XRP is up 2.8% today and the seven-day trend is 8.4% positive. It remains prudent to monitor resistance and liquidity.",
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

if (typeof document !== "undefined") {
const chatForm = document.querySelector("#chat-form");
const chatInput = document.querySelector("#chat-input");
const chatMessages = document.querySelector("#chat-messages");
const clearChat = document.querySelector("#clear-chat");
const themeToggle = document.querySelector("#theme-toggle");
const mobileMenu = document.querySelector(".mobile-menu");
const sidebar = document.querySelector(".sidebar");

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
