import { useMemo, useState } from "react";
import API from "../../services/api";
import { Alert } from "../ui/Badges";
import { Modal } from "../ui/Modal";

function EditTask({ isOpen = true, task, project, onTaskUpdated, onCancel }) {
    const initialDueDate = task?.dueDate ? task.dueDate.slice(0, 10) : "";

    const [title, setTitle] = useState(task?.title || "");
    const [description, setDescription] = useState(task?.description || "");
    const [assignedTo, setAssignedTo] = useState(
        task?.assignedTo?._id || task?.assignedTo || ""
    );
    const [priority, setPriority] = useState(task?.priority || "medium");
    const [dueDate, setDueDate] = useState(initialDueDate);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const assignableUsers = useMemo(() => {
        const map = new Map();
        if (project?.owner?._id) {
            map.set(String(project.owner._id), project.owner);
        }
        (project?.members || []).forEach((m) => {
            if (m?._id) map.set(String(m._id), m);
        });
        return Array.from(map.values());
    }, [project]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        const trimmedTitle = title.trim();
        const trimmedDescription = description.trim();

        if (!trimmedTitle) {
            setError("Please enter a valid task title.");
            return;
        }

        // Only block past dates if the user actively changed the due date
        if (dueDate && dueDate !== initialDueDate) {
            const selectedDate = new Date(`${dueDate}T00:00:00`);
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            if (selectedDate < today) {
                setError("Due date cannot be in the past.");
                return;
            }
        }

        try {
            setLoading(true);
            setError("");

            await API.put(`/tasks/${task._id}`, {
                title: trimmedTitle,
                description: trimmedDescription,
                assignedTo: assignedTo || null,
                priority,
                dueDate: dueDate || null
            });

            if (onTaskUpdated) {
                await onTaskUpdated();
            }
        } catch (err) {
            setError(err.response?.data?.message || "Unable to update task");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onCancel}
            title="Edit Task"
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
                        form="edit-task-form"
                        className="btn btn-primary"
                        disabled={loading}
                    >
                        {loading ? "Saving..." : "Save Changes"}
                    </button>
                </>
            }
        >
            <Alert type="error">{error}</Alert>

            <form id="edit-task-form" onSubmit={handleSubmit}>
                <div className="form-group">
                    <label className="form-label" htmlFor="edit-task-title">
                        Task Title
                    </label>
                    <input
                        id="edit-task-title"
                        className="form-control"
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label" htmlFor="edit-task-desc">
                        Description
                        <span className="form-label-hint">Optional</span>
                    </label>
                    <textarea
                        id="edit-task-desc"
                        className="form-control"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows={3}
                    />
                </div>

                <div className="form-group">
                    <label className="form-label" htmlFor="edit-task-assignee">
                        Assign To
                    </label>
                    <select
                        id="edit-task-assignee"
                        className="form-control"
                        value={assignedTo}
                        onChange={(e) => setAssignedTo(e.target.value)}
                    >
                        <option value="">Unassigned</option>
                        {assignableUsers.map((member) => (
                            <option key={member._id} value={member._id}>
                                {member.name} ({member.email})
                            </option>
                        ))}
                    </select>
                </div>

                <div className="form-row">
                    <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label" htmlFor="edit-task-priority">
                            Priority
                        </label>
                        <select
                            id="edit-task-priority"
                            className="form-control"
                            value={priority}
                            onChange={(e) => setPriority(e.target.value)}
                        >
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                        </select>
                    </div>

                    <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label" htmlFor="edit-task-due">
                            Due Date
                        </label>
                        <input
                            id="edit-task-due"
                            className="form-control"
                            type="date"
                            value={dueDate}
                            onChange={(e) => setDueDate(e.target.value)}
                        />
                    </div>
                </div>
            </form>
        </Modal>
    );
}

export default EditTask;
