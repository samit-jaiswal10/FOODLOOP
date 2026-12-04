
const API_URL = "https://foodloop-pcvk.onrender.com";

const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const filterButtons = document.querySelectorAll(".filter-btn");
const sortSelect = document.getElementById("sortSelect");
const noResults = document.getElementById("noResults");
const foodGrid = document.getElementById("foodGrid");

const modal = document.getElementById("rescueModal");
const selectedFood = document.getElementById("selectedFood");
const closeModal = document.getElementById("closeModal");
const confirmRescue = document.getElementById("confirmRescue");

let selectedCategory = "all";
let currentFood = null;
let allFoodCards = [];
let originalOrder = [];

function getCategory(category = "") {
    const value = category.toLowerCase();

    if (value.includes("cook") || value.includes("meal")) return "meals";
    if (value.includes("bakery")) return "bakery";
    if (value.includes("fruit")) return "fruits";
    if (value.includes("vegetable")) return "vegetables";

    return "all";
}

function createFoodCard(item) {
    const card = document.createElement("article");

    card.className = "food-card dynamic-food-card";
    card.dataset.category = getCategory(item.foodCategory);
    card.dataset.quantity = Number(item.foodQuantity);
    card.dataset.foodId = item._id;

    const imageSection = document.createElement("div");
    imageSection.className = "food-image";

    const emoji = document.createElement("span");

    const icons = {
        meals: "🍱",
        bakery: "🥐",
        fruits: "🍎",
        vegetables: "🥦",
        all: "🥗"
    };

    emoji.textContent = icons[card.dataset.category];
    emoji.style.cssText =
        "font-size:85px;display:flex;height:100%;align-items:center;justify-content:center;background:#edf7e7";

    imageSection.appendChild(emoji);

    const badge = document.createElement("span");
    badge.className = "food-badge";
    badge.textContent = item.foodCategory;
    imageSection.appendChild(badge);

    const details = document.createElement("div");
    details.className = "food-details";

    const top = document.createElement("div");
    top.className = "food-top";

    const categoryLabel = document.createElement("span");
    categoryLabel.className = "category-label";
    categoryLabel.textContent = item.foodCategory.toUpperCase();

    const availability = document.createElement("span");
    availability.className = "availability";
    availability.textContent = "Available";

    top.append(categoryLabel, availability);

    const title = document.createElement("h3");
    title.textContent = item.foodName;

    const provider = document.createElement("p");
    provider.className = "provider";
    provider.textContent = "📍 " + item.foodLocation;

    const info = document.createElement("div");
    info.className = "food-info";

    const quantity = document.createElement("span");
    quantity.textContent = "🍱 " + item.foodQuantity + " KG";

    const pickupDate = new Date(item.pickupTime);

    const pickup = document.createElement("span");
    pickup.textContent = "⏰ " +
        pickupDate.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        });

    info.append(quantity, pickup);

    const footer = document.createElement("div");
    footer.className = "food-footer";

    const deadlineInfo = document.createElement("div");

    const small = document.createElement("small");
    small.textContent = "Pickup time";

    const strong = document.createElement("strong");
    strong.textContent = pickupDate.toLocaleString();

    deadlineInfo.append(small, strong);

    const rescueButton = document.createElement("button");
    rescueButton.className = "rescue-btn";
    rescueButton.textContent = "Rescue →";

    rescueButton.addEventListener("click", () => {
        openRescueModal({
            id: item._id,
            name: item.foodName,
            type: "real"
        });
    });

    footer.append(deadlineInfo, rescueButton);

    details.append(top, title, provider, info, footer);

    if (item.foodDescription) {
        const description = document.createElement("p");
        description.className = "provider";
        description.textContent = item.foodDescription;
        details.appendChild(description);
    }

    card.append(imageSection, details);

    return card;
}

// LOAD FOOD FROM MONGODB
async function loadDonatedFood() {
    try {
        const response = await fetch(`${API_URL}/api/food/all`);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load food");
        }

        document.querySelectorAll(".dynamic-food-card").forEach(card => {
            card.remove();
        });

        const foods = data.foods || [];

        foods.forEach(item => {
            if (item.status !== "Available") return;

            foodGrid.appendChild(createFoodCard(item));
        });

        updateFoodCards();

        console.log("MongoDB food listings loaded:", foods.length);

    } catch (error) {
        console.error("Food loading error:", error);
        alert("Unable to connect to FOODLOOP server. Please try again.");
    }
}

