document.addEventListener("DOMContentLoaded", () => {
    if (!protectPage()) {
        return;
    }

    renderNavigation("dashboard.html", "Control Center");

    const db = getDB();
    const score = readinessScore(db);
    const targetDays = daysUntil(db.career.targetDate);
    const page = document.getElementById("page");

    page.innerHTML = `
        <section class="hero card">
            <div>
                <div class="kicker">01 / CONTROL CENTER</div>
                <h1>${escapeHTML(db.profile.name || "Student")}, this is your placement control room.</h1>
                <p>
                    NEXORA connects your career target, preparation roadmap, daily tasks and skill signals
                    so you can see what to do next instead of managing everything separately.
                </p>
                <div class="hero-actions">
                    <a class="button primary" href="tasks.html">Start today's work</a>
                    <a class="button" href="roadmap.html">View roadmap</a>
                    <a class="button" href="career-goals.html">Review career goal</a>
                </div>
            </div>
            <div class="score-panel">
                <div class="score-circle" id="scoreCircle">
                    <div class="score-circle-inner">
                        <span>READINESS</span>
                        <strong>${score}</strong>
                        <small>${readinessLevel(score)}</small>
                    </div>
                </div>
            </div>
        </section>

        <section class="metrics">
            <article class="card metric">
                <div class="metric-label">Task completion</div>
                <strong class="metric-value">${taskScore(db)}%</strong>
                <div class="progress"><span style="width:${taskScore(db)}%"></span></div>
            </article>
            <article class="card metric">
                <div class="metric-label">Skill index</div>
                <strong class="metric-value">${skillScore(db)}%</strong>
                <div class="progress"><span style="width:${skillScore(db)}%"></span></div>
            </article>
            <article class="card metric">
                <div class="metric-label">Current streak</div>
                <strong class="metric-value">${db.streak.current}</strong>
                <div class="metric-note">days · longest ${db.streak.longest}</div>
            </article>
            <article class="card metric">
                <div class="metric-label">Target countdown</div>
                <strong class="metric-value">${targetDays === null ? "—" : targetDays}</strong>
                <div class="metric-note">${formatDate(db.career.targetDate)}</div>
            </article>
        </section>

        <div class="section-title">
            <div>
                <div class="kicker">THE WORKBENCH</div>
                <h2>Every feature has a job</h2>
                <p>Follow the numbers from destination to daily action, then return to your progress signals.</p>
            </div>
        </div>

        <section class="grid grid-3">
            <a class="module-card" href="roadmap.html">
                <div>
                    <div class="module-number">02 / ROUTE</div>
                    <h2>Career Roadmap</h2>
                    <p>See the preparation sequence from foundation to placement-ready.</p>
                </div>
                <div class="module-link">Plan the route →</div>
            </a>

            <a class="module-card" href="tasks.html">
                <div>
                    <div class="module-number">03 / ACTION</div>
                    <h2>Task Desk</h2>
                    <p>Turn broad preparation goals into small activities you can actually finish.</p>
                </div>
                <div class="module-link">Open today's work →</div>
            </a>

            <a class="module-card" href="skills.html">
                <div>
                    <div class="module-number">04 / CAPABILITY</div>
                    <h2>Skill Matrix</h2>
                    <p>Measure technical and career skills and identify the weakest signals.</p>
                </div>
                <div class="module-link">Check skill gaps →</div>
            </a>

            <a class="module-card" href="readiness.html">
                <div>
                    <div class="module-number">05 / DECISION</div>
                    <h2>Readiness</h2>
                    <p>Combine your tasks, skills and roadmap into one transparent placement score.</p>
                </div>
                <div class="module-link">Check readiness →</div>
            </a>

            <a class="module-card" href="analytics.html">
                <div>
                    <div class="module-number">06 / PATTERN</div>
                    <h2>Analytics</h2>
                    <p>Understand where your preparation is improving and where it is slowing down.</p>
                </div>
                <div class="module-link">Read your signals →</div>
            </a>

            <a class="module-card" href="recommendations.html">
                <div>
                    <div class="module-number">10 / NEXT MOVE</div>
                    <h2>Recommendations</h2>
                    <p>Get practical next actions based on incomplete tasks and weaker skills.</p>
                </div>
                <div class="module-link">Find your next move →</div>
            </a>
        </section>

        <section class="grid grid-2" style="margin-top:15px;">
            <article class="card pad">
                <div class="section-title">
                    <div>
                        <div class="kicker">CURRENT SIGNAL</div>
                        <h2>${escapeHTML(db.career.role || "Target role")}</h2>
                    </div>
                    <span class="pill good">${readinessLevel(score)}</span>
                </div>
                <p class="small-text">${escapeHTML(db.career.objective)}</p>
                <div class="notice">Your strongest improvement opportunity is shown in the Skill Matrix. Use Recommendations to convert it into an action.</div>
            </article>

            <article class="card pad">
                <div class="section-title">
                    <div>
                        <div class="kicker">RECENT WORK</div>
                        <h2>Pending preparation</h2>
                    </div>
                    <a class="button soft" href="tasks.html">Task desk</a>
                </div>
                <div class="list">
                    ${db.tasks.filter((task) => !task.done).slice(0, 3).map((task) => `
                        <div class="list-row">
                            <div>
                                <strong>${escapeHTML(task.title)}</strong>
                                <div class="small-text">${escapeHTML(task.category)} · ${escapeHTML(task.priority)} priority</div>
                            </div>
                            <span class="pill">${escapeHTML(task.priority)}</span>
                        </div>
                    `).join("") || `<div class="empty">No pending tasks. Add a new preparation activity.</div>`}
                </div>
            </article>
        </section>
    `;

    document.getElementById("scoreCircle").style.background =
        `conic-gradient(var(--coral) ${score * 3.6}deg, #53605a ${score * 3.6}deg)`;
});