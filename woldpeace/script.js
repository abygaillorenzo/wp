// ===============================
// Global Fundraising Data
// ===============================
const targetAmount = 3000000;
let currentAmount = 1850000; // already collected
let totalDonors = 1850; // approx donor count


const progressBar = document.getElementById("progress-bar");
const totalDonorsEl = document.getElementById("total-donors");
const totalRaisedEl = document.getElementById("total-raised");
const progressPercentEl = document.getElementById("progress-percent");

function updateProgressBar() {
  const percent = Math.min((currentAmount / targetAmount) * 100, 100);
  progressBar.style.width = percent + "%";

  // Count-up effect
  const currentDisplay = parseInt(progressBar.dataset.value || 0, 10);
  const newValue = currentAmount;
  const step = Math.ceil((newValue - currentDisplay) / 20);
  let counter = currentDisplay;

  const interval = setInterval(() => {
    counter += step;
    if (counter >= newValue) {
      counter = newValue;
      clearInterval(interval);
    }
    progressBar.textContent = `$${counter.toLocaleString()} raised of $${targetAmount.toLocaleString()}`;
    progressBar.dataset.value = counter;
  }, 50);

  totalDonorsEl.textContent = totalDonors;
  totalRaisedEl.textContent = currentAmount.toLocaleString();
  progressPercentEl.textContent = percent.toFixed(1) + "%";
}

updateProgressBar();

// ===============================
// Modern Donors Feed
// ===============================
const donorFeedAlt = document.getElementById("donor-feed-alt");

function getInitials(name) {
  return name.split(" ").map(word => word[0]).join("").toUpperCase();
}

function timeAgo(seconds) {
  if (seconds < 5) return "just now";
  if (seconds < 60) return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.floor(seconds/60)}m ago`;
  return `${Math.floor(seconds/3600)}h ago`;
}

function addModernDonor(name, amount, message = "") {
  totalDonors++;
  currentAmount += amount;
  updateProgressBar();

  const initials = getInitials(name);
  const timestamp = Date.now();

  const donorCard = document.createElement("div");
  donorCard.classList.add("donor-card");
  donorCard.innerHTML = `
    <div class="donor-left">
      <div class="donor-avatar">${initials}</div>
      <div class="donor-info">
        <h4>${name}</h4>
        <small data-time="${timestamp}">just now</small>
        ${message ? `<div class="donor-message">${message}</div>` : ""}
      </div>
    </div>
    <div class="donor-amount">$${amount.toFixed(2)}</div>
  `;
  donorFeedAlt.insertBefore(donorCard, donorFeedAlt.firstChild);
}

// Update timestamps
setInterval(() => {
  const times = document.querySelectorAll(".donor-info small");
  times.forEach(t => {
    const seconds = Math.floor((Date.now() - t.dataset.time) / 1000);
    t.textContent = timeAgo(seconds);
  });
}, 5000);

// ===============================
// Simulate Donor Form
// ===============================
const simForm = document.getElementById("simulate-donor-form");
simForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("sim-name").value;
  const amount = parseFloat(document.getElementById("sim-amount").value);
  const message = document.getElementById("sim-message").value;
  if (name && amount) {
    addModernDonor(name, amount, message);
    simForm.reset();
  }
});

// ===============================
// Auto-Simulated Donations
// ===============================
const donorNames = ["Sophia", "Liam", "Olivia", "Noah", "Isabella", "Ethan", "Mia", "Lucas", "Amelia", "Aiden"];
const messages = ["Keep going!", "God bless", "Happy to help", "For the kids", "Peace and love", ""];

// ===============================
// Auto-Simulated Donations (tens & hundreds only)
// ===============================
setInterval(() => {
  const name = donorNames[Math.floor(Math.random() * donorNames.length)];
  const message = messages[Math.floor(Math.random() * messages.length)];

  // Preset more realistic amounts (tens & hundreds)
  const amounts = [10, 20, 21, 22, 23, 24, 25, 30, 50, 75, 100, 150, 200, 222, 231, 56, 300];
  const amount = amounts[Math.floor(Math.random() * amounts.length)];

  addModernDonor(name, amount, message);
}, 7000);


// ===============================
// Dynamic Supply Distribution
// ===============================
const supplies = [
  { img: "images/3.jpg", desc: "🍞 Distributed 500 food packages to families in need." },
  { img: "images/12.jpg", desc: "💧 Delivered clean drinking water to 200 households." },
  { img: "images/med.webp", desc: "💊 Supplied essential medicines and first aid kits to clinics." },
  { img: "images/clothes.webp", desc: "👕 Distributed clothing and blankets to children." },
  { img: "images/school.webp", desc: "📚 Provided 300 school kits to support education." },
  { img: "images/shelter.png", desc: "🏠 Set up 50 emergency shelters for families." }
];

const supplyGrid = document.getElementById("supply-grid");
supplies.forEach(item => {
  const div = document.createElement("div");
  div.classList.add("grid-item");
  div.innerHTML = `<img src="${item.img}" alt="Supply image"><p>${item.desc}</p>`;
  supplyGrid.appendChild(div);
});
// ===============================
// PayPal Integration + Donor Feed
// ===============================
if (document.getElementById("paypal-button-container")) {
  paypal.Buttons({
    style: {
      color: "blue",
      shape: "rect",
      label: "donate"
    },
    // Create the order
    createOrder: function(data, actions) {
      const amount = document.getElementById("paypal-amount").value || "10.00";
      return actions.order.create({
        purchase_units: [{
          amount: {
            value: amount
          },
          description: "Donation to World Peace Foundation"
        }]
      });
    },
    onApprove: function(data, actions) {
  return actions.order.capture().then(function(details) {
    const donorName = document.getElementById("paypal-name").value || details.payer.name.given_name || "Anonymous";
    const amount = parseFloat(document.getElementById("paypal-amount").value) || parseFloat(details.purchase_units[0].amount.value);
    const message = "Thank you for supporting World Peace! 🙏";

    // ✅ Save to backend
    fetch("http://localhost:4000/donation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: donorName, amount, message })
    })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        addModernDonor(donorName, amount, message);
        updateProgressBar();
      }
    })
    .catch(err => console.error("Save error:", err));

    alert(`Thank you, ${donorName}! Your donation of $${amount.toFixed(2)} has been received.`);

    document.getElementById("paypal-name").value = "";
    document.getElementById("paypal-amount").value = "";
  });
    }
  }).render("#paypal-button-container");
}
// Load donors from backend when site loads
fetch("http://localhost:4000/donors")
  .then(res => res.json())
  .then(data => {
    totalDonors = data.totalDonors;
    currentAmount = data.totalRaised;
    updateProgressBar();

    data.donors.forEach(d => {
      addModernDonor(d.name, d.amount, d.message);
    });
  })
  .catch(err => console.error("Load error:", err));
fetch("http://localhost:4000/donation", {
  method: "POST",
  headers: { "Content-Type": "application/json", "x-traffic-source": "frontend" },
  body: JSON.stringify({ name: donorName, amount, message, source: "frontend" })
})
// ===============================
// Thoughts & Opinions Section
// ===============================
const thoughtsForm = document.getElementById("thoughts-form");
const thoughtsFeed = document.getElementById("thoughts-feed");

if (thoughtsForm) {
  thoughtsForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const message = document.getElementById("thought-message").value.trim();
    if (!message) return;

    const card = document.createElement("div");
    card.classList.add("thought-card");
    card.textContent = message;

    thoughtsFeed.insertBefore(card, thoughtsFeed.firstChild);
    thoughtsForm.reset();
  });
}
