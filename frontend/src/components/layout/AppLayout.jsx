import { useCallback, useContext, useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import API from "../../services/api";
import { AuthContext } from "../../context/authContextValue";
import { Avatar } from "../ui/Badges";
import { getColorForString } from "../../utils/formatters";
import {
    CheckSquareIcon,
    DashboardIcon,
    FolderKanbanIcon,
    LogoMarkIcon,
    LogOutIcon,
    MenuIcon,
    PlusIcon
} from "../ui/Icons";
import { CreateProjectModal } from "../CreateProject";

function AppLayout() {
    const { user, currentUserId, logout, updateUserProfile } = useContext(AuthContext);
    const navigate = useNavigate();
    const location = useLocation();

    const [projects, setProjects] = useState([]);
    const [projectsLoading, setProjectsLoading] = useState(true);
    const [refreshTick, setRefreshTick] = useState(0);
    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const hasUserName = Boolean(user?.name);
    const hasUserEmail = Boolean(user?.email);

    useEffect(() => {
        let cancelled = false;

        API.get("/projects")
            .then((res) => {
                if (cancelled) return;
                const list = res.data.projects || [];
                setProjects(list);

                // Hydrate user profile name/email if missing from localStorage
                if (currentUserId && (!hasUserName || !hasUserEmail)) {
                    for (const p of list) {
                        if (String(p.owner?._id) === String(currentUserId) && p.owner?.name) {
                            updateUserProfile({
                                id: currentUserId,
                                name: p.owner.name,
                                email: p.owner.email
                            });
                            break;
                        }
                        const matchedMember = p.members?.find(
                            (m) => String(m._id) === String(currentUserId)
                        );
                        if (matchedMember?.name) {
                            updateUserProfile({
                                id: currentUserId,
                                name: matchedMember.name,
                                email: matchedMember.email
                            });
                            break;
                        }
                    }
                }
            })
            .catch(() => {
                // Individual pages handle/display detailed errors if needed
            })
            .finally(() => {
                if (!cancelled) setProjectsLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [currentUserId, hasUserName, hasUserEmail, updateUserProfile, refreshTick]);

    const triggerRefresh = useCallback(() => {
        setRefreshTick((prev) => prev + 1);
    }, []);

    const handleLogout = () => {
        logout();
        navigate("/login", { replace: true });
    };

    const handleProjectCreated = async (created) => {
        triggerRefresh();
        if (created?._id) {
            navigate(`/projects/${created._id}`);
        }
    };

    const getPageMeta = () => {
        if (location.pathname.startsWith("/projects/")) {
            const id = location.pathname.split("/projects/")[1];
            const found = projects.find((p) => p._id === id);
            return {
                title: found?.name || "Project Workspace",
                crumb: "Projects"
            };
        }
        if (location.pathname === "/projects") {
            return { title: "Projects", crumb: "Workspace" };
        }
        if (location.pathname === "/my-tasks") {
            return { title: "My Assigned Tasks", crumb: "Workspace" };
        }
        return { title: "Overview", crumb: "Workspace" };
    };

    const pageMeta = getPageMeta();
    const displayName = user?.name || "Team Member";
    const displayEmail = user?.email || "Active Session";

    return (
        <div className="app-shell">
            <div
                className={`sidebar-backdrop ${mobileMenuOpen ? "open" : ""}`}
                onClick={() => setMobileMenuOpen(false)}
            />

            <aside className={`sidebar ${mobileMenuOpen ? "open" : ""}`}>
                <div className="sidebar-header">
                    <NavLink to="/dashboard" className="brand-logo" style={{ color: "#fff" }}>
                        <span className="brand-mark">
                            <LogoMarkIcon size={17} />
                        </span>
                        <span>Planora</span>
                    </NavLink>
                </div>

                <div className="sidebar-scroll">
                    <div>
                        <div className="sidebar-section-label">Workspace</div>
                        <nav className="sidebar-nav" onClick={() => setMobileMenuOpen(false)}>
                            <NavLink
                                to="/dashboard"
                                className={({ isActive }) =>
                                    `sidebar-link ${isActive ? "active" : ""}`
                                }
                            >
                                <DashboardIcon size={17} />
                                <span>Overview</span>
                            </NavLink>

                            <NavLink
                                to="/projects"
                                end
                                className={({ isActive }) =>
                                    `sidebar-link ${isActive ? "active" : ""}`
                                }
                            >
                                <FolderKanbanIcon size={17} />
                                <span>Projects</span>
                                {projects.length > 0 && (
                                    <span
                                        style={{
                                            marginLeft: "auto",
                                            fontSize: 11,
                                            color: "#94a3b8",
                                            background: "rgba(255,255,255,0.07)",
                                            padding: "1px 7px",
                                            borderRadius: 999
                                        }}
                                    >
                                        {projects.length}
                                    </span>
                                )}
                            </NavLink>

                            <NavLink
                                to="/my-tasks"
                                className={({ isActive }) =>
                                    `sidebar-link ${isActive ? "active" : ""}`
                                }
                            >
                                <CheckSquareIcon size={17} />
                                <span>My Tasks</span>
                            </NavLink>
                        </nav>
                    </div>

                    <div>
                        <div className="sidebar-section-label">
                            <span>Projects</span>
                            <button
                                type="button"
                                onClick={() => setCreateModalOpen(true)}
                                title="Create new project"
                                style={{
                                    background: "transparent",
                                    border: "none",
                                    color: "#94a3b8",
                                    cursor: "pointer",
                                    display: "inline-flex",
                                    padding: 2
                                }}
                            >
                                <PlusIcon size={14} />
                            </button>
                        </div>

                        <nav className="sidebar-nav" onClick={() => setMobileMenuOpen(false)}>
                            {projectsLoading && projects.length === 0 ? (
                                <span
                                    style={{
                                        padding: "8px 11px",
                                        fontSize: 12.5,
                                        color: "#64748b"
                                    }}
                                >
                                    Loading projects...
                                </span>
                            ) : projects.length === 0 ? (
                                <span
                                    style={{
                                        padding: "8px 11px",
                                        fontSize: 12.5,
                                        color: "#64748b"
                                    }}
                                >
                                    No projects yet
                                </span>
                            ) : (
                                projects.slice(0, 10).map((project) => (
                                    <NavLink
                                        key={project._id}
                                        to={`/projects/${project._id}`}
                                        className={({ isActive }) =>
                                            `sidebar-link ${isActive ? "active" : ""}`
                                        }
                                    >
                                        <span
                                            className="sidebar-project-dot"
                                            style={{
                                                backgroundColor: getColorForString(project.name)
                                            }}
                                        />
                                        <span className="sidebar-project-name">
                                            {project.name}
                                        </span>
                                    </NavLink>
                                ))
                            )}
                        </nav>
                    </div>
                </div>

                <div className="sidebar-footer">
                    <div className="sidebar-user">
                        <Avatar name={displayName} size="md" />
                        <div className="sidebar-user-meta">
                            <div className="sidebar-user-name">{displayName}</div>
                            <div className="sidebar-user-email">{displayEmail}</div>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="sidebar-logout-btn"
                        onClick={handleLogout}
                        title="Sign out"
                        aria-label="Sign out"
                    >
                        <LogOutIcon size={16} />
                    </button>
                </div>
            </aside>

            <div className="app-main">
                <header className="topbar">
                    <div className="topbar-left">
                        <button
                            type="button"
                            className="btn-icon mobile-menu-btn"
                            onClick={() => setMobileMenuOpen((prev) => !prev)}
                            aria-label="Toggle navigation"
                        >
                            <MenuIcon size={20} />
                        </button>

                        <div className="topbar-title-group">
                            <div className="topbar-breadcrumb">
                                <span>{pageMeta.crumb}</span>
                                <span>/</span>
                                <span>{pageMeta.title}</span>
                            </div>
                        </div>
                    </div>

                    <div className="topbar-actions">
                        <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => setCreateModalOpen(true)}
                        >
                            <PlusIcon size={15} />
                            <span>New Project</span>
                        </button>
                    </div>
                </header>

                <main className="page-content">
                    <Outlet
                        context={{
                            projects,
                            projectsLoading,
                            refreshTick,
                            refreshWorkspace: triggerRefresh,
                            openCreateProject: () => setCreateModalOpen(true)
                        }}
                    />
                </main>
            </div>

            <CreateProjectModal
                isOpen={createModalOpen}
                onClose={() => setCreateModalOpen(false)}
                onProjectCreated={handleProjectCreated}
            />
        </div>
    );
}

export default AppLayout;
