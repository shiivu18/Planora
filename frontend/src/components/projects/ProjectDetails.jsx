import { useCallback, useContext, useEffect, useState } from "react";
import { useNavigate, useOutletContext, useParams } from "react-router-dom";
import API from "../../services/api";
import { AuthContext } from "../../context/authContextValue";
import EditProject from "./EditProject";
import MemberManagement from "./MemberManagement";
import TaskList from "../tasks/TaskList";
import { Alert, Avatar, RoleBadge } from "../ui/Badges";
import { formatShortDate } from "../../utils/formatters";
import {
    ArrowLeftIcon,
    CalendarIcon,
    CheckSquareIcon,
    EditIcon,
    TrashIcon,
    UsersIcon
} from "../ui/Icons";
import { ConfirmModal } from "../ui/Modal";

function ProjectDetailsInner({
    projectId,
    onBack,
    onProjectDeleted,
    onTaskChanged
}) {
    const navigate = useNavigate();
    const outletContext = useOutletContext() || {};
    const { refreshWorkspace } = outletContext;
    const { currentUserId } = useContext(AuthContext);

    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [activeTab, setActiveTab] = useState("tasks");

    const [isEditing, setIsEditing] = useState(false);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [taskRefreshTrigger, setTaskRefreshTrigger] = useState(0);

    const fetchProject = useCallback(async () => {
        if (!projectId) return;
        try {
            setLoading(true);
            const response = await API.get(`/projects/${projectId}`);
            setProject(response.data.project || response.data);
            setError("");
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to load project details"
            );
        } finally {
            setLoading(false);
        }
    }, [projectId]);

    useEffect(() => {
        if (!projectId) return;
        let cancelled = false;
        API.get(`/projects/${projectId}`)
            .then((response) => {
                if (cancelled) return;
                setProject(response.data.project || response.data);
                setError("");
            })
            .catch((err) => {
                if (cancelled) return;
                setError(
                    err.response?.data?.message || "Unable to load project details"
                );
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [projectId]);

    const isOwner =
        currentUserId !== null &&
        String(project?.owner?._id || project?.owner) === String(currentUserId);

    const handleTaskChanged = () => {
        setTaskRefreshTrigger((prev) => prev + 1);
        if (onTaskChanged) onTaskChanged();
    };

    const handleBack = () => {
        if (onBack) {
            onBack();
        } else {
            navigate("/projects");
        }
    };

    const handleConfirmDelete = async () => {
        if (!isOwner) return;
        try {
            setDeleteLoading(true);
            await API.delete(`/projects/${projectId}`);
            setDeleteModalOpen(false);
            if (refreshWorkspace) refreshWorkspace();
            if (onProjectDeleted) {
                onProjectDeleted();
            } else {
                navigate("/projects", { replace: true });
            }
        } catch (err) {
            setError(err.response?.data?.message || "Unable to delete project");
            setDeleteModalOpen(false);
        } finally {
            setDeleteLoading(false);
        }
    };

    if (loading && !project) {
        return (
            <div className="card" style={{ padding: 28, display: "flex", flexDirection: "column", gap: 14 }}>
                <div className="skeleton-line" style={{ width: "35%", height: 22 }} />
                <div className="skeleton-line" style={{ width: "65%" }} />
                <div className="skeleton-line" style={{ width: "50%" }} />
            </div>
        );
    }

    if (error && !project) {
        return (
            <div>
                <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={handleBack}
                    style={{ marginBottom: 16 }}
                >
                    <ArrowLeftIcon size={15} />
                    <span>Back to Projects</span>
                </button>
                <Alert type="error">{error}</Alert>
            </div>
        );
    }

    if (!project) {
        return (
            <div className="card">
                <div className="empty-state">
                    <h3>Project not found</h3>
                    <p>This project may have been deleted or you no longer have access.</p>
                    <button type="button" className="btn btn-secondary" onClick={handleBack}>
                        Back to Projects
                    </button>
                </div>
            </div>
        );
    }

    const memberCount = project.members?.length || 0;

    return (
        <div>
            <div style={{ marginBottom: 14 }}>
                <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={handleBack}
                    style={{ paddingLeft: 6 }}
                >
                    <ArrowLeftIcon size={15} />
                    <span>All Projects</span>
                </button>
            </div>

            <Alert type="error">{error}</Alert>

            <div className="project-hero">
                <div className="project-hero-top">
                    <div style={{ flex: 1, minWidth: 240 }}>
                        <div className="project-hero-title-row">
                            <h1>{project.name}</h1>
                            <RoleBadge isOwner={isOwner} />
                        </div>

                        <p className="project-hero-desc">
                            {project.description || "No description provided for this project."}
                        </p>

                        <div className="project-hero-meta">
                            <span className="meta-item">
                                <Avatar
                                    name={project.owner?.name || "Owner"}
                                    size="xs"
                                />
                                <span>
                                    Owner: <strong>{project.owner?.name || "Unknown"}</strong>
                                </span>
                            </span>

                            <span className="meta-item">
                                <UsersIcon size={14} />
                                <span>
                                    {memberCount} {memberCount === 1 ? "member" : "members"}
                                </span>
                            </span>

                            <span className="meta-item">
                                <CalendarIcon size={14} />
                                <span>Created {formatShortDate(project.createdAt)}</span>
                            </span>
                        </div>
                    </div>

                    {isOwner && (
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => setIsEditing(true)}
                            >
                                <EditIcon size={14} />
                                <span>Edit Project</span>
                            </button>

                            <button
                                type="button"
                                className="btn btn-danger-outline btn-sm"
                                onClick={() => setDeleteModalOpen(true)}
                            >
                                <TrashIcon size={14} />
                                <span>Delete</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <div style={{ marginBottom: 20 }}>
                <div className="tabs-bar" role="tablist" aria-label="Project sections">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === "tasks"}
                        className={`tab-btn ${activeTab === "tasks" ? "active" : ""}`}
                        onClick={() => setActiveTab("tasks")}
                    >
                        <CheckSquareIcon size={15} />
                        <span>Tasks &amp; Board</span>
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === "team"}
                        className={`tab-btn ${activeTab === "team" ? "active" : ""}`}
                        onClick={() => setActiveTab("team")}
                    >
                        <UsersIcon size={15} />
                        <span>Team &amp; Members</span>
                        <span className="tab-count">{memberCount}</span>
                    </button>
                </div>
            </div>

            {activeTab === "tasks" ? (
                <TaskList
                    project={{
                        ...project,
                        currentUserId
                    }}
                    refreshTrigger={taskRefreshTrigger}
                    onTaskChanged={handleTaskChanged}
                    isOwner={isOwner}
                />
            ) : (
                <MemberManagement
                    project={project}
                    isOwner={isOwner}
                    onMembersUpdated={async () => {
                        await fetchProject();
                        if (refreshWorkspace) refreshWorkspace();
                    }}
                />
            )}

            {isEditing && isOwner && (
                <EditProject
                    isOpen={isEditing}
                    project={project}
                    onProjectUpdated={async () => {
                        setIsEditing(false);
                        await fetchProject();
                        if (refreshWorkspace) refreshWorkspace();
                    }}
                    onCancel={() => setIsEditing(false)}
                />
            )}

            <ConfirmModal
                isOpen={deleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
                onConfirm={handleConfirmDelete}
                loading={deleteLoading}
                title="Delete Project"
                confirmLabel="Delete Project"
                message={`Are you sure you want to delete "${project.name}"? This action cannot be undone.`}
            />
        </div>
    );
}

export default function ProjectDetails(props) {
    const { id: routeProjectId } = useParams();
    const projectId = props.projectId || routeProjectId;
    return <ProjectDetailsInner key={projectId} {...props} projectId={projectId} />;
}
