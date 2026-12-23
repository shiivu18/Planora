import { useCallback, useContext, useMemo, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import API from "../services/api";
import { AuthContext } from "../context/authContextValue";
import { Alert, Avatar, RoleBadge } from "./ui/Badges";
import { formatShortDate, getColorForString } from "../utils/formatters";
import {
    CalendarIcon,
    ChevronRightIcon,
    EditIcon,
    FolderKanbanIcon,
    PlusIcon,
    SearchIcon,
    TrashIcon,
    UsersIcon
} from "./ui/Icons";
import { ConfirmModal } from "./ui/Modal";
import EditProject from "./projects/EditProject";

function ProjectList() {
    const {
        projects = [],
        projectsLoading,
        refreshWorkspace,
        openCreateProject
    } = useOutletContext() || {};
    const { currentUserId } = useContext(AuthContext);
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState("all");
    const [search, setSearch] = useState("");
    const [editingProject, setEditingProject] = useState(null);
    const [deletingProject, setDeletingProject] = useState(null);
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [error, setError] = useState("");

    const isProjectOwner = useCallback(
        (project) =>
            Boolean(
                currentUserId &&
                    String(project.owner?._id || project.owner) === String(currentUserId)
            ),
        [currentUserId]
    );

    const ownedCount = useMemo(
        () => projects.filter((p) => isProjectOwner(p)).length,
        [projects, isProjectOwner]
    );
    const memberCount = projects.length - ownedCount;

    const filteredProjects = useMemo(() => {
        const query = search.trim().toLowerCase();
        return projects.filter((project) => {
            const ownerMatch = isProjectOwner(project);
            if (activeTab === "owned" && !ownerMatch) return false;
            if (activeTab === "member" && ownerMatch) return false;

            if (!query) return true;
            return (
                project.name?.toLowerCase().includes(query) ||
                project.description?.toLowerCase().includes(query) ||
                project.owner?.name?.toLowerCase().includes(query)
            );
        });
    }, [projects, activeTab, search, isProjectOwner]);

    const handleDeleteProject = async () => {
        if (!deletingProject) return;
        try {
            setDeleteLoading(true);
            setError("");
            await API.delete(`/projects/${deletingProject._id}`);
            setDeletingProject(null);
            if (refreshWorkspace) refreshWorkspace();
        } catch (err) {
            setError(err.response?.data?.message || "Unable to delete project.");
        } finally {
            setDeleteLoading(false);
        }
    };

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1>Projects</h1>
                    <p>
                        Manage projects you own and collaborate on workspaces you joined.
                    </p>
                </div>

                <button
                    type="button"
                    className="btn btn-primary"
                    onClick={openCreateProject}
                >
                    <PlusIcon size={16} />
                    <span>New Project</span>
                </button>
            </div>

            <Alert type="error">{error}</Alert>

            <div className="toolbar">
                <div className="tabs-bar" role="tablist" aria-label="Filter projects">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === "all"}
                        className={`tab-btn ${activeTab === "all" ? "active" : ""}`}
                        onClick={() => setActiveTab("all")}
                    >
                        <span>All</span>
                        <span className="tab-count">{projects.length}</span>
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === "owned"}
                        className={`tab-btn ${activeTab === "owned" ? "active" : ""}`}
                        onClick={() => setActiveTab("owned")}
                    >
                        <span>Owned by Me</span>
                        <span className="tab-count">{ownedCount}</span>
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === "member"}
                        className={`tab-btn ${activeTab === "member" ? "active" : ""}`}
                        onClick={() => setActiveTab("member")}
                    >
                        <span>Joined</span>
                        <span className="tab-count">{memberCount}</span>
                    </button>
                </div>

                <div className="search-input-wrap">
                    <SearchIcon size={15} />
                    <input
                        type="text"
                        className="search-input"
                        placeholder="Search projects by name, description, owner..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {projectsLoading && projects.length === 0 ? (
                <div className="projects-grid">
                    {[1, 2, 3].map((n) => (
                        <div key={n} className="project-card" style={{ cursor: "default" }}>
                            <div className="skeleton-line" style={{ width: "60%", height: 18 }} />
                            <div className="skeleton-line" style={{ width: "90%" }} />
                            <div className="skeleton-line" style={{ width: "45%" }} />
                        </div>
                    ))}
                </div>
            ) : filteredProjects.length === 0 ? (
                <div className="card">
                    <div className="empty-state">
                        <div className="empty-state-icon">
                            <FolderKanbanIcon size={22} />
                        </div>
                        <h3>
                            {projects.length === 0
                                ? "No projects yet"
                                : "No matching projects"}
                        </h3>
                        <p>
                            {projects.length === 0
                                ? "Create your first project to start organizing tasks and inviting teammates."
                                : "Try adjusting your search query or switching project filter tabs."}
                        </p>
                        {projects.length === 0 && (
                            <button
                                type="button"
                                className="btn btn-primary"
                                onClick={openCreateProject}
                                style={{ marginTop: 6 }}
                            >
                                <PlusIcon size={16} />
                                <span>Create Project</span>
                            </button>
                        )}
                    </div>
                </div>
            ) : (
                <div className="projects-grid">
                    {filteredProjects.map((project) => {
                        const owner = isProjectOwner(project);
                        const members = project.members || [];
                        const visibleMembers = members.slice(0, 4);
                        const extraMembers = Math.max(0, members.length - 4);
                        const accentColor = getColorForString(project.name);

                        return (
                            <div
                                key={project._id}
                                className="project-card"
                                onClick={() => navigate(`/projects/${project._id}`)}
                            >
                                <div className="project-card-top">
                                    <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                                        <span
                                            style={{
                                                width: 10,
                                                height: 10,
                                                borderRadius: 3,
                                                backgroundColor: accentColor,
                                                flexShrink: 0
                                            }}
                                        />
                                        <RoleBadge isOwner={owner} />
                                    </div>

                                    {owner && (
                                        <div
                                            style={{ display: "flex", alignItems: "center", gap: 2 }}
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <button
                                                type="button"
                                                className="btn-icon"
                                                title="Edit project"
                                                aria-label={`Edit ${project.name}`}
                                                onClick={() => setEditingProject(project)}
                                            >
                                                <EditIcon size={15} />
                                            </button>
                                            <button
                                                type="button"
                                                className="btn-icon danger"
                                                title="Delete project"
                                                aria-label={`Delete ${project.name}`}
                                                onClick={() => setDeletingProject(project)}
                                            >
                                                <TrashIcon size={15} />
                                            </button>
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <h3 className="project-card-title">{project.name}</h3>
                                    <p className="project-card-desc">
                                        {project.description || "No project description provided."}
                                    </p>
                                </div>

                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        gap: 10
                                    }}
                                >
                                    <div className="avatar-stack">
                                        {visibleMembers.map((member) => (
                                            <Avatar
                                                key={member._id}
                                                name={member.name}
                                                size="sm"
                                                title={`${member.name} (${member.email})`}
                                            />
                                        ))}
                                        {extraMembers > 0 && (
                                            <span className="avatar-stack-extra">
                                                +{extraMembers}
                                            </span>
                                        )}
                                    </div>

                                    <span
                                        style={{
                                            fontSize: 12,
                                            color: "var(--text-muted)",
                                            display: "inline-flex",
                                            alignItems: "center",
                                            gap: 4
                                        }}
                                    >
                                        <UsersIcon size={13} />
                                        {members.length}{" "}
                                        {members.length === 1 ? "member" : "members"}
                                    </span>
                                </div>

                                <div className="project-card-footer">
                                    <span className="meta-item">
                                        <CalendarIcon size={13} />
                                        {formatShortDate(project.createdAt)}
                                    </span>
                                    <span
                                        style={{
                                            display: "inline-flex",
                                            alignItems: "center",
                                            gap: 3,
                                            color: "var(--accent)",
                                            fontWeight: 600
                                        }}
                                    >
                                        Open <ChevronRightIcon size={14} />
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {editingProject && (
                <EditProject
                    isOpen={!!editingProject}
                    project={editingProject}
                    onCancel={() => setEditingProject(null)}
                    onProjectUpdated={() => {
                        setEditingProject(null);
                        if (refreshWorkspace) refreshWorkspace();
                    }}
                />
            )}

            <ConfirmModal
                isOpen={!!deletingProject}
                onClose={() => setDeletingProject(null)}
                onConfirm={handleDeleteProject}
                loading={deleteLoading}
                title="Delete Project"
                confirmLabel="Delete Project"
                message={`Are you sure you want to delete "${deletingProject?.name}"? This action cannot be undone.`}
            />
        </div>
    );
}

export default ProjectList;
