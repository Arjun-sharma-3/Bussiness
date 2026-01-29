let inventions = JSON.parse(localStorage.getItem("inventions") || "[]");
let isLogin = true;

const grid = document.getElementById("inventionsGrid");
const form = document.getElementById("inventionForm");
const successMessage = document.getElementById("successMessage");

const authModal = document.getElementById("authModal");
const authTitle = document.getElementById("authTitle");
const authUsername = document.getElementById("authUsername");
const authPassword = document.getElementById("authPassword");

const loginBtn = document.getElementById("loginBtn");
const logoutBtn = document.getElementById("logoutBtn");

const profileModal = document.getElementById("profileModal");
const myIdeas = document.getElementById("myIdeas");
const profileUser = document.getElementById("profileUser");
const profilePhoto = document.getElementById("profilePhoto");
const bgTheme = document.getElementById("bgTheme");

// AI
const aiInput = document.getElementById("aiInput");
const aiResponse = document.getElementById("aiResponse");

function aiQuery(e){
    if(e.key === "Enter"){
        const q = aiInput.value.toLowerCase();
        let res = "Sorry, I have no idea.";
        if(q.includes("purpose?")) res = "💡 You could post your invention over here and get other people advice for your invention by getting vote.";
        if(q.includes("health")) res = "💡 How about wearable health devices or telemedicine?";
        if(q.includes("education")) res = "💡 Virtual learning tools or interactive apps!";
        if(q.includes("environment")) res = "💡 Renewable energy or waste reduction ideas!";
        aiResponse.innerText = res;
        aiInput.value = "";
    }
}

// AUTH FUNCTIONS
function openAuth() { authModal.style.display = "flex"; }
function switchAuth() { isLogin = !isLogin; authTitle.innerText = isLogin ? "Login" : "Sign Up"; }
function closeAuth() { authModal.style.display = "none"; }

function handleAuth(){
    let users = JSON.parse(localStorage.getItem("users") || "{}");
    const u = authUsername.value;
    const p = authPassword.value;

    if(isLogin){
        if(users[u] === p){
            localStorage.setItem("currentUser", u);
            closeAuth();
            updateUI();
        } else alert("Invalid login");
    } else {
        if(users[u]) alert("User exists");
        else{
            users[u] = p;
            localStorage.setItem("users", JSON.stringify(users));
            alert("Signup successful");
            switchAuth();
        }
    }
}

function logout(){
    localStorage.removeItem("currentUser");
    updateUI();
}

function updateUI(){
    const user = localStorage.getItem("currentUser");
    loginBtn.style.display = user ? "none" : "inline-block";
    logoutBtn.style.display = user ? "inline-block" : "none";
}

updateUI();

// INVENTIONS
form.addEventListener("submit", e=>{
    e.preventDefault();
    const user = localStorage.getItem("currentUser");
    if(!user) return alert("Login first!");

    inventions.push({
        id: Date.now(),
        name: document.getElementById("inventionName").value,
        description: document.getElementById("inventionDescription").value,
        category: document.getElementById("category").value,
        inventor: user,
        votes: 0
    });

    save();
    form.reset();
    successMessage.style.display = "block";
    setTimeout(()=> successMessage.style.display="none",2000);
});

function save() {
    // Save the updated array to browser memory
    localStorage.setItem("inventions", JSON.stringify(inventions));
    
    // Refresh the cards on the screen
    displayInventions();
    
    // Refresh the bar graph
    if (typeof renderChart === "function") {
        renderChart();
    }
}

