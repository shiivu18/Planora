import { useState } from "react";
import API from "../../services/api";
import { Alert } from "../ui/Badges";
import { Modal } from "../ui/Modal";

function EditProject({ isOpen = true, project, onProjectUpdated, onCancel }) {
    const [name, setName] = useState(project?.name || "");
    const [description, setDescription] = useState(project?.description || "");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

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

            await API.put(`/projects/${project._id}`, {
                name: trimmedName,
                description: trimmedDescription
            });

            if (onProjectUpdated) {
                await onProjectUpdated();
            }
        } catch (err) {
            setError(err.response?.data?.message || "Unable to update project");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onCancel}
            title="Edit Project"
            footer={
                <>
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={onCancel}
                        disabled={loading}
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        form="edit-project-form"
                        className="btn btn-primary"
                        disabled={loading}
                    >
                        {loading ? "Saving..." : "Save Changes"}
                    </button>
                </>
            }
        >
            <Alert type="error">{error}</Alert>

            <form id="edit-project-form" onSubmit={handleSubmit}>
                <div className="form-group">
                    <label className="form-label" htmlFor="edit-project-name">
                        Project Name
                    </label>
                    <input
                        id="edit-project-name"
                        className="form-control"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" htmlFor="edit-project-desc">
                        Description
                        <span className="form-label-hint">Optional</span>
                    </label>
                    <textarea
                        id="edit-project-desc"
                        className="form-control"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows={3}
                    />
                </div>
            </form>
        </Modal>
    );
}

export default EditProject;
