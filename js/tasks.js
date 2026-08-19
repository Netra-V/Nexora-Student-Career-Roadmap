document.addEventListener("DOMContentLoaded", () => {
    if (!protectPage()) {
        return;
    }

    renderNavigation("tasks.html", "Task Desk");

    const page = document.getElementById("page");

    page.innerHTML = `
        <div class="page-heading">
            <div>
                <div class="kicker">03 / ACTION</div>
                <h1>Task Desk</h1>
                <p>This is the execution layer of NEXORA. Search, filter, complete or remove preparation activities.</p>
            </div>
            <button class="button primary" id="newTaskButton">+ New task</button>
        </div>

        <section class="metrics">
            <article class="card metric">
                <div class="metric-label">Total tasks</div>
                <strong class="metric-value" id="totalTasks">0</strong>
                <div class="metric-note">All preparation activities</div>
            </article>
            <article class="card metric">
                <div class="metric-label">Completed</div>
                <strong class="metric-value" id="completedTasks">0</strong>
                <div class="metric-note">Finished activities</div>
            </article>
            <article class="card metric">
                <div class="metric-label">Pending</div>
                <strong class="metric-value" id="pendingTasks">0</strong>
                <div class="metric-note">Still requiring attention</div>
            </article>
            <article class="card metric">
                <div class="metric-label">Task progress</div>
                <strong class="metric-value" id="taskProgress">0%</strong>
                <div class="metric-note">Completion percentage</div>
            </article>
        </section>

        <section class="card pad">
            <div class="grid grid-3">
                <div class="field">
                    <label for="searchTask">Search task</label>
                    <input id="searchTask" type="search" placeholder="Try: arrays, resume, aptitude">
                </div>
                <div class="field">
                    <label for="filterCategory">Category</label>
                    <select id="filterCategory">
                        <option value="">All categories</option>
                        <option>Aptitude</option>
                        <option>DSA</option>
                        <option>Programming</option>
                        <option>Projects</option>
                        <option>Communication</option>
                        <option>Interview</option>
                        <option>Resume</option>
                    </select>
                </div>
                <div class="field">
                    <label for="filterStatus">Status</label>
                    <select id="filterStatus">
                        <option value="">All tasks</option>
                        <option value="pending">Pending</option>
                        <option value="done">Completed</option>
                    </select>
                </div>
            </div>
        </section>

        <section class="card pad" style="margin-top:15px;">
            <div class="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>Done</th>
                            <th>Task</th>
                            <th>Category</th>
                            <th>Priority</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody id="taskRows"></tbody>
                </table>
            </div>
        </section>
    `;

    const search = document.getElementById("searchTask");
    const category = document.getElementById("filterCategory");
    const status = document.getElementById("filterStatus");

    function renderTasks() {
        const db = getDB();
        const query = search.value.trim().toLowerCase();

        const filtered = db.tasks.filter((task) => {
            const matchesText = !query || task.title.toLowerCase().includes(query);
            const matchesCategory = !category.value || task.category === category.value;
            const matchesStatus =
                !status.value ||
                (status.value === "done" && task.done) ||
                (status.value === "pending" && !task.done);

            return matchesText && matchesCategory && matchesStatus;
        });

        document.getElementById("totalTasks").textContent = db.tasks.length;
        document.getElementById("completedTasks").textContent = db.tasks.filter((task) => task.done).length;
        document.getElementById("pendingTasks").textContent = db.tasks.filter((task) => !task.done).length;
        document.getElementById("taskProgress").textContent = `${taskScore(db)}%`;

        document.getElementById("taskRows").innerHTML = filtered.length
            ? filtered.map((task) => `
                <tr>
                    <td>
                        <input class="check task-check" type="checkbox" data-id="${task.id}" ${task.done ? "checked" : ""}>
                    </td>
                    <td>
                        <strong>${escapeHTML(task.title)}</strong>
                    </td>
                    <td>
                        <span class="pill">${escapeHTML(task.category)}</span>
                    </td>
                    <td>${escapeHTML(task.priority)}</td>
                    <td>
                        <button class="button danger delete-task" data-id="${task.id}">Delete</button>
                    </td>
                </tr>
            `).join("")
            : `<tr><td colspan="5" class="empty">No task matches your search.</td></tr>`;

        document.querySelectorAll(".task-check").forEach((checkbox) => {
            checkbox.addEventListener("change", () => {
                const data = getDB();
                const task = data.tasks.find((item) => item.id === Number(checkbox.dataset.id));

                if (!task) {
                    return;
                }

                task.done = checkbox.checked;
                saveDB(data);
                addHistory(
                    checkbox.checked ? "Task completed" : "Task reopened",
                    task.title
                );
                renderTasks();
            });
        });

        document.querySelectorAll(".delete-task").forEach((button) => {
            button.addEventListener("click", () => {
                const data = getDB();
                const task = data.tasks.find((item) => item.id === Number(button.dataset.id));

                if (!task) {
                    return;
                }

                data.tasks = data.tasks.filter((item) => item.id !== task.id);
                saveDB(data);
                addHistory("Task removed", task.title);
                renderTasks();
            });
        });
    }

    document.getElementById("newTaskButton").addEventListener("click", () => {
        const title = prompt("What preparation task do you want to add?");

        if (!title || !title.trim()) {
            return;
        }

        const category = prompt(
            "Category: Aptitude, DSA, Programming, Projects, Communication, Interview or Resume",
            "Programming"
        ) || "Programming";

        const priority = prompt("Priority: Low, Medium or High", "Medium") || "Medium";
        const data = getDB();

        data.tasks.push({
            id: Date.now(),
            title: title.trim(),
            category: category.trim(),
            priority: priority.trim(),
            done: false
        });

        saveDB(data);
        addHistory("Task created", title.trim());
        renderTasks();
        showToast("New preparation task added.");
    });

    [search, category, status].forEach((control) => {
        control.addEventListener("input", renderTasks);
        control.addEventListener("change", renderTasks);
    });

    renderTasks();
});