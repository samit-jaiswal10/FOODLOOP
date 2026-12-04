
// ==========================================
// FOODLOOP - DONOR DASHBOARD (BACKEND CONNECTED)
// ==========================================

const API_URL = "https://foodloop-pcvk.onrender.com";

const token = localStorage.getItem("foodloopToken");
const user = JSON.parse(localStorage.getItem("foodloopUser") || "null");

const donationForm = document.getElementById("donationForm");
const foodListings = document.getElementById("foodListings");

const totalDonations = document.getElementById("totalDonations");
const totalQuantity = document.getElementById("totalQuantity");
const activeListings = document.getElementById("activeListings");

let donations = [];
let rescueRequests = [];

// ==========================================
// API HELPER
// ==========================================

async function apiRequest(endpoint, options = {}) {
    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            ...(options.headers || {})
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong!");
    }

    return data;
}

// ==========================================
// LOAD DONOR DASHBOARD DATA
// ==========================================

async function loadDashboard() {
    if (!token || !user || user.role !== "donor") {
        alert("Please login using your Donor account.");
        window.location.href = "login.html";
        return;
    }

    try {
        const [foodData, requestData] = await Promise.all([
            apiRequest("/api/food/my-listings"),
            apiRequest("/api/rescue/donor")
        ]);

        donations = foodData.foods || [];
        rescueRequests = requestData.requests || [];

        displayListings();
        updateDashboard();
        renderRescueRequests();
        renderImpactAnalytics();

        console.log("FOODLOOP Donor Dashboard Connected!");

    } catch (error) {
        console.error("Dashboard loading error:", error);
        alert("Dashboard loading failed: " + error.message);
    }
}

// ==========================================
// DASHBOARD STATISTICS
// ==========================================

function updateDashboard() {
    totalDonations.textContent = donations.length;

    const quantity = donations.reduce((sum, item) => {
        return sum + Number(item.foodQuantity || 0);
    }, 0);

    totalQuantity.textContent = quantity.toFixed(1) + " kg";

    activeListings.textContent = donations.filter(
        item => item.status === "Available"
    ).length;
}

// ==========================================
// DISPLAY FOOD LISTINGS
// ==========================================

function displayListings() {
    foodListings.innerHTML = "";

    if (donations.length === 0) {
        foodListings.innerHTML = `
            <p class="empty-message">
                No donations yet. Start by adding your first food listing!
            </p>
        `;
        return;
    }

    donations.forEach(item => {
        const card = document.createElement("div");
        card.className = "stat-card";

        const title = document.createElement("h3");
        title.textContent = item.foodName;

        const category = document.createElement("p");
        category.textContent = "Category: " + item.foodCategory;

        const quantity = document.createElement("p");
        quantity.textContent = "Quantity: " + item.foodQuantity + " kg";

        const location = document.createElement("p");
        location.textContent = "Location: " + item.foodLocation;

        const pickup = document.createElement("p");
        pickup.textContent =
            "Pickup: " + new Date(item.pickupTime).toLocaleString();

        const status = document.createElement("p");
        status.textContent = "Status: " + item.status;

        const description = document.createElement("p");
        description.textContent =
            item.foodDescription || "No additional details.";

        card.append(
            title,
            category,
            quantity,
            location,
            pickup,
            status,
            description
        );

        foodListings.appendChild(card);
    });
}

// ==========================================
// ADD FOOD DONATION
// ==========================================

if (donationForm) {
    donationForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const foodName =
            document.getElementById("foodName").value.trim();

        const foodCategory =
            document.getElementById("foodCategory").value;

        const foodQuantity =
            Number(document.getElementById("foodQuantity").value);

        const pickupTime =
            document.getElementById("pickupTime").value;

        const foodLocation =
            document.getElementById("foodLocation").value.trim();

        const foodDescription =
            document.getElementById("foodDescription").value.trim();

        if (
            !foodName ||
            !foodCategory ||
            !foodQuantity ||
            !pickupTime ||
            !foodLocation
        ) {
            alert("Please fill all required fields!");
            return;
        }

        if (foodQuantity <= 0) {
            alert("Please enter a valid food quantity!");
            return;
        }

        if (new Date(pickupTime) <= new Date()) {
            alert("Pickup time must be in the future!");
            return;
        }

        const donationData = {
            foodName,
            foodCategory,
            foodQuantity,
            pickupTime,
            foodLocation,
            foodDescription
        };

        try {
            await apiRequest("/api/food/add", {
                method: "POST",
                body: JSON.stringify(donationData)
            });

            alert("Food donation published successfully! 🎉");

            donationForm.reset();
            await loadDashboard();

        } catch (error) {
            alert("Donation failed: " + error.message);
        }
    });
}

// ==========================================
// RESCUE REQUEST MANAGEMENT
// ==========================================

