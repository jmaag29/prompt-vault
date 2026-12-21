const form = document.getElementById("prompt-form");
const titleInput = document.getElementById("prompt-title");
const categoryInput = document.getElementById("prompt-category");
const bodyInput = document.getElementById("prompt-body");
const submitBtn = form.querySelector('button[type="submit"]');
const list = document.getElementById("prompt-list");
const exportBtn = document.getElementById("export-btn");
const importBtn = document.getElementById("import-btn");
const importFile = document.getElementById("import-file");
const searchInput = document.getElementById("search-input");
const filterCategory = document.getElementById("filter-category");

const defaultPrompts = [
  {
    title: "Cold Email Rewriter",
    category: "Writing",
    body: "Rewrite this email to be 3 sentences max, sharp, and human."
  }
];

let prompts = JSON.parse(localStorage.getItem("prompts")) || defaultPrompts;
let editingIndex = null;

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
  const query = searchInput.value.trim().toLowerCase();
  const activeCat = filterCategory.value;

  const visible = prompts
    .map((p, index) => ({ p, index }))
    .filter(({ p }) => {
      const cat = p.category || "General";
      const matchesCat = activeCat === "All" || cat === activeCat;
      const matchesText =
        p.title.toLowerCase().includes(query) ||
        p.body.toLowerCase().includes(query);
      return matchesCat && matchesText;
    });

  if (visible.length === 0) {
    const msg = document.createElement("p");
    msg.className = "empty-msg";
    msg.textContent = "No prompts match your search.";
    list.appendChild(msg);
    return;
  }

  visible.forEach(({ p, index }) => {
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

    const editBtn = document.createElement("button");
    editBtn.textContent = "Edit";
    editBtn.className = "edit-btn";
    editBtn.addEventListener("click", () => {
      editingIndex = index;
      titleInput.value = p.title;
      categoryInput.value = p.category || "Writing";
      bodyInput.value = p.body;
      submitBtn.textContent = "Update Prompt";
      titleInput.focus();
    });

    const delBtn = document.createElement("button");
    delBtn.textContent = "Delete";
    delBtn.className = "delete-btn";
    delBtn.addEventListener("click", () => {
      prompts.splice(index, 1);
      if (editingIndex === index) {
        editingIndex = null;
        form.reset();
        submitBtn.textContent = "Save Prompt";
      }
      localStorage.setItem("prompts", JSON.stringify(prompts));
      renderPrompts();
    });

    actions.append(copyBtn, editBtn, delBtn);
    card.append(tag, h2, body, actions);
    list.appendChild(card);
  });
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const entry = {
    title: titleInput.value.trim(),
    category: categoryInput.value,
    body: bodyInput.value.trim()
  };

  if (editingIndex !== null) {
    prompts[editingIndex] = entry;
    editingIndex = null;
    submitBtn.textContent = "Save Prompt";
  } else {
    prompts.unshift(entry);
  }

  localStorage.setItem("prompts", JSON.stringify(prompts));
  form.reset();
  renderPrompts();
});

exportBtn.addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(prompts, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "prompt-vault-backup.json";
  a.click();
  URL.revokeObjectURL(url);
});

importBtn.addEventListener("click", () => importFile.click());

importFile.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const imported = JSON.parse(reader.result);
      if (!Array.isArray(imported)) throw new Error("Not a list");
      prompts = imported;
      localStorage.setItem("prompts", JSON.stringify(prompts));
      renderPrompts();
    } catch {
      alert("Invalid JSON backup file.");
    }
  };
  reader.readAsText(file);
  importFile.value = "";
});

searchInput.addEventListener("input", renderPrompts);
filterCategory.addEventListener("change", renderPrompts);

renderPrompts();
