import { useState } from "react";
import {
    DndContext,
    DragOverlay,
    PointerSensor,
    useDraggable,
    useDroppable,
    useSensor,
    useSensors
} from "@dnd-kit/core";
import { Avatar, PriorityBadge } from "../ui/Badges";
import { formatShortDate, isTaskOverdue } from "../../utils/formatters";
import { ClockIcon, EditIcon, LockIcon, TrashIcon } from "../ui/Icons";

const COLUMNS = [
    { id: "todo", title: "To Do" },
    { id: "in_progress", title: "In Progress" },
    { id: "review", title: "Under Review" },
    { id: "done", title: "Done" }
];

function TaskCardContent({
    task,
    isOwner,
    canMove,
    onSelectTask,
    onEditTask,
    onDeleteTask,
    onStatusChange,
    isOverlay = false
}) {
    const overdue = isTaskOverdue(task);

    return (
        <>
            <div className="kanban-card-top">
                <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                    <PriorityBadge priority={task.priority} />
                    {overdue && <span className="badge badge-overdue">Overdue</span>}
                </div>

                <div
                    className="kanban-card-actions"
                    onClick={(e) => e.stopPropagation()}
                >
                    {!canMove && !isOverlay && (
                        <span
                            title="Only the project owner or assigned member can move this task"
                            style={{
                                color: "var(--text-faint)",
                                display: "inline-flex",
                                padding: 4
                            }}
                        >
                            <LockIcon size={13} />
                        </span>
                    )}
                    {isOwner && !isOverlay && (
                        <>
                            <button
                                type="button"
                                className="btn-icon"
                                title="Edit task"
                                aria-label={`Edit ${task.title}`}
                                onClick={() => onEditTask(task)}
                            >
                                <EditIcon size={14} />
                            </button>
                            <button
                                type="button"
                                className="btn-icon danger"
                                title="Delete task"
                                aria-label={`Delete ${task.title}`}
                                onClick={() => onDeleteTask(task)}
                            >
                                <TrashIcon size={14} />
                            </button>
                        </>
                    )}
                </div>
            </div>

            <div
                className="kanban-card-title"
                onClick={() => !isOverlay && onSelectTask(task)}
            >
                {task.title}
            </div>

            {task.description && (
                <p className="kanban-card-desc">{task.description}</p>
            )}

            <div className="kanban-card-meta">
                <div className="kanban-assignee">
                    {task.assignedTo?.name ? (
                        <>
                            <Avatar name={task.assignedTo.name} size="xs" />
                            <span>{task.assignedTo.name}</span>
                        </>
                    ) : (
                        <span style={{ color: "var(--text-faint)" }}>Unassigned</span>
                    )}
                </div>

                {task.dueDate && (
                    <span className={`kanban-due tabular-nums ${overdue ? "overdue" : ""}`}>
                        <ClockIcon size={12} />
                        {formatShortDate(task.dueDate)}
                    </span>
                )}
            </div>

            {canMove && !isOverlay && (
                <select
                    className="kanban-status-select"
                    value={task.status}
                    onChange={(e) => onStatusChange(task._id, e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                    aria-label={`Change status for ${task.title}`}
                >
                    <option value="todo">Move to: To Do</option>
                    <option value="in_progress">Move to: In Progress</option>
                    <option value="review">Move to: Under Review</option>
                    <option value="done">Move to: Done</option>
                </select>
            )}
        </>
    );
}

function DraggableTaskCard({
    task,
    isOwner,
    currentUserId,
    onSelectTask,
    onEditTask,
    onDeleteTask,
    onStatusChange
}) {
    const assignedUserId = task.assignedTo?._id || task.assignedTo;
    const canMove =
        isOwner ||
        (!!currentUserId && String(assignedUserId || "") === String(currentUserId));

    const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
        id: task._id,
        disabled: !canMove
    });

    return (
        <div
            ref={setNodeRef}
            className={`kanban-card ${canMove ? "draggable" : ""} ${
                isDragging ? "dragging" : ""
            }`}
            {...listeners}
            {...attributes}
        >
            <TaskCardContent
                task={task}
                isOwner={isOwner}
                canMove={canMove}
                onSelectTask={onSelectTask}
                onEditTask={onEditTask}
                onDeleteTask={onDeleteTask}
                onStatusChange={onStatusChange}
            />
        </div>
    );
}

