async function loadUser() {
  const response = await fetch("/me");
  if (!response.ok) {
    window.location.href = "/";
    return;
  }
  const user = await response.json();
  document.getElementById("welcome").textContent = `Welcome, ${user.username}`;
}

document.getElementById("logoutBtn").addEventListener("click", async () => {
  await fetch("/logout", { method: "POST" });
  window.location.href = "/";
});

loadUser();

const entryForm = document.getElementById("entryForm");
const entryList = document.getElementById("entryList");
const message = document.getElementById("message");
let editingId = null;
let allEntries = [];

async function loadEntries() {
  const response = await fetch("/entries");
  if (!response.ok) return;
  allEntries = await response.json();
  renderEntries();
}

function renderEntries() {
  const text = document.getElementById("search").value.trim().toLowerCase();
  const category = document.getElementById("filter").value;

  const shown = allEntries.filter((entry) =>
    entry.title.toLowerCase().includes(text) &&
    (category === "" || entry.category === category)
  );

  entryList.replaceChildren();
  for (const entry of shown) {
    const li = document.createElement("li");
    li.textContent = `${entry.title} (${entry.category}): ${entry.value}`;

    const editBtn = document.createElement("button");
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => {
      editingId = entry.id;
      document.getElementById("title").value = entry.title;
      document.getElementById("category").value = entry.category;
      document.getElementById("value").value = entry.value;
      message.textContent = "Editing: change the fields and press Save";
    });
    li.appendChild(editBtn);

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", async () => {
      if (!confirm("Delete this entry?")) return;
      if (editingId === entry.id) {
        editingId = null;
        entryForm.reset();
      }
      const response = await fetch(`/entries/${entry.id}`, { method: "DELETE" });
      const data = await response.json();
      message.textContent = data.message;
      loadEntries();
    });
    li.appendChild(deleteBtn);

    entryList.appendChild(li);
  }
}

entryForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const url = editingId ? `/entries/${editingId}` : "/entries";
  const response = await fetch(url, {
    method: editingId ? "PUT" : "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: document.getElementById("title").value,
      category: document.getElementById("category").value,
      value: document.getElementById("value").value
    })
  });
  const data = await response.json();
  message.textContent = data.message;

  if (response.ok) {
    editingId = null;
    entryForm.reset();
    loadEntries();
  }
});

document.getElementById("search").addEventListener("input", renderEntries);
document.getElementById("filter").addEventListener("change", renderEntries);

loadEntries();