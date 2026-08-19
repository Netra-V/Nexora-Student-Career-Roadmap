document.addEventListener("DOMContentLoaded", () => {
    if (!protectPage()) {
        return;
    }

    renderNavigation("achievements.html", "Achievements");

    const db = getDB();
    const score = readinessScore(db);
    const completed = db.tasks.filter((task) => task.done).length;

    const achievements = [
        ["First Step", "Complete your first preparation task.", completed >= 1],
        ["Five Finished", "Complete five preparation tasks.", completed >= 5],
        ["Skill Builder", "Reach a 70% overall skill index.", skillScore(db) >= 70],
        ["Five-Day Momentum", "Build a five-day preparation streak.", db.streak.current >= 5],
        ["Career Direction", "Set a specific target job role.", Boolean(db.career.role)],
        ["Interview Ready", "Reach an 85+ placement readiness score.", score >= 85]
    ];

    document.getElementById("page").innerHTML = `
        <div class="page-heading">
            <div>
                <div class="kicker">08 / REWARD</div>
                <h1>Achievements</h1>
                <p>Achievements turn preparation into visible milestones. They are unlocked from your actual project data.</p>
            </div>
        </div>

        <section class="grid grid-3">
            ${achievements.map((item) => `
                <article class="module-card">
                    <div>
                        <div class="module-number">${item[2] ? "UNLOCKED" : "LOCKED"}</div>
                        <h2>${item[2] ? "✦" : "◇"} ${escapeHTML(item[0])}</h2>
                        <p>${escapeHTML(item[1])}</p>
                    </div>
                    <span class="pill ${item[2] ? "good" : ""}">
                        ${item[2] ? "Milestone reached" : "Keep going"}
                    </span>
                </article>
            `).join("")}
        </section>
    `;
});