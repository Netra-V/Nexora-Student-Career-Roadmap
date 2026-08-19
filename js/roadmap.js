document.addEventListener("DOMContentLoaded", () => {
    if (!protectPage()) {
        return;
    }

    renderNavigation("roadmap.html", "Career Roadmap");

    const db = getDB();
    const page = document.getElementById("page");

    page.innerHTML = `
        <div class="page-heading">
            <div>
                <div class="kicker">02 / ROUTE</div>
                <h1>Your placement route</h1>
                <p>The roadmap gives preparation a sequence. You can adjust each stage as your actual work improves.</p>
            </div>
            <a class="button primary" href="tasks.html">Convert route into tasks</a>
        </div>

        <section class="card pad" style="margin-bottom:15px;">
            <div class="section-title">
                <div>
                    <div class="kicker">TARGET</div>
                    <h2>${escapeHTML(db.career.role)}</h2>
                    <p>${escapeHTML(db.career.path)} · Target ${formatDate(db.career.targetDate)}</p>
                </div>
                <span class="pill good">${roadmapScore(db)}% route progress</span>
            </div>
            <div class="progress"><span style="width:${roadmapScore(db)}%"></span></div>
        </section>

        <section class="grid" id="roadmapList">
            ${db.roadmap.map((stage, index) => `
                <article class="card stage ${stage.progress >= 100 ? "done" : ""}">
                    <div class="stage-number">${String(index + 1).padStart(2, "0")}</div>
                    <div>
                        <h3>${escapeHTML(stage.name)}</h3>
                        <p>${escapeHTML(stage.desc)}</p>
                    </div>
                    <div class="stage-progress">
                        <div class="small-text">${stage.progress}% complete</div>
                        <div class="progress"><span style="width:${stage.progress}%"></span></div>
                        <button class="button soft stage-edit" data-index="${index}" style="margin-top:8px;">Update stage</button>
                    </div>
                </article>
            `).join("")}
        </section>

        <div class="notice" style="margin-top:15px;">
            <strong>How to use this page:</strong> finish the current stage before adding too many new goals.
            The roadmap is your direction; the Task Desk is where the actual work happens.
        </div>
    `;

    document.querySelectorAll(".stage-edit").forEach((button) => {
        button.addEventListener("click", () => {
            const index = Number(button.dataset.index);
            const data = getDB();
            const stage = data.roadmap[index];
            const value = prompt(`Set progress for ${stage.name} from 0 to 100`, stage.progress);

            if (value === null) {
                return;
            }

            const progress = Number(value);

            if (Number.isNaN(progress)) {
                showToast("Enter a number between 0 and 100.");
                return;
            }

            data.roadmap[index].progress = Math.max(0, Math.min(100, progress));
            saveDB(data);
            addHistory("Roadmap updated", `${stage.name} is now ${data.roadmap[index].progress}% complete.`);
            location.reload();
        });
    });
});