
const API_URL = "https://foodloop-pcvk.onrender.com";

const token = localStorage.getItem("foodloopToken");
const user = JSON.parse(localStorage.getItem("foodloopUser") || "null");

const requestList = document.getElementById("rescueRequestList");

if (!token || !user || user.role !== "receiver") {
    window.location.href = "login.html";
}

async function loadReceiverDashboard() {
    try {
        const response = await fetch(`${API_URL}/api/rescue/receiver`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to load requests");
        }

        const requests = data.requests || [];

        // Update statistics
        document.getElementById("totalRequests").textContent = requests.length;

        document.getElementById("pendingRequests").textContent =
            requests.filter(r => r.status === "Pending").length;

        document.getElementById("approvedRequests").textContent =
            requests.filter(r => r.status === "Approved").length;

        document.getElementById("completedRequests").textContent =
            requests.filter(r => r.status === "Completed").length;

        document.getElementById("rejectedRequests").textContent =
            requests.filter(r => r.status === "Rejected").length;

        renderRequests(requests);

    } catch (error) {
        requestList.innerHTML = `
            <p class="empty-message">
                ${error.message}
            </p>
        `;
    }
}

function renderRequests(requests) {

    if (!requests.length) {
        requestList.innerHTML = `
            <p class="empty-message">
                You haven't made any rescue requests yet.
                <br><br>
                Explore available food and make your first request!
            </p>
        `;
        return;
    }

    requestList.innerHTML = requests.map(request => {

        const food = request.food || {};
        const donor = request.donor || {};

        const status = (request.status || "Pending").toLowerCase();

        const requestDate = request.createdAt
            ? new Date(request.createdAt).toLocaleDateString("en-IN")
            : "Not available";

        const pickupTime = food.pickupTime
            ? new Date(food.pickupTime).toLocaleString("en-IN")
            : "Not available";

        return `
            <div class="request-card">

                <h3>${escapeHTML(food.foodName || "Food Item")}</h3>

                <p><strong>Category:</strong> ${escapeHTML(food.foodCategory || "N/A")}</p>

                <p><strong>Quantity:</strong> ${escapeHTML(food.foodQuantity || "N/A")}</p>

                <p><strong>Location:</strong> ${escapeHTML(food.foodLocation || "N/A")}</p>

                <p><strong>Pickup Time:</strong> ${escapeHTML(pickupTime)}</p>

                <p><strong>Donor:</strong> ${escapeHTML(donor.name || "Not available")}</p>

                <p><strong>Donor Email:</strong> ${escapeHTML(donor.email || "Not available")}</p>

                <p><strong>Request Date:</strong> ${escapeHTML(requestDate)}</p>

                <span class="status ${status}">
                    ${escapeHTML(request.status || "Pending")}
                </span>

            </div>
        `;

    }).join("");
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// Load dashboard
if (token && user && user.role === "receiver") {
    loadReceiverDashboard();
}
