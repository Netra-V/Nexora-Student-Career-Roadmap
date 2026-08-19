document.addEventListener("DOMContentLoaded", () => {
    if (!protectPage()) {
        return;
    }

    renderNavigation("history.html", "History");

    const db = getDB();

    document.getElementById("page").innerHTML = `
        <div class="page-heading">
            <div>
                <div class="kicker">09 / MEMORY</div>
                <h1>Preparation History</h1>
                <p>See how your preparation changed over time. Every important task, skill and assessment action can leave a trace here.</p>
            </div>
            <button class="button danger" id="clearHistory">Clear history</button>
        </div>

        <section class="card pad">
            <div class="timeline">
                ${db.history.length
                    ? db.history.map((item) => `
                        <article class="timeline-item">
                            <strong>${escapeHTML(item.type)}</strong>
                            <div class="small-text">${new Date(item.date).toLocaleString("en-IN")}</div>
                            <p>${escapeHTML(item.text)}</p>
                        </article>
                    `).join("")
                    : `<div class="empty">Your preparation history is empty. Complete a task or save a readiness assessment to begin building your timeline.</div>`
                }
            </div>
        </section>
    `;

    document.getElementById("clearHistory").addEventListener("click", () => {
        if (!confirm("Clear all preparation history?")) {
            return;
        }

        const data = getDB();

        data.history = [];
        saveDB(data);
        location.reload();
    });
});