function displayInventions() {
    const grid = document.getElementById("inventionsGrid");
    const selectedCategory = document.getElementById("filterCategory").value;
    grid.innerHTML = "";

    // Sort by votes first (High to Low)
    let sortedList = [...inventions].sort((a, b) => b.votes - a.votes);

    // Then prioritize the selected category
    if (selectedCategory !== "All") {
        sortedList.sort((a, b) => {
            if (a.category === selectedCategory && b.category !== selectedCategory) return -1;
            if (a.category !== selectedCategory && b.category === selectedCategory) return 1;
            return 0;
        });
    }

    sortedList.forEach(inv => {
    const card = document.createElement("div");
    card.className = "card";
    if (inv.category === selectedCategory) card.style.border = "2px solid #f5576c";

    card.innerHTML = `
        <div class="card-content">
            <div class="card-header-flex">
                <span class="category-tag">${inv.category}</span>
                <button class="delete-btn" onclick="deleteInvention(${inv.id})">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
            <h3>${inv.name}</h3>
            <p>${inv.description}</p>
            <div class="card-footer">
                <button onclick="vote(${inv.id})">❤️ ${inv.votes}</button>
            </div>
        </div>`;
    grid.appendChild(card);
});

    renderChart(); // .Refresh.chart .whenever.list . updates
}


function vote(id) {
    // 1. Find the invention in the list
    const inv = inventions.find(i => i.id === id);
    
    if (inv) {
        // 2. Simply increase the vote count
        inv.votes++;
        
        // 3. Save to local storage and refresh the UI/Chart
        save(); 
    }
}

function deleteInvention(id) {
    if (confirm("Are you sure you want to delete this invention?")) {
        // Filter out the invention with the matching ID
        inventions = inventions.filter(inv => inv.id !== id);
        
        // Save the updated list back to LocalStorage
        localStorage.setItem("inventions", JSON.stringify(inventions));
        
        // Refresh the display
        displayInventions();
    }
}

// PROFILE
// Replace your existing showProfile function
function showProfile(){
    const user = localStorage.getItem("currentUser");
    if(!user) return alert("Login first");
    profileUser.innerText = user;

    myIdeas.innerHTML = inventions.filter(i=>i.inventor===user).map(i=>`<p>💡 ${i.name}</p>`).join("");
    
    // REMOVED the bgTheme.value lines that were causing the crash
    profileModal.style.display = "flex";
}

// Replace your toggleDarkMode and changeBackground logic
function toggleDarkMode() {
    let currentTheme = localStorage.getItem("bgTheme") || "default";
    let newTheme = (currentTheme === "dark") ? "default" : "dark";
    localStorage.setItem("bgTheme", newTheme);
    applyTheme(newTheme);
}

function applyTheme(val) {
    const body = document.body;
    const darkToggleBtn = document.querySelector(".dark-toggle");

    if(val === "dark") {
        body.style.background = "#0a0a0a";
        if(darkToggleBtn) darkToggleBtn.innerText = "☀️";
    } else {
        body.style.background = "url('https://images.unsplash.com/photo-1605902711622-cfb43c443a97?auto=format&fit=crop&w=1470&q=80') no-repeat center center fixed";
        body.style.backgroundSize = "cover";
        if(darkToggleBtn) darkToggleBtn.innerText = "🌙";
    }
}

// Add this to make sure the theme loads when the page opens
window.addEventListener('DOMContentLoaded', (event) => {
    const savedTheme = localStorage.getItem("bgTheme") || "default";
    applyTheme(savedTheme);
});

function closeProfile(){ profileModal.style.display="none"; }

// BACKGROUND THEME
function changeBackground(){
    const val = bgTheme.value;
    localStorage.setItem("bgTheme", val);
    if(val==="light") document.body.style.background = "#f0f0f0";
    else if(val==="dark") document.body.style.background = "#0a0a0a";
    else document.body.style.background = "url('https://images.unsplash.com/photo-1605902711622-cfb43c443a97?auto=format&fit=crop&w=1470&q=80') no-repeat center center fixed";
}

function toggleDarkMode() {
    // Get the current theme or default to 'light'
    let currentTheme = localStorage.getItem("bgTheme") || "default";
    
    // Switch between default/light and dark
    let newTheme = (currentTheme === "dark") ? "default" : "dark";
    
    // Update storage and apply background
    localStorage.setItem("bgTheme", newTheme);
    applyTheme(newTheme);
}

