import { useCallback, useContext, useEffect, useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import API from "../services/api";
import { AuthContext } from "../context/authContextValue";
import MyAssignedTasks from "../components/tasks/MyAssignedTasks";
import { Alert, Avatar, RoleBadge } from "../components/ui/Badges";
import {
    AlertCircleIcon,
    CheckCircleIcon,
    CheckSquareIcon,
    ChevronRightIcon,
    ClockIcon,
    FolderKanbanIcon,
    LayersIcon,
    PlusIcon,
    RefreshIcon
} from "../components/ui/Icons";

function Dashboard() {
    const { user, currentUserId } = useContext(AuthContext);
    const {
        projects = [],
        refreshTick = 0,
        openCreateProject
    } = useOutletContext() || {};
    const navigate = useNavigate();

    const [stats, setStats] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [localRefresh, setLocalRefresh] = useState(0);

    const fetchStats = useCallback(async () => {
        try {
            setLoading(true);
            setError("");
            const response = await API.get("/dashboard/stats");
            setStats(response.data);
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to load dashboard statistics"
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let cancelled = false;
        API.get("/dashboard/stats")
            .then((response) => {
                if (cancelled) return;
                setStats(response.data);
                setError("");
            })
            .catch((err) => {
                if (cancelled) return;
                setError(
                    err.response?.data?.message || "Unable to load dashboard statistics"
                );
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [refreshTick, localRefresh]);

    const handleTaskChanged = () => {
        setLocalRefresh((prev) => prev + 1);
    };

    const totalTasks = stats?.totalTasks || 0;
    const completionPct =
        totalTasks > 0
            ? Math.round(((stats?.completedTasks || 0) / totalTasks) * 100)
            : 0;

    const pct = (count) => (totalTasks > 0 ? `${(count / totalTasks) * 100}%` : "0%");

    const greetingName = user?.name ? `, ${user.name.split(" ")[0]}` : "";

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1>Welcome back{greetingName}</h1>
                    <p>
                        Here is a live summary of your projects, task progress, and
                        assigned work.
                    </p>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={fetchStats}
                        disabled={loading}
                    >
                        <RefreshIcon size={15} className={loading ? "spin" : ""} />
                        <span>Refresh</span>
                    </button>

                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={openCreateProject}
                    >
                        <PlusIcon size={16} />
                        <span>New Project</span>
                    </button>
                </div>
            </div>

            <Alert type="error">{error}</Alert>

            {loading && !stats ? (
                <div className="kpi-grid">
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                        <div key={n} className="kpi-card">
                            <div className="skeleton-line" style={{ width: "55%" }} />
                            <div className="skeleton-line" style={{ width: "35%", height: 28 }} />
                            <div className="skeleton-line" style={{ width: "70%" }} />
                        </div>
                    ))}
                </div>
            ) : (
                stats && (
                    <>
                        <div className="kpi-grid">
                            <div className="kpi-card">
                                <div className="kpi-card-top">
                                    <span className="kpi-label">Total Projects</span>
                                    <span
                                        className="kpi-icon"
                                        style={{ background: "var(--accent-soft)", color: "var(--accent)" }}
                                    >
                                        <FolderKanbanIcon size={16} />
                                    </span>
                                </div>
                                <div className="kpi-value tabular-nums">{stats.totalProjects}</div>
                                <div className="kpi-sub tabular-nums">
                                    {stats.ownedProjects} owned · {stats.memberProjects} joined
                                </div>
                            </div>

                            <div className="kpi-card">
                                <div className="kpi-card-top">
                                    <span className="kpi-label">Total Tasks</span>
                                    <span
                                        className="kpi-icon"
                                        style={{ background: "var(--bg-muted)", color: "var(--text-secondary)" }}
                                    >
                                        <LayersIcon size={16} />
                                    </span>
                                </div>
                                <div className="kpi-value tabular-nums">{stats.totalTasks}</div>
                                <div className="kpi-sub tabular-nums">
                                    {stats.todoTasks} waiting in To Do
                                </div>
                            </div>

                            <div className="kpi-card">
                                <div className="kpi-card-top">
                                    <span className="kpi-label">In Progress</span>
                                    <span
                                        className="kpi-icon"
                                        style={{ background: "var(--progress-bg)", color: "var(--progress-text)" }}
                                    >
                                        <ClockIcon size={16} />
                                    </span>
                                </div>
                                <div className="kpi-value tabular-nums">{stats.inProgressTasks}</div>
                                <div className="kpi-sub">Active work items</div>
                            </div>

                            <div className="kpi-card">
                                <div className="kpi-card-top">
                                    <span className="kpi-label">Under Review</span>
                                    <span
                                        className="kpi-icon"
                                        style={{ background: "var(--review-bg)", color: "var(--review-text)" }}
                                    >
                                        <CheckSquareIcon size={16} />
                                    </span>
                                </div>
                                <div className="kpi-value tabular-nums">{stats.reviewTasks}</div>
                                <div className="kpi-sub">Awaiting sign-off</div>
                            </div>

                            <div className="kpi-card">
                                <div className="kpi-card-top">
                                    <span className="kpi-label">Completed</span>
                                    <span
                                        className="kpi-icon"
                                        style={{ background: "var(--done-bg)", color: "var(--done-text)" }}
                                    >
                                        <CheckCircleIcon size={16} />
                                    </span>
                                </div>
                                <div className="kpi-value tabular-nums">{stats.completedTasks}</div>
                                <div className="kpi-sub tabular-nums">
                                    {completionPct}% completion rate
                                </div>
                            </div>

                            <div
                                className="kpi-card"
                                style={
                                    stats.overdueTasks > 0
                                        ? { borderColor: "var(--danger-border)", background: "#fffafa" }
                                        : undefined
                                }
                            >
                                <div className="kpi-card-top">
                                    <span className="kpi-label">Overdue</span>
                                    <span
                                        className="kpi-icon"
                                        style={{ background: "var(--danger-bg)", color: "var(--danger-text)" }}
                                    >
                                        <AlertCircleIcon size={16} />
                                    </span>
                                </div>
                                <div
                                    className="kpi-value tabular-nums"
                                    style={
                                        stats.overdueTasks > 0
                                            ? { color: "var(--danger-text)" }
                                            : undefined
                                    }
                                >
                                    {stats.overdueTasks}
                                </div>
                                <div className="kpi-sub">
                                    {stats.overdueTasks > 0 ? "Needs immediate attention" : "All deadlines on track"}
                                </div>
                            </div>
                        </div>

                        <div className="card progress-card">
                            <div className="progress-header">
                                <div>
                                    <h3 style={{ fontSize: 15, fontWeight: 700 }}>
                                        Task Status Distribution
                                    </h3>
                                    <span style={{ fontSize: 12.5, color: "var(--text-muted)" }}>
                                        All tasks in owned projects &amp; tasks assigned to you in joined projects
                                    </span>
                                </div>
                                <span
                                    className="badge badge-status-done tabular-nums"
                                    style={{ fontWeight: 600 }}
                                >
                                    {completionPct}% Complete
                                </span>
                            </div>

                            <div className="progress-bar-track" aria-label="Task status distribution">
                                <div
                                    className="progress-segment"
                                    style={{ width: pct(stats.completedTasks), backgroundColor: "var(--done-dot)" }}
                                    title={`Completed: ${stats.completedTasks}`}
                                />
                                <div
                                    className="progress-segment"
                                    style={{ width: pct(stats.reviewTasks), backgroundColor: "var(--review-dot)" }}
                                    title={`Under Review: ${stats.reviewTasks}`}
                                />
                                <div
                                    className="progress-segment"
                                    style={{ width: pct(stats.inProgressTasks), backgroundColor: "var(--progress-dot)" }}
                                    title={`In Progress: ${stats.inProgressTasks}`}
                                />
                                <div
                                    className="progress-segment"
                                    style={{ width: pct(stats.todoTasks), backgroundColor: "var(--todo-dot)" }}
                                    title={`To Do: ${stats.todoTasks}`}
                                />
                            </div>

                            <div className="progress-legend">
                                <span className="legend-item">
                                    <span className="legend-dot" style={{ background: "var(--done-dot)" }} />
                                    Done ({stats.completedTasks})
                                </span>
                                <span className="legend-item">
                                    <span className="legend-dot" style={{ background: "var(--review-dot)" }} />
                                    Review ({stats.reviewTasks})
                                </span>
                                <span className="legend-item">
                                    <span className="legend-dot" style={{ background: "var(--progress-dot)" }} />
                                    In Progress ({stats.inProgressTasks})
                                </span>
                                <span className="legend-item">
                                    <span className="legend-dot" style={{ background: "var(--todo-dot)" }} />
                                    To Do ({stats.todoTasks})
                                </span>
                            </div>
                        </div>
                    </>
                )
            )}

            <div className="dashboard-split">
                <MyAssignedTasks
                    compact
                    refreshTrigger={refreshTick}
                    onTaskChanged={handleTaskChanged}
                />

                <div className="card">
                    <div className="card-header">
                        <div className="card-title">
                            <FolderKanbanIcon size={17} style={{ color: "var(--accent)" }} />
                            <span>Projects</span>
                            <span className="tab-count">{projects.length}</span>
                        </div>
                        <Link to="/projects" className="btn btn-secondary btn-sm">
                            View All
                        </Link>
                    </div>

                    {projects.length === 0 ? (
                        <div className="empty-state" style={{ padding: "36px 20px" }}>
                            <div className="empty-state-icon">
                                <FolderKanbanIcon size={20} />
                            </div>
                            <h3>No projects yet</h3>
                            <p>Start a project to organize tasks and collaborate with teammates.</p>
                            <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={openCreateProject}
                            >
                                <PlusIcon size={14} />
                                <span>Create Project</span>
                            </button>
                        </div>
                    ) : (
                        <div>
                            {projects.slice(0, 6).map((project) => {
                                const isOwner =
                                    currentUserId &&
                                    String(project.owner?._id || project.owner) ===
                                        String(currentUserId);
                                const memberCount = project.members?.length || 0;

                                return (
                                    <div
                                        key={project._id}
                                        className="compact-project-item"
                                        onClick={() => navigate(`/projects/${project._id}`)}
                                    >
                                        <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
                                            <Avatar
                                                name={project.name}
                                                size="sm"
                                                title={project.name}
                                            />
                                            <div style={{ minWidth: 0 }}>
                                                <div
                                                    style={{
                                                        fontWeight: 600,
                                                        fontSize: 13.5,
                                                        color: "var(--text-primary)",
                                                        overflow: "hidden",
                                                        textOverflow: "ellipsis",
                                                        whiteSpace: "nowrap"
                                                    }}
                                                >
                                                    {project.name}
                                                </div>
                                                <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                                                    {memberCount}{" "}
                                                    {memberCount === 1 ? "member" : "members"} ·{" "}
                                                    {project.owner?.name || "Unknown"}
                                                </div>
                                            </div>
                                        </div>

                                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                            <RoleBadge isOwner={isOwner} />
                                            <ChevronRightIcon
                                                size={15}
                                                style={{ color: "var(--text-faint)" }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