function renderRescueRequests() {
    const pending = rescueRequests.filter(
        item => item.status === "Pending"
    ).length;

    const approved = rescueRequests.filter(
        item => item.status === "Approved"
    ).length;

    const completed = rescueRequests.filter(
        item => item.status === "Completed"
    ).length;

    document.getElementById("pendingRequests").textContent = pending;
    document.getElementById("approvedRequests").textContent = approved;
    document.getElementById("completedRequests").textContent = completed;

    const container = document.getElementById("rescueRequestList");

    container.innerHTML = "";

    if (rescueRequests.length === 0) {
        container.textContent = "No rescue requests received yet.";
        return;
    }

    rescueRequests.forEach(request => {
        const card = document.createElement("div");
        card.className = "request-card";

        const foodName = request.food?.foodName || "Food Listing";

        const title = document.createElement("h3");
        title.textContent = "🍱 " + foodName;

        const receiver = document.createElement("p");
        receiver.textContent =
            "Requested by: " +
            (request.receiver?.name || "Receiver");

        const date = document.createElement("p");
        date.textContent =
            "Requested: " +
            new Date(request.createdAt).toLocaleString();

        const status = document.createElement("span");
        status.className = "request-status";
        status.textContent = request.status;

        card.append(title, receiver, date, status);

        // APPROVE / REJECT BUTTONS
        if (request.status === "Pending") {
            const actions = document.createElement("div");
            actions.className = "request-actions";

            const approve = document.createElement("button");
            approve.className = "approve-btn";
            approve.textContent = "Approve";

            approve.addEventListener("click", () => {
                updateRequestStatus(request._id, "Approved");
            });

            const reject = document.createElement("button");
            reject.className = "reject-btn";
            reject.textContent = "Reject";

            reject.addEventListener("click", () => {
                updateRequestStatus(request._id, "Rejected");
            });

            actions.append(approve, reject);
            card.appendChild(actions);
        }

        // MARK AS COMPLETED BUTTON
        else if (request.status === "Approved") {
            const actions = document.createElement("div");
            actions.className = "request-actions";

            const complete = document.createElement("button");
            complete.className = "approve-btn";
            complete.textContent = "Mark as Completed";

            complete.addEventListener("click", () => {
                updateRequestStatus(request._id, "Completed");
            });

            actions.appendChild(complete);
            card.appendChild(actions);
        }

        container.appendChild(card);
    });
}

// ==========================================
// UPDATE REQUEST STATUS
// ==========================================

async function updateRequestStatus(requestId, newStatus) {
    const confirmAction = confirm(
        `Are you sure you want to mark this request as ${newStatus}?`
    );

    if (!confirmAction) return;

    try {
        const result = await apiRequest(
            `/api/rescue/update-status/${requestId}`,
            {
                method: "PUT",
                body: JSON.stringify({ status: newStatus })
            }
        );

        alert(result.message || `Request ${newStatus}!`);

        await loadDashboard();

    } catch (error) {
        alert("Request update failed: " + error.message);
    }
}

// ==========================================
// IMPACT ANALYTICS
// ==========================================

function renderImpactAnalytics() {
    const completedRequests = rescueRequests.filter(
        request => request.status === "Completed"
    );

    const rescuedWeight = completedRequests.reduce(
        (total, request) => {
            return total + Number(
                request.food?.foodQuantity || 0
            );
        },
        0
    );

    document.getElementById("rescuedWeight").textContent =
        rescuedWeight.toFixed(1) + " kg";

    document.getElementById("successfulRescues").textContent =
        completedRequests.length;

    document.getElementById("activeFoodCount").textContent =
        donations.filter(item => item.status === "Available").length;

    const chart = document.getElementById("monthlyAnalytics");

    chart.innerHTML = "";

    const monthlyData = {};

    for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setDate(1);
        date.setMonth(date.getMonth() - i);

        const key =
            date.getFullYear() + "-" +
            String(date.getMonth() + 1).padStart(2, "0");

        monthlyData[key] = {
            label: date.toLocaleString("en", { month: "short" }),
            count: 0
        };
    }

    completedRequests.forEach(request => {
        const date = new Date(request.updatedAt || request.createdAt);

        const key =
            date.getFullYear() + "-" +
            String(date.getMonth() + 1).padStart(2, "0");

        if (monthlyData[key]) {
            monthlyData[key].count++;
        }
    });

    const values = Object.values(monthlyData);

    const maxValue = Math.max(
        1,
        ...values.map(item => item.count)
    );

    values.forEach(item => {
        const column = document.createElement("div");
        column.className = "month-bar-item";

        const count = document.createElement("strong");
        count.textContent = item.count;

        const bar = document.createElement("div");
        bar.className = "month-bar";

        bar.style.height =
            Math.max(4, (item.count / maxValue) * 150) + "px";

        const label = document.createElement("span");
        label.textContent = item.label;

        column.append(count, bar, label);
        chart.appendChild(column);
    });
}

// ==========================================
// INITIALIZE DASHBOARD
// ==========================================

loadDashboard();