// Separate the application of the theme so it can be called on load
function applyTheme(val) {
    const body = document.body;
    const darkToggleBtn = document.querySelector(".dark-toggle");

    if(val === "dark") {
        body.classList.add("dark-mode"); // This tells CSS to change the footer
        body.style.background = "#0a0a0a";
        if(darkToggleBtn) darkToggleBtn.innerText = "☀️";
    } else {
        body.classList.remove("dark-mode"); // This tells CSS to use light mode footer
        body.style.background = "url('https://images.unsplash.com/photo-1605902711622-cfb43c443a97?auto=format&fit=crop&w=1470&q=80') no-repeat center center fixed";
        body.style.backgroundSize = "cover";
        if(darkToggleBtn) darkToggleBtn.innerText = "🌙";
    }
}

// Call applyTheme on page load to remember user preference
window.onload = () => {
    const savedTheme = localStorage.getItem("bgTheme") || "default";
    applyTheme(savedTheme);
};

// CHART
let chart; 
function renderChart() {
    const canvas = document.getElementById('ideasChart');
    if (!canvas) return; // Fix: stops error if chart isn't found

    const ctx = canvas.getContext('2d');
    const labels = inventions.map(i => i.name);
    const data = inventions.map(i => i.votes);

    if (chart) chart.destroy();

    chart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Votes',
                data: data,
                backgroundColor: '#f5576c',
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}

// This runs everything when you open the site
window.onload = () => {
    displayInventions();
};

display();
// This runs the graph when the page first loads
renderChart();

function openProfile() {
    const modal = document.getElementById("profileModal");
    if (modal) {
        modal.style.display = "block";
        document.body.style.overflow = "hidden"; // Stops page from scrolling
    }
}

function closeProfile() {
    const modal = document.getElementById("profileModal");
    if (modal) {
        modal.style.display = "none";
        document.body.style.overflow = "auto"; // Lets page scroll again
    }
}

// Function to apply Custom Image URL
function applyCustomBg() {
    const url = document.getElementById('bgUrlInput').value;
    
    if (url.trim() === "") {
        // Reset to default if blank
        document.body.style.backgroundImage = "";
        document.body.classList.remove('custom-bg');
        localStorage.removeItem('customBgUrl');
        alert("Background reset to default!");
    } else {
        // Apply the URL
        document.body.style.backgroundImage = `url('${url}')`;
        document.body.classList.add('custom-bg');
        localStorage.setItem('customBgUrl', url);
    }
}

// Function to handle Light/Dark Mode
function setTheme(mode) {
    // Remove custom background when switching standard modes
    document.body.style.backgroundImage = "";
    document.body.classList.remove('custom-bg');
    localStorage.removeItem('customBgUrl');

    if (mode === 'dark') {
        document.body.classList.add('dark-mode');
        localStorage.setItem('theme', 'dark');
    } else {
        document.body.classList.remove('dark-mode');
        localStorage.setItem('theme', 'light');
    }
}

// LOAD SAVED THEME ON STARTUP
window.addEventListener('DOMContentLoaded', () => {
    const savedBg = localStorage.getItem('customBgUrl');
    const savedTheme = localStorage.getItem('theme');

    if (savedBg) {
        document.body.style.backgroundImage = `url('${savedBg}')`;
        document.body.classList.add('custom-bg');
    } else if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
    }
});

function openProfile() {
    const modal = document.getElementById("profileModal");
    if (modal) {
        modal.style.display = "block";
        document.body.style.overflow = "hidden";
    }
}

function closeProfile() {
    const modal = document.getElementById("profileModal");
    if (modal) {
        modal.style.display = "none";
        document.body.style.overflow = "auto";
    }
}

function applyCustomBg() {
    const url = document.getElementById('bgUrlInput').value;
    if (url.trim() === "") {
        document.body.style.backgroundImage = "";
        localStorage.removeItem('customBgUrl');
    } else {
        document.body.style.backgroundImage = `url('${url}')`;
        localStorage.setItem('customBgUrl', url);
    }
}

function setTheme(mode) {
    document.body.style.backgroundImage = ""; // Clear custom URL
    if (mode === 'dark') {
        document.body.classList.add('dark-mode');
    } else {
        document.body.classList.remove('dark-mode');
    }
}

