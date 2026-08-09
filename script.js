// ===========================
// script.js
// Main JavaScript for Rehbar — Business Directory
// ===========================

// This array will hold all the business objects after CSV is loaded
var allBusinesses = [];

// ---- Theme Toggle Setup ----
// Check if user previously picked a theme
var themeToggle = document.querySelector("#theme-toggle");
var toggleIcon = document.querySelector("#toggle-icon");
var savedTheme = localStorage.getItem("theme");

// Apply saved theme on page load (default is light)
if (savedTheme === "dark") {
    document.body.setAttribute("data-theme", "dark");
    toggleIcon.textContent = "🌙";
}

// Grab references to the HTML elements we need
var categoryFilter = document.querySelector("#category-filter");
var cityFilter = document.querySelector("#city-filter");
var searchBox = document.querySelector("#search-box");
var cardsGrid = document.querySelector("#cards-grid");
var resultCount = document.querySelector("#result-count");

// Modal elements
var modalOverlay = document.querySelector("#modal-overlay");
var modalCloseBtn = document.querySelector("#modal-close-btn");
var modalHeader = document.querySelector("#modal-header");
var modalIcon = document.querySelector("#modal-icon");
var modalName = document.querySelector("#modal-name");
var modalCategoryLabel = document.querySelector("#modal-category-label");
var modalCity = document.querySelector("#modal-city");
var modalContact = document.querySelector("#modal-contact");
var modalAddress = document.querySelector("#modal-address");
var modalDescription = document.querySelector("#modal-description");


// ---- Helper: Get emoji icon for a category ----

function getCategoryIcon(category) {
    if (category === "Hotel") return "🏨";
    if (category === "Restaurant") return "🍽️";
    if (category === "IT Company") return "💻";
    return "🏢";
}

// ---- Helper: Get badge CSS class for a category ----

function getBadgeClass(category) {
    if (category === "Hotel") return "badge-hotel";
    if (category === "Restaurant") return "badge-restaurant";
    if (category === "IT Company") return "badge-it";
    return "";
}

// ---- Helper: Get modal header background color for a category ----

function getCategoryColor(category) {
    if (category === "Hotel") return "#1D4533";
    if (category === "Restaurant") return "#5E3122";
    if (category === "IT Company") return "#8b6914";
    return "#1D4533";
}


// ---- Step 1: Load CSV using PapaParse ----

Papa.parse("businesses_pakistan.csv", {
    download: true,    // tell PapaParse to fetch the file
    header: true,      // first row is column names
    skipEmptyLines: true,
    complete: function(results) {
        // Save parsed data into our array
        allBusinesses = results.data;
        console.log("Loaded " + allBusinesses.length + " businesses from CSV");

        // Populate the city dropdown from the data
        populateCityDropdown();

        // Show all cards initially
        filterAndDisplay();
    },
    error: function(err) {
        console.log("Error loading CSV:", err);
        cardsGrid.innerHTML = "<p id='no-results'>Failed to load business data. Make sure businesses_pakistan.csv is in the same folder and you are using a local server.</p>";
    }
});


// ---- Step 2: Populate the City dropdown from CSV data ----

function populateCityDropdown() {
    // Collect unique city names
    var cities = [];

    for (var i = 0; i < allBusinesses.length; i++) {
        var city = allBusinesses[i].City;
        // Only add if we haven't seen this city before
        if (city && cities.indexOf(city) === -1) {
            cities.push(city);
        }
    }

    // Sort cities alphabetically
    cities.sort();

    // Add each city as an <option> to the dropdown
    for (var j = 0; j < cities.length; j++) {
        var option = document.createElement("option");
        option.value = cities[j];
        option.textContent = cities[j];
        cityFilter.appendChild(option);
    }
}


// ---- Step 3: Filter businesses based on current selections ----

function getFilteredBusinesses() {
    var selectedCategory = categoryFilter.value;
    var selectedCity = cityFilter.value;
    var keyword = searchBox.value.toLowerCase().trim();

    var filtered = [];

    for (var i = 0; i < allBusinesses.length; i++) {
        var biz = allBusinesses[i];

        // Check category filter
        if (selectedCategory !== "All" && biz.Category !== selectedCategory) {
            continue; // skip this one
        }

        // Check city filter
        if (selectedCity !== "All" && biz.City !== selectedCity) {
            continue;
        }

        // Check keyword search (match against name or description)
        if (keyword !== "") {
            var name = biz.Name.toLowerCase();
            var desc = biz.Description.toLowerCase();
            if (name.indexOf(keyword) === -1 && desc.indexOf(keyword) === -1) {
                continue;
            }
        }

        // If we get here, the business passed all filters
        filtered.push(biz);
    }

    return filtered;
}