function KanbanColumn({
    column,
    tasks,
    isOwner,
    currentUserId,
    onSelectTask,
    onEditTask,
    onDeleteTask,
    onStatusChange
}) {
    const { setNodeRef, isOver } = useDroppable({
        id: column.id
    });

    return (
        <div
            ref={setNodeRef}
            className={`kanban-column ${isOver ? "is-over" : ""}`}
        >
            <div className={`kanban-col-header col-${column.id}`}>
                <div className="kanban-col-title">
                    <span
                        className="badge-dot"
                        style={{
                            width: 8,
                            height: 8,
                            background:
                                column.id === "todo"
                                    ? "var(--todo-dot)"
                                    : column.id === "in_progress"
                                    ? "var(--progress-dot)"
                                    : column.id === "review"
                                    ? "var(--review-dot)"
                                    : "var(--done-dot)"
                        }}
                    />
                    <span>{column.title}</span>
                </div>
                <span className="kanban-col-count tabular-nums">{tasks.length}</span>
            </div>

            <div className="kanban-cards">
                {tasks.length === 0 ? (
                    <div className="kanban-empty">
                        Drop tasks here
                    </div>
                ) : (
                    tasks.map((task) => (
                        <DraggableTaskCard
                            key={task._id}
                            task={task}
                            isOwner={isOwner}
                            currentUserId={currentUserId}
                            onSelectTask={onSelectTask}
                            onEditTask={onEditTask}
                            onDeleteTask={onDeleteTask}
                            onStatusChange={onStatusChange}
                        />
                    ))
                )}
            </div>
        </div>
    );
}

function KanbanBoard({
    tasks,
    onStatusChange,
    isOwner,
    currentUserId,
    onSelectTask,
    onEditTask,
    onDeleteTask
}) {
    const [activeTask, setActiveTask] = useState(null);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: { distance: 8 }
        })
    );

    const handleDragStart = (event) => {
        const found = tasks.find((t) => t._id === event.active.id);
        setActiveTask(found || null);
    };

    const handleDragEnd = (event) => {
        const { active, over } = event;
        setActiveTask(null);

        if (!over) return;

        const task = tasks.find((item) => item._id === active.id);
        if (!task) return;

        const assignedUserId = task.assignedTo?._id || task.assignedTo;
        const canMove =
            isOwner ||
            (!!currentUserId && String(assignedUserId || "") === String(currentUserId));

        if (!canMove) return;

        const newStatus = over.id;
        const validStatus = COLUMNS.some((column) => column.id === newStatus);

        if (!validStatus || task.status === newStatus) return;

        onStatusChange(task._id, newStatus);
    };

    return (
        <DndContext
            sensors={sensors}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragCancel={() => setActiveTask(null)}
        >
            <div className="kanban-board">
                {COLUMNS.map((column) => (
                    <KanbanColumn
                        key={column.id}
                        column={column}
                        tasks={tasks.filter((task) => task.status === column.id)}
                        isOwner={isOwner}
                        currentUserId={currentUserId}
                        onSelectTask={onSelectTask}
                        onEditTask={onEditTask}
                        onDeleteTask={onDeleteTask}
                        onStatusChange={onStatusChange}
                    />
                ))}
            </div>

            <DragOverlay>
                {activeTask ? (
                    <div className="kanban-card overlay" style={{ width: 270 }}>
                        <TaskCardContent
                            task={activeTask}
                            isOwner={isOwner}
                            canMove
                            isOverlay
                        />
                    </div>
                ) : null}
            </DragOverlay>
        </DndContext>
    );
}

export default KanbanBoard;
