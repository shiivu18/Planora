export const STATUS_LABELS = {
    todo: "To Do",
    in_progress: "In Progress",
    review: "Under Review",
    done: "Done"
};

export const PRIORITY_LABELS = {
    low: "Low",
    medium: "Medium",
    high: "High"
};

export function isTaskOverdue(task) {
    if (!task?.dueDate || task.status === "done") return false;
    const due = new Date(task.dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    due.setHours(0, 0, 0, 0);
    return due < today;
}

export function formatShortDate(dateValue) {
    if (!dateValue) return "No due date";
    return new Date(dateValue).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric"
    });
}

const AVATAR_PALETTE = [
    "#4f46e5",
    "#0284c7",
    "#059669",
    "#d97706",
    "#7c3aed",
    "#db2777",
    "#0d9488",
    "#2563eb"
];

export function getColorForString(str = "") {
    let hash = 0;
    for (let i = 0; i < str.length; i += 1) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return AVATAR_PALETTE[Math.abs(hash) % AVATAR_PALETTE.length];
}

export function getInitials(name = "") {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "?";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
