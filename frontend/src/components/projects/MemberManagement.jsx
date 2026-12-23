import { useState } from "react";
import API from "../../services/api";
import { Alert, Avatar, RoleBadge } from "../ui/Badges";
import { TrashIcon, UserPlusIcon, UsersIcon } from "../ui/Icons";
import { ConfirmModal } from "../ui/Modal";

function MemberManagement({ project, isOwner = false, onMembersUpdated }) {
    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const [memberToRemove, setMemberToRemove] = useState(null);
    const [removeLoading, setRemoveLoading] = useState(false);

    const ownerId = String(project.owner?._id || project.owner || "");

    const handleAddMember = async (e) => {
        e.preventDefault();
        const trimmedEmail = email.trim();
        if (!trimmedEmail) return;

        try {
            setLoading(true);
            setError("");
            setSuccess("");

            await API.post(`/projects/${project._id}/members`, {
                email: trimmedEmail
            });

            setSuccess(`Added ${trimmedEmail} to the project.`);
            setEmail("");

            if (onMembersUpdated) {
                await onMembersUpdated();
            }
        } catch (err) {
            setError(err.response?.data?.message || "Unable to add member");
        } finally {
            setLoading(false);
        }
    };

    const handleConfirmRemove = async () => {
        if (!memberToRemove) return;

        try {
            setRemoveLoading(true);
            setError("");
            setSuccess("");

            await API.delete(
                `/projects/${project._id}/members/${memberToRemove._id}`
            );

            setSuccess(`Removed ${memberToRemove.name} from the project.`);
            setMemberToRemove(null);

            if (onMembersUpdated) {
                await onMembersUpdated();
            }
        } catch (err) {
            setError(err.response?.data?.message || "Unable to remove member");
            setMemberToRemove(null);
        } finally {
            setRemoveLoading(false);
        }
    };

    // Deduplicate owner + members cleanly while preserving owner first
    const roster = [];
    if (project.owner) {
        roster.push({ ...project.owner, _isOwner: true });
    }
    (project.members || []).forEach((m) => {
        if (String(m._id) !== ownerId) {
            roster.push({ ...m, _isOwner: false });
        }
    });

    return (
        <div className="card">
            <div className="card-header">
                <div className="card-title">
                    <UsersIcon size={17} style={{ color: "var(--accent)" }} />
                    <span>Project Team</span>
                    <span className="tab-count">{roster.length}</span>
                </div>
            </div>

            <div className="card-body">
                <Alert type="error">{error}</Alert>
                <Alert type="success">{success}</Alert>

                {isOwner && (
                    <form
                        onSubmit={handleAddMember}
                        style={{
                            display: "flex",
                            gap: 10,
                            flexWrap: "wrap",
                            marginBottom: 20,
                            padding: 14,
                            background: "var(--bg-canvas)",
                            border: "1px solid var(--border-color)",
                            borderRadius: "var(--radius-md)"
                        }}
                    >
                        <input
                            type="email"
                            className="form-control"
                            style={{ flex: 1, minWidth: 220 }}
                            placeholder="Invite a registered teammate by email..."
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={loading}
                        >
                            <UserPlusIcon size={15} />
                            <span>{loading ? "Adding..." : "Add Member"}</span>
                        </button>
                    </form>
                )}

                <div className="member-list">
                    {roster.length === 0 ? (
                        <p style={{ color: "var(--text-muted)" }}>
                            No team members found.
                        </p>
                    ) : (
                        roster.map((member) => (
                            <div key={member._id} className="member-row">
                                <div className="member-info">
                                    <Avatar name={member.name || "User"} size="md" />
                                    <div style={{ minWidth: 0 }}>
                                        <div className="member-name">
                                            <span>{member.name || "Unknown User"}</span>
                                            <RoleBadge isOwner={member._isOwner} />
                                        </div>
                                        <div className="member-email">
                                            {member.email || ""}
                                        </div>
                                    </div>
                                </div>

                                {isOwner && !member._isOwner && (
                                    <button
                                        type="button"
                                        className="btn btn-danger-outline btn-sm"
                                        onClick={() => setMemberToRemove(member)}
                                    >
                                        <TrashIcon size={13} />
                                        <span>Remove</span>
                                    </button>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>

            <ConfirmModal
                isOpen={!!memberToRemove}
                onClose={() => setMemberToRemove(null)}
                onConfirm={handleConfirmRemove}
                loading={removeLoading}
                title="Remove Team Member"
                confirmLabel="Remove Member"
                message={`Remove ${memberToRemove?.name} (${memberToRemove?.email}) from this project?`}
            />
        </div>
    );
}

export default MemberManagement;
