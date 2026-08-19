document.addEventListener("DOMContentLoaded", () => {
    if (!protectPage()) {
        return;
    }

    renderNavigation("skills.html", "Skill Matrix");

    const page = document.getElementById("page");

    page.innerHTML = `
        <div class="page-heading">
            <div>
                <div class="kicker">04 / CAPABILITY</div>
                <h1>Skill Matrix</h1>
                <p>Each score is a signal, not a school mark. Update it after real practice so the system can identify where you need attention.</p>
            </div>
            <button class="button primary" id="addSkill">+ Add skill</button>
        </div>

        <section class="metrics">
            <article class="card metric">
                <div class="metric-label">Overall skill index</div>
                <strong class="metric-value" id="skillIndex">0%</strong>
                <div class="progress"><span id="skillIndexBar"></span></div>
            </article>
            <article class="card metric">
                <div class="metric-label">Strong skills</div>
                <strong class="metric-value" id="strongSkills">0</strong>
                <div class="metric-note">70% and above</div>
            </article>
            <article class="card metric">
                <div class="metric-label">Focus skills</div>
                <strong class="metric-value" id="focusSkills">0</strong>
                <div class="metric-note">Below 60%</div>
            </article>
            <article class="card metric">
                <div class="metric-label">Skills tracked</div>
                <strong class="metric-value" id="skillCount">0</strong>
                <div class="metric-note">Technical + career skills</div>
            </article>
        </section>

        <section class="card pad">
            <div class="section-title">
                <div>
                    <div class="kicker">LIVE MATRIX</div>
                    <h2>Update a skill and watch the readiness engine change</h2>
                    <p>The score is saved directly to your browser.</p>
                </div>
            </div>
            <div class="grid grid-3" id="skillGrid"></div>
        </section>

        <section class="card pad" style="margin-top:15px;">
            <div class="section-title">
                <div>
                    <div class="kicker">SKILL GAP</div>
                    <h2>Where should you spend your next practice session?</h2>
                </div>
            </div>
            <div id="skillGap"></div>
        </section>
    `;

    function getLevel(score) {
        if (score >= 80) {
            return ["Strong", "good"];
        }

        if (score >= 60) {
            return ["Developing", "warn"];
        }

        return ["Focus", "bad"];
    }

    function renderSkills() {
        const db = getDB();
        const index = skillScore(db);
        const focus = db.skills.filter((skill) => skill.score < 60).sort((a, b) => a.score - b.score);

        document.getElementById("skillIndex").textContent = `${index}%`;
        document.getElementById("skillIndexBar").style.width = `${index}%`;
        document.getElementById("strongSkills").textContent = db.skills.filter((skill) => skill.score >= 70).length;
        document.getElementById("focusSkills").textContent = focus.length;
        document.getElementById("skillCount").textContent = db.skills.length;

        document.getElementById("skillGrid").innerHTML = db.skills.map((skill) => {
            const [level, className] = getLevel(skill.score);

            return `
                <article class="module-card">
                    <div>
                        <div class="module-number">${escapeHTML(skill.group)}</div>
                        <div class="section-title">
                            <h2>${escapeHTML(skill.name)}</h2>
                            <span class="pill ${className}">${level}</span>
                        </div>
                        <p>${skill.score}% current confidence</p>
                        <div class="progress ${skill.score < 60 ? "coral" : ""}">
                            <span style="width:${skill.score}%"></span>
                        </div>
                    </div>
                    <div class="action-row">
                        <button class="button soft edit-skill" data-id="${skill.id}">Update score</button>
                        <button class="button delete-action delete-skill" data-id="${skill.id}">Delete</button>
                    </div>
                </article>
            `;
        }).join("");

        document.getElementById("skillGap").innerHTML = focus.length
            ? `
                <div class="list">
                    ${focus.slice(0, 4).map((skill) => `
                        <div class="list-row">
                            <div>
                                <strong>${escapeHTML(skill.name)}</strong>
                                <div class="small-text">${escapeHTML(skill.group)} · ${skill.score}%</div>
                            </div>
                            <a class="button coral" href="tasks.html">Create practice task</a>
                        </div>
                    `).join("")}
                </div>
            `
            : `<div class="notice">No major skill gap is currently detected. Keep the scores honest and continue practising.</div>`;

        document.querySelectorAll(".delete-skill").forEach((button) => {
            button.addEventListener("click", () => {
                const data = getDB();
                const skill = data.skills.find((item) => item.id === Number(button.dataset.id));

                if (!skill) {
                    return;
                }

                if (!confirm(`Delete the skill "${skill.name}"?`)) {
                    return;
                }

                data.skills = data.skills.filter((item) => item.id !== skill.id);
                saveDB(data);
                addHistory("Skill deleted", skill.name);
                renderSkills();
                showToast(`${skill.name} deleted.`);
            });
        });

        document.querySelectorAll(".edit-skill").forEach((button) => {
            button.addEventListener("click", () => {
                const data = getDB();
                const skill = data.skills.find((item) => item.id === Number(button.dataset.id));

                if (!skill) {
                    return;
                }

                const input = prompt(
                    `Update ${skill.name} from 0 to 100`,
                    skill.score
                );

                if (input === null) {
                    return;
                }

                const score = Number(input);

                if (Number.isNaN(score)) {
                    showToast("Please enter a number.");
                    return;
                }

                skill.score = Math.max(0, Math.min(100, score));
                saveDB(data);
                addHistory("Skill updated", `${skill.name} is now ${skill.score}%.`);
                renderSkills();
                showToast(`${skill.name} updated.`);
            });
        });
    }

    document.getElementById("addSkill").addEventListener("click", () => {
        const name = prompt("Name of the new skill");

        if (!name || !name.trim()) {
            return;
        }

        const group = prompt("Skill group", "Custom") || "Custom";
        const data = getDB();

        data.skills.push({
            id: Date.now(),
            name: name.trim(),
            score: 0,
            group: group.trim()
        });

        saveDB(data);
        addHistory("Skill added", name.trim());
        renderSkills();
    });

    renderSkills();
});