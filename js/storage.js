const DB_KEY = "nexora_professional_v3";

const DEFAULT_DB = {
    profile: {
        name: "",
        email: "",
        password: "",
        college: "",
        department: ""
    },
    career: {
        path: "Software Development",
        role: "Full Stack Developer",
        targetDate: "",
        objective: "Become placement-ready with consistent technical practice, projects and interview preparation.",
        companies: ["Zoho", "TCS", "Infosys"]
    },
    tasks: [
        { id: 1, title: "Solve 5 aptitude problems", category: "Aptitude", priority: "High", done: true },
        { id: 2, title: "Practice arrays and strings", category: "DSA", priority: "High", done: true },
        { id: 3, title: "Build one portfolio feature", category: "Projects", priority: "Medium", done: false },
        { id: 4, title: "Practice a two-minute introduction", category: "Communication", priority: "Medium", done: false },
        { id: 5, title: "Revise JavaScript fundamentals", category: "Programming", priority: "High", done: false }
    ],
    skills: [
        { id: 1, name: "Aptitude", score: 62, group: "Core" },
        { id: 2, name: "DSA", score: 48, group: "Technical" },
        { id: 3, name: "Programming", score: 70, group: "Technical" },
        { id: 4, name: "Projects", score: 55, group: "Practical" },
        { id: 5, name: "Communication", score: 68, group: "Soft Skill" },
        { id: 6, name: "Resume", score: 75, group: "Career" },
        { id: 7, name: "Interview", score: 40, group: "Career" }
    ],
    roadmap: [
        { id: 1, name: "Foundation", desc: "Programming basics, Git and a reliable study routine.", progress: 100 },
        { id: 2, name: "Aptitude", desc: "Quantitative, logical and verbal reasoning practice.", progress: 70 },
        { id: 3, name: "Technical Skills", desc: "DSA, programming and core computer science.", progress: 52 },
        { id: 4, name: "Projects", desc: "Build, document and explain practical work.", progress: 45 },
        { id: 5, name: "Resume", desc: "Create a focused, evidence-based placement resume.", progress: 80 },
        { id: 6, name: "Interview", desc: "Practice HR, technical and company-specific rounds.", progress: 35 },
        { id: 7, name: "Placement Ready", desc: "Run final simulations and targeted applications.", progress: 0 }
    ],
    history: [],
    assessments: [],
    streak: {
        current: 5,
        longest: 12,
        week: [1, 1, 1, 1, 1, 0, 0]
    }
};

function cloneData(value) {
    return JSON.parse(JSON.stringify(value));
}

function mergeData(saved) {
    const base = cloneData(DEFAULT_DB);
    return {
        ...base,
        ...saved,
        profile: { ...base.profile, ...(saved.profile || {}) },
        career: { ...base.career, ...(saved.career || {}) },
        streak: { ...base.streak, ...(saved.streak || {}) },
        tasks: Array.isArray(saved.tasks) ? saved.tasks : base.tasks,
        skills: Array.isArray(saved.skills) ? saved.skills : base.skills,
        roadmap: Array.isArray(saved.roadmap) ? saved.roadmap : base.roadmap,
        history: Array.isArray(saved.history) ? saved.history : base.history,
        assessments: Array.isArray(saved.assessments) ? saved.assessments : base.assessments
    };
}

function getDB() {
    const saved = localStorage.getItem(DB_KEY);

    if (!saved) {
        const fresh = cloneData(DEFAULT_DB);
        localStorage.setItem(DB_KEY, JSON.stringify(fresh));
        return fresh;
    }

    try {
        return mergeData(JSON.parse(saved));
    } catch (error) {
        const fresh = cloneData(DEFAULT_DB);
        localStorage.setItem(DB_KEY, JSON.stringify(fresh));
        return fresh;
    }
}

function saveDB(data) {
    localStorage.setItem(DB_KEY, JSON.stringify(data));
}

function addHistory(type, text) {
    const db = getDB();

    db.history.unshift({
        id: Date.now(),
        date: new Date().toISOString(),
        type,
        text
    });

    db.history = db.history.slice(0, 100);
    saveDB(db);
}

function taskScore(db) {
    if (!db.tasks.length) {
        return 0;
    }

    return Math.round(
        db.tasks.filter((task) => task.done).length / db.tasks.length * 100
    );
}

function skillScore(db) {
    if (!db.skills.length) {
        return 0;
    }

    return Math.round(
        db.skills.reduce((total, skill) => total + Number(skill.score || 0), 0) / db.skills.length
    );
}

function roadmapScore(db) {
    if (!db.roadmap.length) {
        return 0;
    }

    return Math.round(
        db.roadmap.reduce((total, stage) => total + Number(stage.progress || 0), 0) / db.roadmap.length
    );
}

function readinessScore(db) {
    return Math.round(
        taskScore(db) * 0.35 +
        skillScore(db) * 0.40 +
        roadmapScore(db) * 0.25
    );
}

function readinessLevel(score) {
    if (score >= 85) {
        return "Interview Ready";
    }

    if (score >= 70) {
        return "Advanced";
    }

    if (score >= 45) {
        return "Intermediate";
    }

    return "Beginner";
}

function escapeHTML(value) {
    return String(value ?? "").replace(
        /[&<>"']/g,
        (character) => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[character])
    );
}

function showToast(message) {
    const oldToast = document.querySelector(".toast");

    if (oldToast) {
        oldToast.remove();
    }

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 2400);
}

function formatDate(value) {
    if (!value) {
        return "Not set";
    }

    return new Date(value + "T00:00:00").toLocaleDateString(
        "en-IN",
        {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }
    );
}

function daysUntil(value) {
    if (!value) {
        return null;
    }

    const target = new Date(value + "T00:00:00");
    const today = new Date();

    today.setHours(0, 0, 0, 0);

    return Math.ceil((target - today) / 86400000);
}

function exportReport() {
    const db = getDB();

    const report = {
        generatedAt: new Date().toISOString(),
        profile: db.profile,
        career: db.career,
        readiness: {
            score: readinessScore(db),
            level: readinessLevel(readinessScore(db))
        },
        taskProgress: taskScore(db),
        skillIndex: skillScore(db),
        roadmapProgress: roadmapScore(db),
        tasks: db.tasks,
        skills: db.skills,
        roadmap: db.roadmap,
        history: db.history,
        assessments: db.assessments,
        streak: db.streak
    };

    const blob = new Blob(
        [JSON.stringify(report, null, 2)],
        { type: "application/json" }
    );

    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);
    link.download = "nexora-placement-report.json";
    link.click();

    URL.revokeObjectURL(link.href);
    showToast("Placement report exported.");
}