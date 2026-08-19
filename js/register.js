document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("registerForm");

    if (!form) {
        return;
    }

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const db = getDB();

        db.profile = {
            name: document.getElementById("name").value.trim(),
            email: document.getElementById("email").value.trim().toLowerCase(),
            password: document.getElementById("password").value,
            college: document.getElementById("college").value.trim(),
            department: document.getElementById("department").value.trim()
        };

        if (!db.profile.name || !db.profile.email || !db.profile.password) {
            showToast("Name, email and password are required.");
            return;
        }

        saveDB(db);
        addHistory("Profile created", `Welcome to NEXORA, ${db.profile.name}.`);
        location.href = "dashboard.html";
    });
});