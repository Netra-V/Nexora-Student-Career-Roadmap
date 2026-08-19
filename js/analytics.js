document.addEventListener("DOMContentLoaded", () => {
    if (!protectPage()) {
        return;
    }

    renderNavigation("analytics.html", "Analytics");

    const db = getDB();
    const score = readinessScore(db);
    const values = db.assessments.length
        ? db.assessments.slice(0, 7).reverse().map((item) => item.score)
        : [38, 45, 51, 57, 62, 68, score];

    document.getElementById("page").innerHTML = `
        <div class="page-heading">
            <div>
                <div class="kicker">06 / PATTERN</div>
                <h1>Analytics & Insights</h1>
                <p>Analytics helps you understand preparation behaviour, not just a final percentage.</p>
            </div>
            <button class="button primary" id="exportButton">Export report</button>
        </div>

        <section class="grid grid-3">
            <article class="card metric">
                <div class="metric-label">Readiness</div>
                <strong class="metric-value">${score}%</strong>
                <div class="metric-note">${readinessLevel(score)}</div>
            </article>
            <article class="card metric">
                <div class="metric-label">Task completion</div>
                <strong class="metric-value">${taskScore(db)}%</strong>
                <div class="metric-note">${db.tasks.filter((task) => task.done).length} completed</div>
            </article>
            <article class="card metric">
                <div class="metric-label">Skill index</div>
                <strong class="metric-value">${skillScore(db)}%</strong>
                <div class="metric-note">${db.skills.length} skills tracked</div>
            </article>
        </section>

        <section class="card pad" style="margin-top:15px;">
            <div class="section-title">
                <div>
                    <div class="kicker">READINESS TREND</div>
                    <h2>Recent assessment movement</h2>
                    <p>Save snapshots from the Readiness page to build a real history.</p>
                </div>
            </div>
            <div class="chart">
                ${values.map((value, index) => `
                    <div class="chart-bar" style="height:${Math.max(6, value)}%;">
                        <span>${index + 1}</span>
                    </div>
                `).join("")}
            </div>
        </section>

        <section class="grid grid-2" style="margin-top:15px;">
            <article class="card pad">
                <div class="section-title">
                    <div>
                        <div class="kicker">WEAK SIGNALS</div>
                        <h2>Areas needing more attention</h2>
                    </div>
                </div>
                <div class="list">
                    ${db.skills.filter((skill) => skill.score < 60).sort((a, b) => a.score - b.score).map((skill) => `
                        <div class="list-row">
                            <span>${escapeHTML(skill.name)}</span>
                            <span class="pill bad">${skill.score}%</span>
                        </div>
                    `).join("") || `<div class="empty">No weak skill signal detected.</div>`}
                </div>
            </article>

            <article class="card pad">
                <div class="section-title">
                    <div>
                        <div class="kicker">CONSISTENCY SIGNAL</div>
                        <h2>How regularly are you preparing?</h2>
                    </div>
                </div>
                <p>Your current preparation streak is <strong>${db.streak.current} days</strong> and your longest recorded streak is <strong>${db.streak.longest} days</strong>.</p>
                <a class="button soft" href="consistency.html">Open consistency tracker</a>
            </article>
        </section>
    `;

    document.getElementById("exportButton").addEventListener("click", exportReport);
});