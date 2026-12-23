import { useCallback, useEffect, useMemo, useState } from "react";
import API from "../../services/api";
import CreateTask from "./CreateTask";
import EditTask from "./EditTask";
import KanbanBoard from "./KanbanBoard";
import { Alert, Avatar, PriorityBadge, StatusBadge } from "../ui/Badges";
import { formatShortDate, isTaskOverdue } from "../../utils/formatters";
import {
    CheckSquareIcon,
    ClockIcon,
    ColumnsIcon,
    EditIcon,
    ListIcon,
    PlusIcon,
    SearchIcon,
    TrashIcon
} from "../ui/Icons";
import { ConfirmModal, Modal } from "../ui/Modal";

function TaskList({ project, refreshTrigger, onTaskChanged, isOwner }) {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [view, setView] = useState("board");

    // Filters within the project
    const [search, setSearch] = useState("");
    const [priorityFilter, setPriorityFilter] = useState("all");
    const [assigneeFilter, setAssigneeFilter] = useState("all");

    // Modals
    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState(null);
    const [deletingTask, setDeletingTask] = useState(null);
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [detailTask, setDetailTask] = useState(null);

    const fetchTasks = useCallback(async () => {
        try {
            setLoading(true);
            const response = await API.get("/tasks", {
                params: { projectId: project._id }
            });
            setTasks(response.data.tasks || []);
            setError("");
        } catch (err) {
            setError(err.response?.data?.message || "Unable to load tasks");
        } finally {
            setLoading(false);
        }
    }, [project._id]);

    useEffect(() => {
        let cancelled = false;
        API.get("/tasks", {
            params: { projectId: project._id }
        })
            .then((response) => {
                if (cancelled) return;
                setTasks(response.data.tasks || []);
                setError("");
            })
            .catch((err) => {
                if (cancelled) return;
                setError(err.response?.data?.message || "Unable to load tasks");
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [project._id, refreshTrigger]);

    const handleStatusChange = async (taskId, status) => {
        // Optimistic update
        const previousTasks = tasks;
        setTasks((prev) =>
            prev.map((t) => (t._id === taskId ? { ...t, status } : t))
        );
        setDetailTask((prev) =>
            prev && prev._id === taskId ? { ...prev, status } : prev
        );

        try {
            setError("");
            await API.patch(`/tasks/${taskId}/status`, { status });
            if (onTaskChanged) onTaskChanged();
        } catch (err) {
            setTasks(previousTasks);
            setError(
                err.response?.data?.message || "Unable to update task status"
            );
            await fetchTasks();
        }
    };

    const handleConfirmDelete = async () => {
        if (!isOwner || !deletingTask) return;

        try {
            setDeleteLoading(true);
            setError("");
            await API.delete(`/tasks/${deletingTask._id}`);
            setDeletingTask(null);
            if (detailTask?._id === deletingTask._id) {
                setDetailTask(null);
            }
            await fetchTasks();
            if (onTaskChanged) onTaskChanged();
        } catch (err) {
            setError(err.response?.data?.message || "Unable to delete task");
        } finally {
            setDeleteLoading(false);
        }
    };

    const handleOpenTaskDetail = async (task) => {
        setDetailTask(task);
        try {
            const res = await API.get(`/tasks/${task._id}`);
            if (res.data?.task) {
                setDetailTask(res.data.task);
            }
        } catch {
            // Keep existing task snapshot if fetch fails
        }
    };

    const teamUsers = useMemo(() => {
        const map = new Map();
        if (project?.owner?._id) {
            map.set(String(project.owner._id), project.owner);
        }
        (project?.members || []).forEach((m) => {
            if (m?._id) map.set(String(m._id), m);
        });
        return Array.from(map.values());
    }, [project]);

    const filteredTasks = useMemo(() => {
        const q = search.trim().toLowerCase();
        return tasks.filter((task) => {
            const matchesSearch =
                !q ||
                task.title?.toLowerCase().includes(q) ||
                task.description?.toLowerCase().includes(q);
            const matchesPriority =
                priorityFilter === "all" || task.priority === priorityFilter;

            const assigneeId = String(task.assignedTo?._id || task.assignedTo || "");
            const matchesAssignee =
                assigneeFilter === "all" ||
                (assigneeFilter === "unassigned" && !assigneeId) ||
                assigneeId === assigneeFilter;

            return matchesSearch && matchesPriority && matchesAssignee;
        });
    }, [tasks, search, priorityFilter, assigneeFilter]);

    const canUserUpdateStatus = (task) => {
        if (!task) return false;
        const assignedUserId = task.assignedTo?._id || task.assignedTo;
        return (
            isOwner ||
            (!!project.currentUserId &&
                String(assignedUserId || "") === String(project.currentUserId))
        );
    };

    return (
        <div>
            <Alert type="error">{error}</Alert>

            <div className="toolbar">
                <div className="filter-controls">
                    <div className="tabs-bar" role="tablist" aria-label="Task view mode">
                        <button
                            type="button"
                            role="tab"
                            aria-selected={view === "board"}
                            className={`tab-btn ${view === "board" ? "active" : ""}`}
                            onClick={() => setView("board")}
                        >
                            <ColumnsIcon size={14} />
                            <span>Board</span>
                        </button>
                        <button
                            type="button"
                            role="tab"
                            aria-selected={view === "list"}
                            className={`tab-btn ${view === "list" ? "active" : ""}`}
                            onClick={() => setView("list")}
                        >
                            <ListIcon size={14} />
                            <span>List</span>
                        </button>
                    </div>

                    <div className="search-input-wrap">
                        <SearchIcon size={15} />
                        <input
                            type="text"
                            className="search-input"
                            placeholder="Search tasks in this project..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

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
                        value={assigneeFilter}
                        onChange={(e) => setAssigneeFilter(e.target.value)}
                        aria-label="Filter by assignee"
                    >
                        <option value="all">All Assignees</option>
                        <option value="unassigned">Unassigned</option>
                        {teamUsers.map((member) => (
                            <option key={member._id} value={member._id}>
                                {member.name}
                            </option>
                        ))}
                    </select>
                </div>

                {isOwner && (
                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => setCreateModalOpen(true)}
                    >
                        <PlusIcon size={15} />
                        <span>New Task</span>
                    </button>
                )}
            </div>

            {loading && tasks.length === 0 ? (
                <div className="card" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 14 }}>
                    <div className="skeleton-line" style={{ width: "45%", height: 18 }} />
                    <div className="skeleton-line" style={{ width: "85%" }} />
                    <div className="skeleton-line" style={{ width: "70%" }} />
                </div>
            ) : view === "board" ? (
                <KanbanBoard
                    tasks={filteredTasks}
                    onStatusChange={handleStatusChange}
                    isOwner={isOwner}
                    currentUserId={project.currentUserId}
                    onSelectTask={handleOpenTaskDetail}
                    onEditTask={(task) => setEditingTask(task)}
                    onDeleteTask={(task) => setDeletingTask(task)}
                />
            ) : filteredTasks.length === 0 ? (
                <div className="card">
                    <div className="empty-state">
                        <div className="empty-state-icon">
                            <CheckSquareIcon size={22} />
                        </div>
                        <h3>
                            {tasks.length === 0
                                ? "No tasks in this project yet"
                                : "No matching tasks"}
                        </h3>
                        <p>
                            {tasks.length === 0
                                ? isOwner
                                    ? "Create your first task and assign it to a team member."
                                    : "Tasks created by the project owner will appear here."
                                : "Try adjusting your search or filter selections."}
                        </p>
                        {tasks.length === 0 && isOwner && (
                            <button
                                type="button"
                                className="btn btn-primary"
                                onClick={() => setCreateModalOpen(true)}
                            >
                                <PlusIcon size={15} />
                                <span>Create Task</span>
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
                                <th>Assignee</th>
                                <th>Priority</th>
                                <th>Status</th>
                                <th>Due Date</th>
                                {isOwner && <th style={{ textAlign: "right" }}>Actions</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {filteredTasks.map((task) => {
                                const canUpdate = canUserUpdateStatus(task);
                                const overdue = isTaskOverdue(task);

                                return (
                                    <tr key={task._id}>
                                        <td>
                                            <span
                                                className="task-row-title"
                                                onClick={() => handleOpenTaskDetail(task)}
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
                                            {task.assignedTo?.name ? (
                                                <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                                                    <Avatar name={task.assignedTo.name} size="xs" />
                                                    <span>{task.assignedTo.name}</span>
                                                </div>
                                            ) : (
                                                <span style={{ color: "var(--text-faint)" }}>
                                                    Unassigned
                                                </span>
                                            )}
                                        </td>

                                        <td>
                                            <PriorityBadge priority={task.priority} />
                                        </td>

                                        <td>
                                            {canUpdate ? (
                                                <select
                                                    className="inline-status-select"
                                                    value={task.status}
                                                    onChange={(e) =>
                                                        handleStatusChange(task._id, e.target.value)
                                                    }
                                                    aria-label={`Status for ${task.title}`}
                                                >
                                                    <option value="todo">To Do</option>
                                                    <option value="in_progress">In Progress</option>
                                                    <option value="review">Under Review</option>
                                                    <option value="done">Done</option>
                                                </select>
                                            ) : (
                                                <StatusBadge status={task.status} />
                                            )}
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

                                        {isOwner && (
                                            <td style={{ textAlign: "right" }}>
                                                <div style={{ display: "inline-flex", gap: 4 }}>
                                                    <button
                                                        type="button"
                                                        className="btn-icon"
                                                        title="Edit task"
                                                        onClick={() => setEditingTask(task)}
                                                    >
                                                        <EditIcon size={15} />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="btn-icon danger"
                                                        title="Delete task"
                                                        onClick={() => setDeletingTask(task)}
                                                    >
                                                        <TrashIcon size={15} />
                                                    </button>
                                                </div>
                                            </td>
                                        )}
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {isOwner && (
                <CreateTask
                    isOpen={createModalOpen}
                    onClose={() => setCreateModalOpen(false)}
                    project={project}
                    onTaskCreated={async () => {
                        await fetchTasks();
                        if (onTaskChanged) onTaskChanged();
                    }}
                />
            )}

            {editingTask && isOwner && (
                <EditTask
                    isOpen={!!editingTask}
                    task={editingTask}
                    project={project}
                    onTaskUpdated={async () => {
                        setEditingTask(null);
                        await fetchTasks();
                        if (onTaskChanged) onTaskChanged();
                    }}
                    onCancel={() => setEditingTask(null)}
                />
            )}

            <ConfirmModal
                isOpen={!!deletingTask}
                onClose={() => setDeletingTask(null)}
                onConfirm={handleConfirmDelete}
                loading={deleteLoading}
                title="Delete Task"
                confirmLabel="Delete Task"
                message={`Are you sure you want to delete "${deletingTask?.title}"? This action cannot be undone.`}
            />

            <Modal
                isOpen={!!detailTask}
                onClose={() => setDetailTask(null)}
                title={detailTask?.title || "Task Details"}
                footer={
                    <>
                        {isOwner && detailTask && (
                            <>
                                <button
                                    type="button"
                                    className="btn btn-danger-outline"
                                    onClick={() => {
                                        const t = detailTask;
                                        setDetailTask(null);
                                        setDeletingTask(t);
                                    }}
                                >
                                    <TrashIcon size={14} />
                                    <span>Delete</span>
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={() => {
                                        const t = detailTask;
                                        setDetailTask(null);
                                        setEditingTask(t);
                                    }}
                                >
                                    <EditIcon size={14} />
                                    <span>Edit</span>
                                </button>
                            </>
                        )}
                        <button
                            type="button"
                            className="btn btn-primary"
                            onClick={() => setDetailTask(null)}
                        >
                            Close
                        </button>
                    </>
                }
            >
                {detailTask && (
                    <div>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
                            <StatusBadge status={detailTask.status} />
                            <PriorityBadge priority={detailTask.priority} />
                            {isTaskOverdue(detailTask) && (
                                <span className="badge badge-overdue">Overdue</span>
                            )}
                        </div>

                        <p style={{ color: "var(--text-secondary)", fontSize: 14, whiteSpace: "pre-wrap" }}>
                            {detailTask.description || "No description provided for this task."}
                        </p>

                        <div className="task-detail-meta-grid">
                            <div className="task-detail-field">
                                <label>Status</label>
                                {canUserUpdateStatus(detailTask) ? (
                                    <select
                                        className="form-control"
                                        style={{ padding: "6px 10px" }}
                                        value={detailTask.status}
                                        onChange={(e) =>
                                            handleStatusChange(detailTask._id, e.target.value)
                                        }
                                    >
                                        <option value="todo">To Do</option>
                                        <option value="in_progress">In Progress</option>
                                        <option value="review">Under Review</option>
                                        <option value="done">Done</option>
                                    </select>
                                ) : (
                                    <StatusBadge status={detailTask.status} />
                                )}
                            </div>

                            <div className="task-detail-field">
                                <label>Assigned To</label>
                                {detailTask.assignedTo?.name ? (
                                    <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                                        <Avatar name={detailTask.assignedTo.name} size="xs" />
                                        <span>{detailTask.assignedTo.name}</span>
                                    </div>
                                ) : (
                                    <span style={{ color: "var(--text-muted)" }}>Unassigned</span>
                                )}
                            </div>

                            <div className="task-detail-field">
                                <label>Due Date</label>
                                <span
                                    className={
                                        isTaskOverdue(detailTask) ? "kanban-due overdue" : ""
                                    }
                                >
                                    {formatShortDate(detailTask.dueDate)}
                                </span>
                            </div>

                            <div className="task-detail-field">
                                <label>Created By</label>
                                <span>{detailTask.createdBy?.name || "Unknown"}</span>
                            </div>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
}

export default TaskList;
