import { useContext, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import API from "../services/api";
import { AuthContext } from "../context/authContextValue";
import { Alert } from "../components/ui/Badges";
import {
    CheckCircleIcon,
    EyeIcon,
    EyeOffIcon,
    FolderKanbanIcon,
    LogoMarkIcon,
    UsersIcon
} from "../components/ui/Icons";

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const { login, isAuthenticated } = useContext(AuthContext);
    const navigate = useNavigate();

    if (isAuthenticated) {
        return <Navigate to="/dashboard" replace />;
    }

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");

        try {
            setLoading(true);
            const response = await API.post("/auth/login", {
                email: email.trim(),
                password
            });

            login(response.data.token, response.data.user);
            navigate("/dashboard", { replace: true });
        } catch (err) {
            if (!err.response) {
                setError(
                    "Cannot reach the backend server at http://localhost:5000. Ensure the backend and MongoDB are running."
                );
            } else {
                setError(err.response?.data?.message || "Invalid email or password");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-shell">
            <aside className="auth-brand-panel">
                <div className="brand-logo">
                    <span className="brand-mark">
                        <LogoMarkIcon size={18} />
                    </span>
                    <span>Planora</span>
                </div>

                <div className="auth-hero-content">
                    <div className="auth-hero-pill">
                        Team Project &amp; Task Management
                    </div>
                    <h1>Ship projects faster with clear ownership.</h1>
                    <p>
                        Organize teams, manage Kanban workflows, track priorities and
                        deadlines, and stay aligned from kickoff to completion.
                    </p>

                    <div className="auth-feature-list">
                        <div className="auth-feature-item">
                            <span className="auth-feature-icon">
                                <FolderKanbanIcon size={15} />
                            </span>
                            <span>
                                Interactive Kanban boards &amp; structured list views for every project
                            </span>
                        </div>
                        <div className="auth-feature-item">
                            <span className="auth-feature-icon">
                                <UsersIcon size={15} />
                            </span>
                            <span>
                                Role-based collaboration for project owners and assigned members
                            </span>
                        </div>
                        <div className="auth-feature-item">
                            <span className="auth-feature-icon">
                                <CheckCircleIcon size={15} />
                            </span>
                            <span>
                                Live dashboard KPIs, overdue tracking, and personal task queues
                            </span>
                        </div>
                    </div>
                </div>

                <div className="auth-footer-note">
                    Built for focused engineering &amp; product teams.
                </div>
            </aside>

            <main className="auth-form-panel">
                <div className="auth-card">
                    <div className="auth-card-header">
                        <h2>Welcome back</h2>
                        <p>Sign in to access your projects and tasks.</p>
                    </div>

                    <Alert type="error">{error}</Alert>

                    <form onSubmit={handleLogin}>
                        <div className="form-group">
                            <label className="form-label" htmlFor="login-email">
                                Email address
                            </label>
                            <input
                                id="login-email"
                                className="form-control"
                                type="email"
                                placeholder="you@company.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                autoComplete="email"
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label" htmlFor="login-password">
                                Password
                            </label>
                            <div className="input-with-icon">
                                <input
                                    id="login-password"
                                    className="form-control"
                                    style={{ paddingRight: 38 }}
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    autoComplete="current-password"
                                />
                                <button
                                    type="button"
                                    className="input-action-right"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary"
                            style={{ width: "100%", marginTop: 6, padding: "11px 16px" }}
                            disabled={loading}
                        >
                            {loading ? "Signing in..." : "Sign In"}
                        </button>
                    </form>

                    <div className="auth-switch">
                        Don&apos;t have an account? <Link to="/register">Create one</Link>
                    </div>
                </div>
            </main>
        </div>
    );
}

export default Login;
