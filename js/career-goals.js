document.addEventListener("DOMContentLoaded", () => {
    if (!protectPage()) {
        return;
    }

    renderNavigation("career-goals.html", "Career Goal");

    const db = getDB();

    document.getElementById("page").innerHTML = `
        <div class="page-heading">
            <div>
                <div class="kicker">11 / DESTINATION</div>
                <h1>Career Goal</h1>
                <p>This is the destination that controls the rest of your NEXORA journey. Keep it specific enough to guide your preparation.</p>
            </div>
        </div>

        <div class="grid grid-2">
            <section class="card pad">
                <form class="form-grid" id="careerForm">
                    <div class="field">
                        <label for="careerPath">Career path</label>
                        <select id="careerPath">
                            <option>Software Development</option>
                            <option>Data & AI</option>
                            <option>Cybersecurity</option>
                            <option>Cloud & DevOps</option>
                            <option>UI/UX & Product</option>
                            <option>Business & Management</option>
                        </select>
                    </div>

                    <div class="field">
                        <label for="role">Target job role</label>
                        <input id="role" value="${escapeHTML(db.career.role)}" placeholder="Example: Frontend Developer">
                    </div>

                    <div class="grid grid-2">
                        <div class="field">
                            <label for="targetDate">Target completion date</label>
                            <input id="targetDate" type="date" value="${escapeHTML(db.career.targetDate)}">
                        </div>

                        <div class="field">
                            <label for="department">Current department</label>
                            <input id="department" value="${escapeHTML(db.profile.department)}" placeholder="Information Technology">
                        </div>
                    </div>

                    <div class="field">
                        <label for="companies">Target companies</label>
                        <input id="companies" value="${escapeHTML(db.career.companies.join(", "))}" placeholder="Zoho, TCS, Infosys">
                    </div>

                    <div class="field">
                        <label for="objective">Preparation objective</label>
                        <textarea id="objective">${escapeHTML(db.career.objective)}</textarea>
                    </div>

                    <button class="button primary" type="submit">Save career direction</button>
                </form>
            </section>

            <section class="card pad">
                <div class="kicker">WHY THIS MATTERS</div>
                <h2>${escapeHTML(db.career.role)}</h2>
                <p>${escapeHTML(db.career.path)}</p>

                <div class="list">
                    <div class="list-row">
                        <span>Target date</span>
                        <strong>${formatDate(db.career.targetDate)}</strong>
                    </div>
                    <div class="list-row">
                        <span>Days remaining</span>
                        <strong>${daysUntil(db.career.targetDate) ?? "Not set"}</strong>
                    </div>
                    <div class="list-row">
                        <span>Target companies</span>
                        <strong>${db.career.companies.length}</strong>
                    </div>
                    <div class="list-row">
                        <span>Current readiness</span>
                        <strong>${readinessScore(db)}%</strong>
                    </div>
                </div>

                <div class="notice" style="margin-top:15px;">
                    After saving this page, use the Roadmap to decide the sequence and the Task Desk to decide today's action.
                </div>
            </section>
        </div>
    `;

    document.getElementById("careerPath").value = db.career.path;

    document.getElementById("careerForm").addEventListener("submit", (event) => {
        event.preventDefault();

        const data = getDB();

        data.profile.department = document.getElementById("department").value.trim();

        data.career = {
            path: document.getElementById("careerPath").value,
            role: document.getElementById("role").value.trim(),
            targetDate: document.getElementById("targetDate").value,
            objective: document.getElementById("objective").value.trim(),
            companies: document.getElementById("companies").value
                .split(",")
                .map((company) => company.trim())
                .filter(Boolean)
        };

        saveDB(data);
        addHistory("Career goal updated", `${data.career.role} · ${data.career.path}`);
        showToast("Career direction saved.");
    });
});