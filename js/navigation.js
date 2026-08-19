const NAVIGATION = [
    { file: "dashboard.html", number: "01", label: "Control Center" },
    { file: "roadmap.html", number: "02", label: "Career Roadmap" },
    { file: "tasks.html", number: "03", label: "Task Desk" },
    { file: "skills.html", number: "04", label: "Skill Matrix" },
    { file: "readiness.html", number: "05", label: "Readiness" },
    { file: "analytics.html", number: "06", label: "Analytics" },
    { file: "consistency.html", number: "07", label: "Consistency" },
    { file: "achievements.html", number: "08", label: "Achievements" },
    { file: "history.html", number: "09", label: "History" },
    { file: "recommendations.html", number: "10", label: "Recommendations" },
    { file: "career-goals.html", number: "11", label: "Career Goal" }
];

function protectPage() {
    const page = location.pathname.split("/").pop();

    if (["index.html", "login.html", "register.html", ""].includes(page)) {
        return true;
    }

    if (!getDB().profile.email) {
        location.href = "login.html";
        return false;
    }

    return true;
}

function renderNavigation(activeFile, pageTitle) {
    const db = getDB();
    const app = document.getElementById("app");
    const firstGroup = NAVIGATION.slice(0, 6);
    const secondGroup = NAVIGATION.slice(6);

    app.insertAdjacentHTML(
        "afterbegin",
        `
        <aside class="sidebar" id="sidebar">
            <a class="brand" href="dashboard.html">
                <span class="brand-mark">N</span>
                <span class="brand-name">NEXORA</span>
            </a>
            <p class="brand-note">CAREER CONTROL ROOM</p>

            <div class="nav-heading">Workbench</div>

            ${firstGroup.map((item) => `
                <a class="nav-link ${item.file === activeFile ? "active" : ""}" href="${item.file}">
                    <span>${item.number}</span>
                    ${item.label}
                </a>
            `).join("")}

            <div class="nav-heading">Journey</div>

            ${secondGroup.map((item) => `
                <a class="nav-link ${item.file === activeFile ? "active" : ""}" href="${item.file}">
                    <span>${item.number}</span>
                    ${item.label}
                </a>
            `).join("")}

            <div class="side-footer">
                <div class="system-state">
                    <i></i>
                    LOCAL DATA · ONLINE
                </div>
                <button class="logout" id="logoutButton">Sign out</button>
            </div>
        </aside>

        <main class="main">
            <header class="topbar">
                <div class="top-actions">
                    <button class="menu-button" id="menuButton" aria-label="Open navigation">☰</button>
                    <span class="breadcrumb">NEXORA / ${pageTitle}</span>
                </div>
                <div class="top-actions">
                    <span class="today">${new Date().toLocaleDateString("en-IN", { weekday: "short", day: "2-digit", month: "short" })}</span>
                    <button class="avatar" title="Career profile">
                        ${escapeHTML((db.profile.name || "S").charAt(0).toUpperCase())}
                    </button>
                </div>
            </header>
        </main>
        `
    );

    const main = document.querySelector(".main");
    const content = document.createElement("div");

    content.className = "content";
    content.id = "page";

    main.appendChild(content);

    document.getElementById("logoutButton").addEventListener("click", () => {
        const db = getDB();

        db.profile.email = "";
        db.profile.password = "";

        saveDB(db);
        location.href = "login.html";
    });

    document.getElementById("menuButton").addEventListener("click", () => {
        document.getElementById("sidebar").classList.toggle("open");
    });

    document.querySelector(".avatar").addEventListener("click", () => {
        location.href = "career-goals.html";
    });
}