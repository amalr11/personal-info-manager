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