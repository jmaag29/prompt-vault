const btn = document.getElementById("copy-btn");
const text = document.getElementById("prompt-text").innerText;

btn.addEventListener("click", () => {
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
});
