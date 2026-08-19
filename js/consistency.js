document.addEventListener("DOMContentLoaded", () => {
    if (!protectPage()) {
        return;
    }

    renderNavigation("consistency.html", "Consistency");

    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const db = getDB();

    document.getElementById("page").innerHTML = `
        <div class="page-heading">
            <div>
                <div class="kicker">07 / HABIT</div>
                <h1>Consistency Tracker</h1>
                <p>Placement preparation becomes useful when it becomes repeatable. Log a session for each day you genuinely prepare.</p>
            </div>
        </div>

        <section class="grid grid-3">
            <article class="card metric">
                <div class="metric-label">Current streak</div>
                <strong class="metric-value">${db.streak.current}</strong>
                <div class="metric-note">consecutive active days</div>
            </article>
            <article class="card metric">
                <div class="metric-label">Longest streak</div>
                <strong class="metric-value">${db.streak.longest}</strong>
                <div class="metric-note">best recorded run</div>
            </article>
            <article class="card metric">
                <div class="metric-label">This week</div>
                <strong class="metric-value">${db.streak.week.filter(Boolean).length}/7</strong>
                <div class="metric-note">active preparation days</div>
            </article>
        </section>

        <section class="card pad" style="margin-top:15px;">
            <div class="section-title">
                <div>
                    <div class="kicker">WEEKLY LOG</div>
                    <h2>Did you prepare today?</h2>
                    <p>Click a day to mark or unmark a genuine study session.</p>
                </div>
            </div>

            <div class="week-grid">
                ${days.map((day, index) => `
                    <button class="day-card ${db.streak.week[index] ? "active" : ""}" data-day="${index}">
                        <div class="day-name">${day}</div>
                        <div class="day-dot">${db.streak.week[index] ? "✓" : "·"}</div>
                        <div class="small-text">${db.streak.week[index] ? "Logged" : "Not logged"}</div>
                    </button>
                `).join("")}
            </div>
        </section>

        <section class="card pad" style="margin-top:15px;">
            <div class="section-title">
                <div>
                    <div class="kicker">RESET</div>
                    <h2>Clear this week's log</h2>
                    <p>Use this only if you want to correct the current week's preparation record.</p>
                </div>
                <button class="button delete-action" id="resetWeek">Clear week</button>
            </div>
        </section>
    `;

    document.getElementById("resetWeek").addEventListener("click", () => {
        if (!confirm("Clear all preparation marks for this week?")) {
            return;
        }

        const data = getDB();
        data.streak.week = [0, 0, 0, 0, 0, 0, 0];
        data.streak.current = 0;
        saveDB(data);
        addHistory("Consistency reset", "The current week's preparation log was cleared.");
        location.reload();
    });

    document.querySelectorAll(".day-card").forEach((button) => {
        button.addEventListener("click", () => {
            const data = getDB();
            const index = Number(button.dataset.day);

            data.streak.week[index] = data.streak.week[index] ? 0 : 1;

            let current = 0;

            for (const value of data.streak.week) {
                if (value) {
                    current += 1;
                } else {
                    current = 0;
                }

                data.streak.current = Math.max(data.streak.current, current);
            }

            data.streak.current = Math.max(
                0,
                data.streak.week.filter(Boolean).length
            );

            data.streak.longest = Math.max(
                data.streak.longest,
                data.streak.current
            );

            saveDB(data);
            addHistory("Consistency updated", `${days[index]} preparation status changed.`);
            location.reload();
        });
    });
});