document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("loginForm");

    if (!form) {
        return;
    }

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const db = getDB();
        const email = document.getElementById("email").value.trim().toLowerCase();
        const password = document.getElementById("password").value;

        if (!db.profile.email) {
            showToast("Create your student profile first.");
            return;
        }

        if (db.profile.email.toLowerCase() !== email || db.profile.password !== password) {
            showToast("The email or password does not match.");
            return;
        }

        location.href = "dashboard.html";
    });
});