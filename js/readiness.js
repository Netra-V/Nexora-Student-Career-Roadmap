document.addEventListener("DOMContentLoaded", () => {
    if (!protectPage()) {
        return;
    }

    renderNavigation("readiness.html", "Readiness");

    const db = getDB();
    const score = readinessScore(db);
    const page = document.getElementById("page");

    const factors = [
        ["Task completion", taskScore(db), "35% weight"],
        ["Skill index", skillScore(db), "40% weight"],
        ["Roadmap progress", roadmapScore(db), "25% weight"]
    ];

    page.innerHTML = `
        <div class="page-heading">
            <div>
                <div class="kicker">05 / DECISION</div>
                <h1>Placement Readiness</h1>
                <p>This page explains exactly how your readiness score is produced, so the result is understandable instead of mysterious.</p>
            </div>
            <span class="pill ${score >= 70 ? "good" : score >= 45 ? "warn" : "bad"}">${readinessLevel(score)}</span>
        </div>

        <div class="grid grid-2">
            <section class="card pad" style="text-align:center;">
                <div class="score-circle" style="margin:10px auto 20px;background:conic-gradient(var(--coral) ${score * 3.6}deg, #ded9cf ${score * 3.6}deg);">
                    <div class="score-circle-inner" style="background:var(--surface);color:var(--ink);">
                        <span style="color:var(--muted);">READINESS</span>
                        <strong style="color:var(--ink);">${score}</strong>
                        <small style="color:var(--muted);">${readinessLevel(score)}</small>
                    </div>
                </div>
                <p class="small-text">Improve the weakest factor first. The score updates automatically when you change tasks, skills or roadmap progress.</p>
                <button class="button primary" id="saveAssessment">Save assessment snapshot</button>
            </section>

            <section class="card pad">
                <div class="section-title">
                    <div>
                        <div class="kicker">HOW IT WORKS</div>
                        <h2>Your score is explainable</h2>
                    </div>
                </div>

                ${factors.map((factor) => `
                    <div style="margin-bottom:20px;">
                        <div class="section-title" style="margin-bottom:6px;">
                            <span>${factor[0]}</span>
                            <span class="small-text">${factor[1]}% · ${factor[2]}</span>
                        </div>
                        <div class="progress">
                            <span style="width:${factor[1]}%"></span>
                        </div>
                    </div>
                `).join("")}

                <div class="notice">
                    Beginner: below 45 · Intermediate: 45–69 · Advanced: 70–84 · Interview Ready: 85–100.
                </div>
            </section>
        </div>

        <section class="card pad" style="margin-top:15px;">
            <div class="section-title">
                <div>
                    <div class="kicker">ASSESSMENT LOG</div>
                    <h2>Saved readiness snapshots</h2>
                    <p>Keep useful checkpoints and remove old ones whenever you want.</p>
                </div>
            </div>
            <div class="list" id="assessmentList">
                ${db.assessments.length
                    ? db.assessments.map((item) => `
                        <div class="list-row">
                            <div>
                                <strong>${item.score}% · ${escapeHTML(item.level)}</strong>
                                <div class="small-text">${new Date(item.date).toLocaleString("en-IN")}</div>
                            </div>
                            <button class="button delete-action delete-assessment" data-id="${item.id}">Delete</button>
                        </div>
                    `).join("")
                    : `<div class="empty">No saved assessments yet.</div>`
                }
            </div>
        </section>
    `;

    document.querySelectorAll(".delete-assessment").forEach((button) => {
        button.addEventListener("click", () => {
            if (!confirm("Delete this readiness snapshot?")) {
                return;
            }

            const data = getDB();
            data.assessments = data.assessments.filter((item) => item.id !== Number(button.dataset.id));
            saveDB(data);
            addHistory("Readiness snapshot deleted", "A saved readiness checkpoint was removed.");
            location.reload();
        });
    });

    document.getElementById("saveAssessment").addEventListener("click", () => {
        const data = getDB();

        data.assessments.unshift({
            id: Date.now(),
            date: new Date().toISOString(),
            score,
            level: readinessLevel(score)
        });

        data.assessments = data.assessments.slice(0, 30);
        saveDB(data);
        addHistory("Readiness snapshot", `Score ${score} · ${readinessLevel(score)}.`);
        showToast("Assessment snapshot saved.");
    });
});