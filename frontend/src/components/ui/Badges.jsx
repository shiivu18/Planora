import {
    getColorForString,
    getInitials,
    PRIORITY_LABELS,
    STATUS_LABELS
} from "../../utils/formatters";
import { AlertCircleIcon, CheckCircleIcon } from "./Icons";

export function Avatar({ name = "User", size = "sm", title }) {
    const bg = getColorForString(name);
    return (
        <span
            className={`avatar avatar-${size}`}
            style={{ backgroundColor: bg }}
            title={title || name}
        >
            {getInitials(name)}
        </span>
    );
}

export function StatusBadge({ status }) {
    const label = STATUS_LABELS[status] || status;
    return (
        <span className={`badge badge-status-${status}`}>
            <span className="badge-dot" />
            {label}
        </span>
    );
}

export function PriorityBadge({ priority }) {
    const label = PRIORITY_LABELS[priority] || priority;
    return <span className={`badge badge-priority-${priority}`}>{label}</span>;
}

export function RoleBadge({ isOwner }) {
    return (
        <span className={`badge ${isOwner ? "badge-role-owner" : "badge-role-member"}`}>
            {isOwner ? "Owner" : "Member"}
        </span>
    );
}

export function Alert({ type = "error", children }) {
    if (!children) return null;
    return (
        <div className={`alert alert-${type}`} role="alert">
            {type === "error" ? (
                <AlertCircleIcon size={16} style={{ flexShrink: 0, marginTop: 1 }} />
            ) : (
                <CheckCircleIcon size={16} style={{ flexShrink: 0, marginTop: 1 }} />
            )}
            <span>{children}</span>
        </div>
    );
}
