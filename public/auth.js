const form = document.getElementById("authForm");
const registerBtn = document.getElementById("registerBtn");
const message = document.getElementById("message");

async function send(url) {
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    });
    const data = await response.json();
    message.textContent = data.message;
    if(url==="/login"&&response.ok){
        window.location.href="/dashboard.html";
    }
  } catch (error) {
    message.textContent = "Could not reach the server";
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  send("/login");
});

registerBtn.addEventListener("click", () => send("/register"));