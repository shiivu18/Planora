import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import API from "../../services/api";
import { Alert, Avatar, PriorityBadge, StatusBadge } from "../ui/Badges";
import { formatShortDate, isTaskOverdue } from "../../utils/formatters";
import {
    CalendarIcon,
    CheckSquareIcon,
    ClockIcon,
    RefreshIcon,
    SearchIcon
} from "../ui/Icons";
import { Modal } from "../ui/Modal";

function MyAssignedTasks({ compact = false, refreshTrigger = 0, onTaskChanged }) {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState(null);
    const [error, setError] = useState("");
    const [selectedTask, setSelectedTask] = useState(null);

    // Search and filter states
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [priorityFilter, setPriorityFilter] = useState("all");
    const [dueDateFilter, setDueDateFilter] = useState("all");
    const [sortBy, setSortBy] = useState("default");

    const fetchMyTasks = useCallback(async () => {
        try {
            setLoading(true);
            setError("");
            const response = await API.get("/tasks/my-tasks");
            setTasks(response.data.tasks || []);
        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to load your assigned tasks"
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let cancelled = false;
        API.get("/tasks/my-tasks")
            .then((response) => {
                if (cancelled) return;
                setTasks(response.data.tasks || []);
                setError("");
            })
            .catch((err) => {
                if (cancelled) return;
                setError(
                    err.response?.data?.message || "Failed to load your assigned tasks"
                );
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [refreshTrigger]);

    const handleStatusUpdate = async (taskId, newStatus) => {
        try {
            setUpdatingId(taskId);
            setError("");
            await API.patch(`/tasks/${taskId}/status`, { status: newStatus });

            setTasks((prev) =>
                prev.map((t) => (t._id === taskId ? { ...t, status: newStatus } : t))
            );
            setSelectedTask((prev) =>
                prev && prev._id === taskId ? { ...prev, status: newStatus } : prev
            );

            if (onTaskChanged) {
                onTaskChanged();
            }
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to update task status"
            );
        } finally {
            setUpdatingId(null);
        }
    };

    const clearFilters = () => {
        setSearch("");
        setStatusFilter("all");
        setPriorityFilter("all");
        setDueDateFilter("all");
        setSortBy("default");
    };

    const hasActiveFilters =
        search ||
        statusFilter !== "all" ||
        priorityFilter !== "all" ||
        dueDateFilter !== "all" ||
        sortBy !== "default";

    const sortedTasks = useMemo(() => {
        const filtered = tasks.filter((task) => {
            const q = search.trim().toLowerCase();
            const matchesSearch =
                !q ||
                task.title?.toLowerCase().includes(q) ||
                task.description?.toLowerCase().includes(q) ||
                task.projectId?.name?.toLowerCase().includes(q);

            const matchesStatus =
                statusFilter === "all" || task.status === statusFilter;
            const matchesPriority =
                priorityFilter === "all" || task.priority === priorityFilter;

            let matchesDueDate = true;
            if (dueDateFilter !== "all") {
                if (!task.dueDate) {
                    matchesDueDate = false;
                } else {
                    const dueDate = new Date(task.dueDate);
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    dueDate.setHours(0, 0, 0, 0);

                    if (dueDateFilter === "overdue") {
                        matchesDueDate = dueDate < today && task.status !== "done";
                    } else if (dueDateFilter === "upcoming") {
                        matchesDueDate = dueDate >= today && task.status !== "done";
                    }
                }
            }

            return matchesSearch && matchesStatus && matchesPriority && matchesDueDate;
        });

        const priorityOrder = { high: 3, medium: 2, low: 1 };
        return [...filtered].sort((a, b) => {
            if (sortBy === "oldest") {
                return (
                    new Date(a.dueDate || "9999-12-31") -
                    new Date(b.dueDate || "9999-12-31")
                );
            }
            if (sortBy === "newest") {
                return (
                    new Date(b.dueDate || "1900-01-01") -
                    new Date(a.dueDate || "1900-01-01")
                );
            }
            if (sortBy === "highPriority") {
                return (priorityOrder[b.priority] || 0) - (priorityOrder[a.priority] || 0);
            }
            if (sortBy === "lowPriority") {
                return (priorityOrder[a.priority] || 0) - (priorityOrder[b.priority] || 0);
            }
            return 0;
        });
    }, [tasks, search, statusFilter, priorityFilter, dueDateFilter, sortBy]);

    // Compact mode for Dashboard Overview
    if (compact) {
        const previewTasks = tasks.slice(0, 6);
        return (
            <div className="card">
                <div className="card-header">
                    <div className="card-title">
                        <CheckSquareIcon size={17} style={{ color: "var(--accent)" }} />
                        <span>My Assigned Tasks</span>
                        <span className="tab-count">{tasks.length}</span>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={fetchMyTasks}
                            disabled={loading}
                            title="Refresh tasks"
                        >
                            <RefreshIcon size={14} className={loading ? "spin" : ""} />
                        </button>
                        <Link to="/my-tasks" className="btn btn-secondary btn-sm">
                            View All
                        </Link>
                    </div>
                </div>

                {error && (
                    <div style={{ padding: "12px 20px 0" }}>
                        <Alert type="error">{error}</Alert>
                    </div>
                )}

                {loading && tasks.length === 0 ? (
                    <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 12 }}>
                        <div className="skeleton-line" style={{ width: "80%" }} />
                        <div className="skeleton-line" style={{ width: "65%" }} />
                        <div className="skeleton-line" style={{ width: "75%" }} />
                    </div>
                ) : previewTasks.length === 0 ? (
                    <div className="empty-state" style={{ padding: "36px 20px" }}>
                        <div className="empty-state-icon">
                            <CheckSquareIcon size={20} />
                        </div>
                        <h3>No tasks assigned yet</h3>
                        <p>Tasks assigned to you across any project will show up here.</p>
                    </div>
                ) : (
                    <div className="compact-task-list">
                        {previewTasks.map((task) => {
                            const overdue = isTaskOverdue(task);
                            return (
                                <div key={task._id} className="compact-task-item">
                                    <div style={{ minWidth: 0, flex: 1 }}>
                                        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                                            <span
                                                className="task-row-title"
                                                onClick={() => setSelectedTask(task)}
                                            >
                                                {task.title}
                                            </span>
                                            <PriorityBadge priority={task.priority} />
                                            {overdue && (
                                                <span className="badge badge-overdue">Overdue</span>
                                            )}
                                        </div>

                                        <div
                                            style={{
                                                display: "flex",
                                                alignItems: "center",
                                                gap: 10,
                                                marginTop: 4,
                                                fontSize: 12.5,
                                                color: "var(--text-muted)",
                                                flexWrap: "wrap"
                                            }}
                                        >
                                            {task.projectId?._id && (
                                                <Link
                                                    to={`/projects/${task.projectId._id}`}
                                                    style={{ color: "var(--accent)", fontWeight: 500 }}
                                                >
                                                    {task.projectId.name}
                                                </Link>
                                            )}
                                            <span>·</span>
                                            <span className="meta-item">
                                                <CalendarIcon size={12} />
                                                {formatShortDate(task.dueDate)}
                                            </span>
                                        </div>
                                    </div>

                                    <select
                                        className="inline-status-select"
                                        value={task.status}
                                        disabled={updatingId === task._id}
                                        onChange={(e) =>
                                            handleStatusUpdate(task._id, e.target.value)
                                        }
                                        aria-label={`Status for ${task.title}`}
                                    >
                                        <option value="todo">To Do</option>
                                        <option value="in_progress">In Progress</option>
                                        <option value="review">Under Review</option>
                                        <option value="done">Done</option>
                                    </select>
                                </div>
                            );
                        })}
                    </div>
                )}

                <TaskQuickDetailModal
                    task={selectedTask}
                    onClose={() => setSelectedTask(null)}
                    onStatusChange={handleStatusUpdate}
                    updating={updatingId === selectedTask?._id}
                />
            </div>
        );
    }

    // Full-page My Assigned Tasks view
    return (
        <div>
            <div className="page-header">
                <div>
                    <h1>My Assigned Tasks</h1>
                    <p>
                        Track and update the status of every task assigned to you across
                        all projects.
                    </p>
                </div>

                <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={fetchMyTasks}
                    disabled={loading}
                >
                    <RefreshIcon size={15} className={loading ? "spin" : ""} />
                    <span>{loading ? "Refreshing..." : "Refresh"}</span>
                </button>
            </div>

            <Alert type="error">{error}</Alert>

            <div className="toolbar">
                <div className="filter-controls">
                    <div className="search-input-wrap">
                        <SearchIcon size={15} />
                        <input
                            type="text"
                            className="search-input"
                            placeholder="Search by task, description, or project..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <select
                        className="filter-select"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        aria-label="Filter by status"
                    >
                        <option value="all">All Statuses</option>
                        <option value="todo">To Do</option>
                        <option value="in_progress">In Progress</option>
                        <option value="review">Under Review</option>
                        <option value="done">Done</option>
                    </select>

                    <select
                        className="filter-select"
                        value={priorityFilter}
                        onChange={(e) => setPriorityFilter(e.target.value)}
                        aria-label="Filter by priority"
                    >
                        <option value="all">All Priorities</option>
                        <option value="high">High</option>
                        <option value="medium">Medium</option>
                        <option value="low">Low</option>
                    </select>

                    <select
                        className="filter-select"
                        value={dueDateFilter}
                        onChange={(e) => setDueDateFilter(e.target.value)}
                        aria-label="Filter by due date"
                    >
                        <option value="all">All Due Dates</option>
                        <option value="upcoming">Upcoming</option>
                        <option value="overdue">Overdue</option>
                    </select>

                    <select
                        className="filter-select"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        aria-label="Sort tasks"
                    >
                        <option value="default">Sort: Default</option>
                        <option value="oldest">Due Date: Earliest</option>
                        <option value="newest">Due Date: Latest</option>
                        <option value="highPriority">Priority: High → Low</option>
                        <option value="lowPriority">Priority: Low → High</option>
                    </select>

                    {hasActiveFilters && (
                        <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={clearFilters}
                        >
                            Clear Filters
                        </button>
                    )}
                </div>

                <span style={{ fontSize: 12.5, color: "var(--text-muted)" }} className="tabular-nums">
                    Showing {sortedTasks.length} of {tasks.length} tasks
                </span>
            </div>

            {loading && tasks.length === 0 ? (
                <div className="card" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 14 }}>
                    <div className="skeleton-line" style={{ width: "70%", height: 18 }} />
                    <div className="skeleton-line" style={{ width: "90%" }} />
                    <div className="skeleton-line" style={{ width: "80%" }} />
                </div>
            ) : sortedTasks.length === 0 ? (
                <div className="card">
                    <div className="empty-state">
                        <div className="empty-state-icon">
                            <CheckSquareIcon size={22} />
                        </div>
                        <h3>
                            {tasks.length === 0
                                ? "No tasks assigned to you yet"
                                : "No tasks match your filters"}
                        </h3>
                        <p>
                            {tasks.length === 0
                                ? "When a project owner assigns a task to you, it will appear here."
                                : "Try clearing your search or adjusting the status, priority, and due date filters."}
                        </p>
                        {hasActiveFilters && (
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={clearFilters}
                            >
                                Reset Filters
                            </button>
                        )}
                    </div>
                </div>
            ) : (
                <div className="task-table-wrap">
                    <table className="task-table">
                        <thead>
                            <tr>
                                <th>Task</th>
                                <th>Project</th>
                                <th>Priority</th>
                                <th>Status</th>
                                <th>Due Date</th>
                                <th>Assigned By</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sortedTasks.map((task) => {
                                const overdue = isTaskOverdue(task);
                                return (
                                    <tr key={task._id}>
                                        <td>
                                            <span
                                                className="task-row-title"
                                                onClick={() => setSelectedTask(task)}
                                            >
                                                {task.title}
                                            </span>
                                            {task.description && (
                                                <div className="task-row-desc">
                                                    {task.description}
                                                </div>
                                            )}
                                        </td>

                                        <td>
                                            {task.projectId?._id ? (
                                                <Link
                                                    to={`/projects/${task.projectId._id}`}
                                                    className="project-pill-link"
                                                >
                                                    {task.projectId.name}
                                                </Link>
                                            ) : (
                                                <span style={{ color: "var(--text-muted)" }}>N/A</span>
                                            )}
                                        </td>

                                        <td>
                                            <PriorityBadge priority={task.priority} />
                                        </td>

                                        <td>
                                            <select
                                                className="inline-status-select"
                                                value={task.status}
                                                disabled={updatingId === task._id}
                                                onChange={(e) =>
                                                    handleStatusUpdate(task._id, e.target.value)
                                                }
                                                aria-label={`Status for ${task.title}`}
                                            >
                                                <option value="todo">To Do</option>
                                                <option value="in_progress">In Progress</option>
                                                <option value="review">Under Review</option>
                                                <option value="done">Done</option>
                                            </select>
                                        </td>

                                        <td>
                                            <span
                                                className={`meta-item tabular-nums ${
                                                    overdue ? "kanban-due overdue" : ""
                                                }`}
                                            >
                                                <ClockIcon size={13} />
                                                <span>{formatShortDate(task.dueDate)}</span>
                                                {overdue && (
                                                    <span className="badge badge-overdue">
                                                        Overdue
                                                    </span>
                                                )}
                                            </span>
                                        </td>

                                        <td>
                                            {task.createdBy?.name ? (
                                                <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                                                    <Avatar name={task.createdBy.name} size="xs" />
                                                    <span>{task.createdBy.name}</span>
                                                </div>
                                            ) : (
                                                <span style={{ color: "var(--text-muted)" }}>—</span>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            <TaskQuickDetailModal
                task={selectedTask}
                onClose={() => setSelectedTask(null)}
                onStatusChange={handleStatusUpdate}
                updating={updatingId === selectedTask?._id}
            />
        </div>
    );
}

function TaskQuickDetailModal({ task, onClose, onStatusChange, updating }) {
    if (!task) return null;
    const overdue = isTaskOverdue(task);

    return (
        <Modal
            isOpen={!!task}
            onClose={onClose}
            title={task.title}
            footer={
                <>
                    {task.projectId?._id && (
                        <Link
                            to={`/projects/${task.projectId._id}`}
                            className="btn btn-secondary"
                            onClick={onClose}
                        >
                            Open Project
                        </Link>
                    )}
                    <button type="button" className="btn btn-primary" onClick={onClose}>
                        Close
                    </button>
                </>
            }
        >
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
                <StatusBadge status={task.status} />
                <PriorityBadge priority={task.priority} />
                {overdue && <span className="badge badge-overdue">Overdue</span>}
            </div>

            <p style={{ color: "var(--text-secondary)", fontSize: 14, whiteSpace: "pre-wrap" }}>
                {task.description || "No description provided for this task."}
            </p>

            <div className="task-detail-meta-grid">
                <div className="task-detail-field">
                    <label>Project</label>
                    <span style={{ fontWeight: 600 }}>
                        {task.projectId?.name || "N/A"}
                    </span>
                </div>

                <div className="task-detail-field">
                    <label>Update Status</label>
                    <select
                        className="form-control"
                        style={{ padding: "6px 10px" }}
                        value={task.status}
                        disabled={updating}
                        onChange={(e) => onStatusChange(task._id, e.target.value)}
                    >
                        <option value="todo">To Do</option>
                        <option value="in_progress">In Progress</option>
                        <option value="review">Under Review</option>
                        <option value="done">Done</option>
                    </select>
                </div>

                <div className="task-detail-field">
                    <label>Due Date</label>
                    <span className={overdue ? "kanban-due overdue" : ""}>
                        {formatShortDate(task.dueDate)}
                    </span>
                </div>

                <div className="task-detail-field">
                    <label>Created By</label>
                    <span>{task.createdBy?.name || "Unknown"}</span>
                </div>
            </div>
        </Modal>
    );
}

export default MyAssignedTasks;
