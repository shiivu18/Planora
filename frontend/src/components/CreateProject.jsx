import { useState } from "react";
import API from "../services/api";
import { Alert } from "./ui/Badges";
import { Modal } from "./ui/Modal";

export function CreateProjectModal({ isOpen, onClose, onProjectCreated }) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const resetAndClose = () => {
        setName("");
        setDescription("");
        setError("");
        onClose();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const trimmedName = name.trim();
        const trimmedDescription = description.trim();

        if (!trimmedName) {
            setError("Please enter a valid project name.");
            return;
        }

        try {
            setLoading(true);
            setError("");

            const response = await API.post("/projects", {
                name: trimmedName,
                description: trimmedDescription
            });

            const created = response.data.project;
            setName("");
            setDescription("");

            if (onProjectCreated) {
                await onProjectCreated(created);
            }
            onClose();
        } catch (err) {
            setError(err.response?.data?.message || "Unable to create project.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={resetAndClose}
            title="Create New Project"
            footer={
                <>
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={resetAndClose}
                        disabled={loading}
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        form="create-project-form"
                        className="btn btn-primary"
                        disabled={loading}
                    >
                        {loading ? "Creating..." : "Create Project"}
                    </button>
                </>
            }
        >
            <Alert type="error">{error}</Alert>

            <form id="create-project-form" onSubmit={handleSubmit}>
                <div className="form-group">
                    <label className="form-label" htmlFor="new-project-name">
                        Project Name
                    </label>
                    <input
                        id="new-project-name"
                        className="form-control"
                        type="text"
                        placeholder="e.g. Q4 Mobile App Redesign"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        autoFocus
                    />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" htmlFor="new-project-desc">
                        Description
                        <span className="form-label-hint">Optional</span>
                    </label>
                    <textarea
                        id="new-project-desc"
                        className="form-control"
                        placeholder="Summarize the project goals, scope, or deliverables..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows={3}
                    />
                </div>
            </form>
        </Modal>
    );
}

export default CreateProjectModal;
