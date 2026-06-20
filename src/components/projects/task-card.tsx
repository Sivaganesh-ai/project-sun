"use client";

import { useRef } from "react";
import { Calendar, GripVertical } from "lucide-react";

import type { TaskData, TaskPriority } from "@/types/project";

type TaskCardProps = {
  task: TaskData;
  onEdit: (task: TaskData) => void;
  onDragStart: (taskId: string) => void;
  onDragEnd: () => void;
  isDragging?: boolean;
};

const priorityStyles: Record<TaskPriority, { badge: string; accent: string; label: string }> = {
  high: {
    badge: "border-red-400/30 bg-red-500/10 text-red-300",
    accent: "bg-red-500",
    label: "HIGH",
  },
  medium: {
    badge: "border-orange-400/30 bg-orange-500/10 text-orange-300",
    accent: "bg-orange-400",
    label: "MEDIUM",
  },
  low: {
    badge: "border-violet-400/30 bg-violet-500/10 text-violet-300",
    accent: "bg-violet-500",
    label: "LOW",
  },
};

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function formatDueDate(value: string) {
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function taskCode(id: string) {
  return `TSK-${id.slice(-4).toUpperCase()}`;
}

export function TaskCard({
  task,
  onEdit,
  onDragStart,
  onDragEnd,
  isDragging = false,
}: TaskCardProps) {
  const priority = priorityStyles[task.priority];
  const draggedRef = useRef(false);

  return (
    <article
      draggable
      onDragStart={() => {
        draggedRef.current = true;
        onDragStart(task._id);
      }}
      onDragEnd={() => {
        onDragEnd();
        window.setTimeout(() => {
          draggedRef.current = false;
        }, 0);
      }}
      onClick={() => {
        if (draggedRef.current) return;
        onEdit(task);
      }}
      className={`group relative cursor-pointer overflow-hidden rounded-xl border border-[#4d4b5c] bg-[#1a191d] p-4 transition hover:border-[#7873a0] hover:shadow-lg hover:shadow-black/20 ${
        isDragging ? "opacity-50" : ""
      }`}
    >
      <div className={`absolute inset-y-0 left-0 w-1 ${priority.accent}`} />

      <div className="flex items-start gap-2 pl-2">
        <GripVertical className="mt-0.5 size-4 shrink-0 text-[#5f5c6b] opacity-0 transition group-hover:opacity-100" />
        <div className="min-w-0 flex-1">
          <span
            className={`inline-flex rounded-md border px-2 py-0.5 text-[10px] font-semibold tracking-wide ${priority.badge}`}
          >
            {priority.label}
          </span>

          <h3 className="mt-3 text-sm font-semibold leading-5 text-[#f4f2f8]">
            {task.title}
          </h3>

          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[#aaa7b6]">
            {task.dueDate ? (
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="size-3.5" />
                {formatDueDate(task.dueDate)}
              </span>
            ) : null}
          </div>

          <div className="mt-4 flex items-center justify-between gap-3">
            {task.assignee ? (
              <div
                title={task.assignee.name}
                className="flex size-7 items-center justify-center rounded-full border-2 border-[#1a191d] bg-[#2c2a32] text-[10px] font-semibold text-[#d9d6e4]"
              >
                {initials(task.assignee.name)}
              </div>
            ) : (
              <span className="text-xs text-[#6f6c7a]">Unassigned</span>
            )}
            <span className="text-[10px] font-medium uppercase tracking-wide text-[#6f6c7a]">
              {taskCode(task._id)}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
