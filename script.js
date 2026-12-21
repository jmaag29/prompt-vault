const form = document.getElementById("prompt-form");
const titleInput = document.getElementById("prompt-title");
const categoryInput = document.getElementById("prompt-category");
const bodyInput = document.getElementById("prompt-body");
const list = document.getElementById("prompt-list");

const defaultPrompts = [
  {
    title: "Cold Email Rewriter",
    category: "Writing",
    body: "Rewrite this email to be 3 sentences max, sharp, and human."
  }
];

let prompts = JSON.parse(localStorage.getItem("prompts")) || defaultPrompts;

function copyText(text, btn) {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(text);
  } else {
    const temp = document.createElement("textarea");
    temp.value = text;
    document.body.appendChild(temp);
    temp.select();
    document.execCommand("copy");
    temp.remove();
  }
  btn.innerText = "Copied!";
  setTimeout(() => (btn.innerText = "Copy Prompt"), 1500);
}

function renderPrompts() {
  list.innerHTML = "";
  prompts.forEach((p, index) => {
    const card = document.createElement("div");
    card.className = "prompt-card";

    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = p.category || "General";

    const h2 = document.createElement("h2");
    h2.textContent = p.title;

    const body = document.createElement("p");
    body.textContent = p.body;

    const actions = document.createElement("div");
    actions.className = "card-actions";

    const copyBtn = document.createElement("button");
    copyBtn.textContent = "Copy Prompt";
    copyBtn.addEventListener("click", () => copyText(p.body, copyBtn));

    const delBtn = document.createElement("button");
    delBtn.textContent = "Delete";
    delBtn.className = "delete-btn";
    delBtn.addEventListener("click", () => {
      prompts.splice(index, 1);
      localStorage.setItem("prompts", JSON.stringify(prompts));
      renderPrompts();
    });

    actions.append(copyBtn, delBtn);
    card.append(tag, h2, body, actions);
    list.appendChild(card);
  });
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  prompts.unshift({
    title: titleInput.value.trim(),
    category: categoryInput.value,
    body: bodyInput.value.trim()
  });
  localStorage.setItem("prompts", JSON.stringify(prompts));
  form.reset();
  renderPrompts();
});

renderPrompts();
