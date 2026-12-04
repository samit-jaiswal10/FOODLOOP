const API_URL = "https://foodloop-pcvk.onrender.com/api/auth";

const loginForm = document.getElementById("loginForm");
const authMessage = document.getElementById("authMessage");

loginForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    authMessage.textContent = "Logging in...";
    authMessage.style.color = "#21834b";

    try {

        const response = await fetch(`${API_URL}/login`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                email: email,
                password: password
            })

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Login failed");
        }

        // Save JWT Token
        localStorage.setItem("foodloopToken", data.token);

        // Save User Details
        localStorage.setItem("foodloopUser", JSON.stringify(data.user));

        authMessage.textContent = "Login successful! Redirecting...";
        authMessage.style.color = "green";

        setTimeout(() => {

            if (data.user.role === "donor") {
                window.location.href = "donate.html";
            } else if (data.user.role === "receiver") {
                window.location.href = "receiver.html";
            } else {
            authMessage.textContent = "Invalid user role";
            }       

        }, 1000);

    } catch (error) {

        authMessage.textContent = error.message;
        authMessage.style.color = "red";

    }

});