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

function Register() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const { isAuthenticated } = useContext(AuthContext);
    const navigate = useNavigate();

    if (isAuthenticated) {
        return <Navigate to="/dashboard" replace />;
    }

    const handleRegister = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!name.trim()) {
            setError("Please enter your full name.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        try {
            setLoading(true);
            const response = await API.post("/auth/register", {
                name: name.trim(),
                email: email.trim(),
                password
            });

            setSuccess(
                response.data.message || "Account created! Redirecting to sign in..."
            );

            setTimeout(() => {
                navigate("/login");
            }, 1200);
        } catch (err) {
            if (!err.response) {
                setError(
                    "Cannot reach the backend server at http://localhost:5000. Ensure the backend and MongoDB are running."
                );
            } else {
                setError(err.response?.data?.message || "Registration failed");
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
                        Get Started in Seconds
                    </div>
                    <h1>One workspace for every project &amp; deliverable.</h1>
                    <p>
                        Create projects, invite teammates by email, assign tasks with clear
                        priorities, and move work across your board effortlessly.
                    </p>

                    <div className="auth-feature-list">
                        <div className="auth-feature-item">
                            <span className="auth-feature-icon">
                                <FolderKanbanIcon size={15} />
                            </span>
                            <span>Drag-and-drop Kanban columns with instant status sync</span>
                        </div>
                        <div className="auth-feature-item">
                            <span className="auth-feature-icon">
                                <UsersIcon size={15} />
                            </span>
                            <span>Manage project teams and collaborate across shared boards</span>
                        </div>
                        <div className="auth-feature-item">
                            <span className="auth-feature-icon">
                                <CheckCircleIcon size={15} />
                            </span>
                            <span>Filter your assigned tasks by status, priority, and due date</span>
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
                        <h2>Create your account</h2>
                        <p>Start managing projects and collaborating with your team.</p>
                    </div>

                    <Alert type="error">{error}</Alert>
                    <Alert type="success">{success}</Alert>

                    <form onSubmit={handleRegister}>
                        <div className="form-group">
                            <label className="form-label" htmlFor="reg-name">
                                Full name
                            </label>
                            <input
                                id="reg-name"
                                className="form-control"
                                type="text"
                                placeholder="Alex Rivera"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                                autoComplete="name"
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label" htmlFor="reg-email">
                                Email address
                            </label>
                            <input
                                id="reg-email"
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
                            <label className="form-label" htmlFor="reg-password">
                                Password
                            </label>
                            <div className="input-with-icon">
                                <input
                                    id="reg-password"
                                    className="form-control"
                                    style={{ paddingRight: 38 }}
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Create a strong password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    autoComplete="new-password"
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

                        <div className="form-group">
                            <label className="form-label" htmlFor="reg-confirm">
                                Confirm password
                            </label>
                            <input
                                id="reg-confirm"
                                className="form-control"
                                type={showPassword ? "text" : "password"}
                                placeholder="Re-enter your password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                                autoComplete="new-password"
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary"
                            style={{ width: "100%", marginTop: 6, padding: "11px 16px" }}
                            disabled={loading}
                        >
                            {loading ? "Creating account..." : "Create Account"}
                        </button>
                    </form>

                    <div className="auth-switch">
                        Already have an account? <Link to="/login">Sign in</Link>
                    </div>
                </div>
            </main>
        </div>
    );
}

export default Register;
