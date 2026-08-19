document.addEventListener("DOMContentLoaded", () => {
    if (!protectPage()) {
        return;
    }

    renderNavigation("recommendations.html", "Recommendations");

    const db = getDB();
    const weakSkills = db.skills
        .filter((skill) => skill.score < 60)
        .sort((a, b) => a.score - b.score);

    const recommendations = [];

    weakSkills.slice(0, 3).forEach((skill) => {
        recommendations.push({
            title: `Strengthen ${skill.name}`,
            reason: `Your current signal is ${skill.score}%. This is one of the areas pulling your readiness down.`,
            action: "skills.html",
            label: "Improve skill"
        });
    });

    const pending = db.tasks.filter((task) => !task.done);

    if (pending.length) {
        recommendations.push({
            title: "Clear one pending task",
            reason: `You have ${pending.length} unfinished preparation activities. Finish the oldest one before adding too many new tasks.`,
            action: "tasks.html",
            label: "Open task desk"
        });
    }

    if (db.roadmap.some((stage) => stage.name === "Interview" && stage.progress < 60)) {
        recommendations.push({
            title: "Start interview practice",
            reason: "Your interview stage is below 60%. Add a mock interview or a self-introduction practice session.",
            action: "tasks.html",
            label: "Create interview task"
        });
    }

    if (db.streak.current < 5) {
        recommendations.push({
            title: "Build a five-day rhythm",
            reason: "A short daily preparation session will make your progress more consistent.",
            action: "consistency.html",
            label: "Open consistency"
        });
    }

    document.getElementById("page").innerHTML = `
        <div class="page-heading">
            <div>
                <div class="kicker">10 / NEXT MOVE</div>
                <h1>Recommendations</h1>
                <p>NEXORA does not try to predict your future. It simply reads your current preparation data and points out the next useful action.</p>
            </div>
        </div>

        <section class="grid grid-2">
            ${recommendations.length
                ? recommendations.map((item, index) => `
                    <article class="card pad">
                        <div class="kicker">NEXT ACTION ${String(index + 1).padStart(2, "0")}</div>
                        <h2>${escapeHTML(item.title)}</h2>
                        <p>${escapeHTML(item.reason)}</p>
                        <a class="button primary" href="${item.action}">${item.label} →</a>
                    </article>
                `).join("")
                : `
                    <article class="card pad">
                        <div class="kicker">GOOD SIGNAL</div>
                        <h2>No urgent recommendation</h2>
                        <p>Your current preparation data does not show a major weak area. Continue the routine and keep your skill scores honest.</p>
                    </article>
                `
            }
        </section>
    `;
});