function updateFoodCards() {
    allFoodCards = Array.from(
        foodGrid.querySelectorAll(".food-card")
    );

    originalOrder = [...allFoodCards];

    filterFood();
}

function filterFood() {
    const searchValue = searchInput.value.toLowerCase().trim();
    let visibleCount = 0;

    allFoodCards.forEach(card => {
        const name = card.querySelector("h3").textContent.toLowerCase();
        const provider = card.querySelector(".provider").textContent.toLowerCase();

        const matchesSearch =
            name.includes(searchValue) ||
            provider.includes(searchValue);

        const matchesCategory =
            selectedCategory === "all" ||
            card.dataset.category === selectedCategory;

        const matches = matchesSearch && matchesCategory;

        card.style.display = matches ? "block" : "none";

        if (matches) visibleCount++;
    });

    noResults.style.display = visibleCount === 0 ? "block" : "none";
    foodGrid.style.display = visibleCount === 0 ? "none" : "grid";
}

searchBtn.addEventListener("click", filterFood);
searchInput.addEventListener("input", filterFood);

filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        filterButtons.forEach(btn => btn.classList.remove("active"));

        button.classList.add("active");
        selectedCategory = button.dataset.category;

        filterFood();
    });
});

sortSelect.addEventListener("change", () => {
    if (sortSelect.value === "quantity") {
        allFoodCards.sort((a, b) =>
            Number(b.dataset.quantity) - Number(a.dataset.quantity)
        );
    } else {
        allFoodCards = [...originalOrder];
    }

    allFoodCards.forEach(card => foodGrid.appendChild(card));
    filterFood();
});

function openRescueModal(food) {
    currentFood = food;
    selectedFood.textContent = "You selected: " + food.name;

    const note = modal.querySelector(".modal-note");

    if (food.type === "real") {
        note.textContent = "Confirm your request to rescue this food.";
        confirmRescue.textContent = "Confirm Rescue Request";
    } else {
        note.textContent = "This is a sample listing. Real rescue requests are available for live food listings.";
        confirmRescue.textContent = "Demo Only";
    }

    modal.classList.add("show");
}

// DEMO CARD BUTTONS
document.querySelectorAll(".rescue-btn").forEach(button => {
    button.addEventListener("click", () => {
        openRescueModal({
            id: null,
            name: button.dataset.food,
            type: "demo"
        });
    });
});

function closeRescueModal() {
    modal.classList.remove("show");
    currentFood = null;
}

closeModal.addEventListener("click", closeRescueModal);

modal.addEventListener("click", event => {
    if (event.target === modal) closeRescueModal();
});

// REAL RESCUE REQUEST
confirmRescue.addEventListener("click", async () => {
    if (!currentFood) return;

    if (currentFood.type === "demo") {
        alert("This is a demo listing. Please rescue a live food listing.");
        return;
    }

    const token = localStorage.getItem("foodloopToken");
    const user = JSON.parse(localStorage.getItem("foodloopUser") || "null");

    if (!token || !user) {
        alert("Please login first to rescue food.");
        window.location.href = "login.html";
        return;
    }

    if (user.role !== "receiver") {
        alert("Only receiver accounts can rescue food.");
        return;
    }

    confirmRescue.disabled = true;
    confirmRescue.textContent = "Sending Request...";

    try {
        const response = await fetch(
            `${API_URL}/api/rescue/request/${currentFood.id}`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    requestMessage: "I would like to rescue this food."
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Rescue request failed");
        }

        alert("Rescue request submitted successfully! 🎉");

        closeRescueModal();
        await loadDonatedFood();

    } catch (error) {
        console.error("Rescue error:", error);
        alert(error.message);
    } finally {
        confirmRescue.disabled = false;
        confirmRescue.textContent = "Confirm Rescue Request";
    }
});

// INITIALIZE
loadDonatedFood();

console.log("FOODLOOP Explore System Initialized!");
