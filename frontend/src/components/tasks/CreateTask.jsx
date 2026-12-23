import { useMemo, useState } from "react";
import API from "../../services/api";
import { Alert } from "../ui/Badges";
import { Modal } from "../ui/Modal";

function CreateTask({ isOpen = true, onClose, project, onTaskCreated }) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [assignedTo, setAssignedTo] = useState("");
    const [priority, setPriority] = useState("medium");
    const [dueDate, setDueDate] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // Combine owner + members for assignment dropdown (backend accepts both)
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

    const resetAndClose = () => {
        setTitle("");
        setDescription("");
        setAssignedTo("");
        setPriority("medium");
        setDueDate("");
        setError("");
        if (onClose) onClose();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const trimmedTitle = title.trim();
        const trimmedDescription = description.trim();

        if (!trimmedTitle) {
            setError("Please enter a valid task title.");
            return;
        }

        if (dueDate) {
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

            await API.post("/tasks", {
                title: trimmedTitle,
                description: trimmedDescription,
                projectId: project._id,
                assignedTo: assignedTo || null,
                priority,
                dueDate: dueDate || null
            });

            setTitle("");
            setDescription("");
            setAssignedTo("");
            setPriority("medium");
            setDueDate("");

            if (onTaskCreated) {
                await onTaskCreated();
            }
            if (onClose) onClose();
        } catch (err) {
            setError(err.response?.data?.message || "Unable to create task");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={resetAndClose}
            title="Create New Task"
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
                        form="create-task-form"
                        className="btn btn-primary"
                        disabled={loading}
                    >
                        {loading ? "Creating..." : "Create Task"}
                    </button>
                </>
            }
        >
            <Alert type="error">{error}</Alert>

            <form id="create-task-form" onSubmit={handleSubmit}>
                <div className="form-group">
                    <label className="form-label" htmlFor="new-task-title">
                        Task Title
                    </label>
                    <input
                        id="new-task-title"
                        className="form-control"
                        type="text"
                        placeholder="e.g. Implement JWT refresh interceptor"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                        autoFocus
                    />
                </div>

                <div className="form-group">
                    <label className="form-label" htmlFor="new-task-desc">
                        Description
                        <span className="form-label-hint">Optional</span>
                    </label>
                    <textarea
                        id="new-task-desc"
                        className="form-control"
                        placeholder="Add acceptance criteria, links, or notes..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows={3}
                    />
                </div>

                <div className="form-group">
                    <label className="form-label" htmlFor="new-task-assignee">
                        Assign To
                    </label>
                    <select
                        id="new-task-assignee"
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
                        <label className="form-label" htmlFor="new-task-priority">
                            Priority
                        </label>
                        <select
                            id="new-task-priority"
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
                        <label className="form-label" htmlFor="new-task-due">
                            Due Date
                            <span className="form-label-hint">Optional</span>
                        </label>
                        <input
                            id="new-task-due"
                            className="form-control"
                            type="date"
                            value={dueDate}
                            min={new Date().toLocaleDateString("en-CA")}
                            onChange={(e) => setDueDate(e.target.value)}
                        />
                    </div>
                </div>
            </form>
        </Modal>
    );
}

export default CreateTask;
