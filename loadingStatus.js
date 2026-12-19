const statusLine = document.getElementById("status");

export function setStatus(text) {
  statusLine.textContent = text;
  statusLine.classList.remove("loading", "error");

  if (text.startsWith("Loading")) {
    statusLine.classList.add("loading");
  } else if (text) {
    statusLine.classList.add("error");
  }
}
