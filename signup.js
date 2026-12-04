
const API_URL = "https://foodloop-pcvk.onrender.com/api/auth";

const signupForm = document.getElementById("signupForm");
const authMessage = document.getElementById("authMessage");

signupForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim();
    const password = document.getElementById("signupPassword").value;
    const role = document.getElementById("signupRole").value;

    authMessage.textContent = "Creating your account...";
    authMessage.style.color = "#21834b";

    try {

        const response = await fetch(`${API_URL}/signup`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                name: name,
                email: email,
                password: password,
                role: role
            })

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Signup failed");
        }

        authMessage.textContent = "Account created successfully! Redirecting...";
        authMessage.style.color = "green";

        signupForm.reset();

        setTimeout(() => {
            window.location.href = "login.html";
        }, 1500);

    } catch (error) {

        authMessage.textContent = error.message;
        authMessage.style.color = "red";

    }

});