// ---- Step 4: Display business cards in the grid ----

function displayCards(businesses) {
    // Clear old cards
    cardsGrid.innerHTML = "";

    // If no results, show a message
    if (businesses.length === 0) {
        cardsGrid.innerHTML = "<p id='no-results'>No businesses found matching your filters.</p>";
        resultCount.textContent = "Showing 0 businesses";
        return;
    }

    // Create a card for each business
    for (var i = 0; i < businesses.length; i++) {
        var biz = businesses[i];
        var card = createCard(biz);
        cardsGrid.appendChild(card);
    }

    // Update the result count text
    resultCount.textContent = "Showing " + businesses.length + " business" + (businesses.length !== 1 ? "es" : "");
}


// ---- Helper: Create a single card element ----

function createCard(biz) {
    var card = document.createElement("div");
    card.className = "card";

    // Get the icon and badge class for this category
    var icon = getCategoryIcon(biz.Category);
    var badgeClass = getBadgeClass(biz.Category);

    // Build the card HTML with icon, badge, city, and contact
    card.innerHTML =
        "<div class='card-header'>" +
            "<span class='card-icon'>" + icon + "</span>" +
            "<h3>" + escapeHtml(biz.Name) + "</h3>" +
        "</div>" +
        "<span class='card-badge " + badgeClass + "'>" + escapeHtml(biz.Category) + "</span>" +
        "<p class='card-detail'><span class='detail-icon'>📍</span>" + escapeHtml(biz.City) + "</p>" +
        "<p class='card-detail'><span class='detail-icon'>📞</span>" + escapeHtml(biz.Contact) + "</p>";

    // When user clicks the card, open the modal with this business's details
    card.addEventListener("click", function() {
        openModal(biz);
    });

    return card;
}


// ---- Step 5: Filter + Display combined (called whenever a filter changes) ----

function filterAndDisplay() {
    var filtered = getFilteredBusinesses();
    displayCards(filtered);
}


// ---- Step 6: Set up event listeners for the filters ----

categoryFilter.addEventListener("change", function() {
    filterAndDisplay();
});

cityFilter.addEventListener("change", function() {
    filterAndDisplay();
});

// Filter as the user types (live search)
searchBox.addEventListener("input", function() {
    filterAndDisplay();
});


// ---- Step 7: Modal open / close ----

function openModal(biz) {
    // Set the modal header background color based on category
    var headerColor = getCategoryColor(biz.Category);
    modalHeader.style.backgroundColor = headerColor;

    // Set icon and name
    modalIcon.textContent = getCategoryIcon(biz.Category);
    modalName.textContent = biz.Name;
    modalCategoryLabel.textContent = biz.Category;

    // Fill in the body details
    modalCity.textContent = biz.City;
    modalContact.textContent = biz.Contact;
    modalAddress.textContent = biz.Address;
    modalDescription.textContent = biz.Description;

    // Show the modal with animation
    // First remove hidden, then add visible on next frame for the transition
    modalOverlay.classList.remove("hidden");
    // Small timeout so the browser registers the display change before animating
    setTimeout(function() {
        modalOverlay.classList.add("visible");
    }, 10);
}

function closeModal() {
    // Remove visible class to trigger fade-out
    modalOverlay.classList.remove("visible");
    // After animation finishes, fully hide it
    setTimeout(function() {
        modalOverlay.classList.add("hidden");
    }, 250);
}

// Close button click
modalCloseBtn.addEventListener("click", function() {
    closeModal();
});

// Also close if user clicks outside the modal box (on the overlay)
modalOverlay.addEventListener("click", function(e) {
    if (e.target === modalOverlay) {
        closeModal();
    }
});


// ---- Utility: Escape HTML to prevent injection ----
// (basic safety — replaces < > & " with safe versions)

function escapeHtml(text) {
    if (!text) return "";
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}


// ---- Step 8: Theme Toggle (Light / Dark) ----

themeToggle.addEventListener("click", function() {
    // Check current theme
    var currentTheme = document.body.getAttribute("data-theme");

    // Add spin animation to the button
    themeToggle.classList.add("spin");

    // Remove the spin class after the animation finishes
    setTimeout(function() {
        themeToggle.classList.remove("spin");
    }, 400);

    if (currentTheme === "dark") {
        // Switch to light
        document.body.removeAttribute("data-theme");
        toggleIcon.textContent = "☀️";
        localStorage.setItem("theme", "light");
    } else {
        // Switch to dark
        document.body.setAttribute("data-theme", "dark");
        toggleIcon.textContent = "🌙";
        localStorage.setItem("theme", "dark");
    }
});
