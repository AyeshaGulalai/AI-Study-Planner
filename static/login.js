const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");

if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const email = document.getElementById("loginEmail").value.trim().toLowerCase();
        const password = document.getElementById("loginPassword").value;
        const submitButton = loginForm.querySelector("button[type='submit']");
        submitButton.disabled = true;
        submitButton.classList.add("loading");
        submitButton.textContent = "Signing in";

        loginMessage.textContent = "";
        loginMessage.className = "message";

        try {
            const response = await fetch("/api/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password })
            });
            const data = await response.json();

            if (!response.ok) {
                loginMessage.textContent = data.error || "Unable to log in.";
                loginMessage.className = "message error";
                submitButton.disabled = false;
                submitButton.classList.remove("loading");
                submitButton.textContent = "Login";
                return;
            }

            if (data.status === "success") {
                loginMessage.textContent = "Login successful!";
                loginMessage.className = "message success";
                window.location.href = data.redirect || "/dashboard";
                return;
            }
        } catch (error) {
            loginMessage.textContent = "Unable to log in. Please try again.";
            loginMessage.className = "message error";
            submitButton.disabled = false;
            submitButton.classList.remove("loading");
            submitButton.textContent = "Login";
        }
    });
}
