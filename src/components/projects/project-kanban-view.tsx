"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type DragEvent,
} from "react";
import {
  ChevronRight,
  Filter,
  MoreHorizontal,
  Plus,
  Share2,
  Star,
} from "lucide-react";

import { CreateTaskDialog } from "@/components/projects/create-task-dialog";
import { EditTaskDialog } from "@/components/projects/edit-task-dialog";
import { TaskCard } from "@/components/projects/task-card";
import { Button } from "@/components/ui/button";
import type { ProjectData, TaskData, TaskStatus } from "@/types/project";

import { Edit } from "lucide-react";
import { EditProjectDialog } from "@/components/projects/edit-project-dialog";
import { InviteMemberDialog } from "@/components/projects/invite-member-dialog";

type ProjectKanbanViewProps = {
  projectId: string;
};

type ProjectResponse = {
  success: boolean;
  message?: string;
  project?: ProjectData;
};

type TasksResponse = {
  success: boolean;
  message?: string;
  tasks?: TaskData[];
};

type TaskResponse = {
  success: boolean;
  message?: string;
  task?: TaskData;
};

const columns: {
  status: TaskStatus;
  label: string;
  dotColor: string;
}[] = [
    { status: "todo", label: "Todo", dotColor: "bg-slate-400" },
    { status: "in-progress", label: "In Progress", dotColor: "bg-violet-500" },
    { status: "review", label: "Review", dotColor: "bg-orange-400" },
    { status: "done", label: "Completed", dotColor: "bg-emerald-400" },
  ];

const viewTabs = ["Board", "List View", "Timeline", "Calendar"] as const;

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function normalizeTask(task: TaskData): TaskData {
  return {
    ...task,
    _id: String(task._id),
    assignee: task.assignee
      ? { ...task.assignee, _id: String(task.assignee._id) }
      : null,
    createdBy: task.createdBy
      ? { ...task.createdBy, _id: String(task.createdBy._id) }
      : task.createdBy,
  };
}

export function ProjectKanbanView({ projectId }: ProjectKanbanViewProps) {
  const [project, setProject] = useState<ProjectData | null>(null);
  const [tasks, setTasks] = useState<TaskData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [createDefaultStatus, setCreateDefaultStatus] = useState<TaskStatus>("todo");
  const [editTask, setEditTask] = useState<TaskData | null>(null);
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);
  const [dropTargetStatus, setDropTargetStatus] = useState<TaskStatus | null>(null);
  const [movingTaskId, setMovingTaskId] = useState<string | null>(null);

  const [editOpen, setEditOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);


  const loadBoard = useCallback(async () => {
    setIsLoading(true);
    setError("");

    try {
      const [projectResponse, tasksResponse] = await Promise.all([
        fetch(`/api/projects/${projectId}`),
        fetch(`/api/projects/${projectId}/tasks`),
      ]);

      const projectData = (await projectResponse.json()) as ProjectResponse;
      const tasksData = (await tasksResponse.json()) as TasksResponse;

      if (!projectResponse.ok || !projectData.success || !projectData.project) {
        setError(projectData.message || "Failed to load project");
        return;
      }

      if (!tasksResponse.ok || !tasksData.success) {
        setError(tasksData.message || "Failed to load tasks");
        return;
      }

      setProject(projectData.project);
      setTasks((tasksData.tasks || []).map(normalizeTask));
    } catch {
      setError("Unable to load project board. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch-on-mount matches projects-view pattern
    void loadBoard();
  }, [loadBoard]);

  const members = useMemo(() => {
    if (!project) return [];
    const unique = new Map<string, ProjectData["owner"]>();

    unique.set(String(project.owner._id), project.owner);
    for (const member of project.members || []) {
      unique.set(String(member._id), member);
    }

    return Array.from(unique.values());
  }, [project]);

  const tasksByStatus = useMemo(() => {
    const grouped: Record<TaskStatus, TaskData[]> = {
      todo: [],
      "in-progress": [],
      review: [],
      done: [],
    };

    for (const task of tasks) {
      grouped[task.status].push(task);
    }

    for (const status of Object.keys(grouped) as TaskStatus[]) {
      grouped[status].sort((first, second) => first.position - second.position);
    }

    return grouped;
  }, [tasks]);

  function openCreateDialog(status: TaskStatus = "todo") {
    setCreateDefaultStatus(status);
    setCreateOpen(true);
  }

  function handleTaskCreated(task: TaskData) {
    setTasks((current) => [...current, normalizeTask(task)]);
  }

  function handleTaskUpdated(task: TaskData) {
    setTasks((current) =>
      current.map((item) => (item._id === task._id ? normalizeTask(task) : item))
    );
  }

  function handleTaskDeleted(taskId: string) {
    setTasks((current) => current.filter((item) => item._id !== taskId));
  }

  async function moveTask(taskId: string, nextStatus: TaskStatus) {
    const task = tasks.find((item) => item._id === taskId);
    if (!task || task.status === nextStatus || movingTaskId) return;

    const previousTasks = tasks;
    setMovingTaskId(taskId);
    setTasks((current) =>
      current.map((item) =>
        item._id === taskId ? { ...item, status: nextStatus } : item
      )
    );

    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      const data = (await response.json()) as TaskResponse;

      if (!response.ok || !data.success || !data.task) {
        setTasks(previousTasks);
        setError(data.message || "Failed to move task");
        return;
      }

      handleTaskUpdated(data.task);
    } catch {
      setTasks(previousTasks);
      setError("Unable to move task. Please try again.");
    } finally {
      setMovingTaskId(null);
      setDraggingTaskId(null);
      setDropTargetStatus(null);
    }
  }

  function handleDragOver(event: DragEvent<HTMLElement>, status: TaskStatus) {
    event.preventDefault();
    setDropTargetStatus(status);
  }

  function handleDrop(event: DragEvent<HTMLElement>, status: TaskStatus) {
    event.preventDefault();
    if (!draggingTaskId) return;
    void moveTask(draggingTaskId, status);
  }

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-[1440px]">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-white/[0.04]" />
        <div className="mt-6 h-12 w-96 animate-pulse rounded-xl bg-white/[0.04]" />
        <div className="mt-8 flex gap-4 overflow-hidden">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-[520px] w-72 shrink-0 animate-pulse rounded-2xl border border-white/10 bg-white/[0.035]"
            />
          ))}
        </div>
      </div>
    );
  }

  if (error && !project) {
    return (
      <div className="mx-auto w-full max-w-[1440px]">
        <div className="rounded-xl border border-red-400/20 bg-red-500/10 p-4 text-red-200">
          {error}
          <Button variant="ghost" onClick={() => void loadBoard()} className="ml-3">
            Retry
          </Button>
        </div>
      </div>
    );
  }

  if (!project) return null;

  const visibleMembers = members.slice(0, 4);
  const extraMembers = Math.max(0, members.length - visibleMembers.length);

  return (
    <div className="mx-auto w-full max-w-[1440px]">
      <nav className="flex items-center gap-2 text-sm text-[#aaa7b6]">
        <Link href="/projects" className="transition hover:text-[#c9c6ff]">
          Projects
        </Link>
        <ChevronRight className="size-4" />
        <span className="text-[#d9d6e4]">{project.name}</span>
      </nav>

      <div className="mt-5 flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-semibold tracking-tight text-[#f4f2f8] sm:text-4xl">
              {project.name}
            </h1>
            <button
              type="button"
              aria-label="Favorite project"
              className="rounded-lg p-2 text-[#aaa7b6] transition hover:bg-white/5 hover:text-[#c9c6ff]"
            >
              <Star className="size-5" />
            </button>
          </div>

          <div className="mt-4 flex items-center gap-3">
            <div className="flex -space-x-2">
              {visibleMembers.map((member) => (
                <div
                  key={member._id}
                  title={member.name}
                  className="flex size-9 items-center justify-center rounded-full border-2 border-[#101012] bg-[#2c2a32] text-[11px] font-semibold text-[#d9d6e4]"
                >
                  {initials(member.name)}
                </div>
              ))}
            </div>
            {extraMembers > 0 ? (
              <span className="text-sm text-[#aaa7b6]">+{extraMembers}</span>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="outline"
            className="border-[#4d4b5c] bg-[#26252a] text-[#f0eef5] hover:bg-[#302f35]"
          >
            <Filter className="size-4" />
            Filter
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setInviteOpen(true)}
            className="border-[#4d4b5c] bg-[#26252a] text-[#f0eef5] hover:bg-[#302f35]"
          >
            <Share2 className="size-4" />
            Share
          </Button>
          <Button
            variant="outline"
            onClick={() => setEditOpen(true)}
            className="border-[#4d4b5c] bg-[#211f25] text-[#dedbe7]"
          >
            <Edit className="size-4" />
            Edit Project
          </Button>
          <Button
            onClick={() => openCreateDialog()}
            className="h-11 bg-[#aaa6ff] px-5 text-[#11105b] hover:bg-[#c2bfff]"
          >
            <Plus className="size-4" />
            Add Task
          </Button>
        </div>
      </div>

      <div className="mt-8 border-b border-[#4d4b5c]">
        <div className="flex gap-6 overflow-x-auto">
          {viewTabs.map((tab) => (
            <button
              key={tab}
              type="button"
              className={`border-b-2 pb-3 text-sm font-medium transition ${tab === "Board"
                ? "border-[#aaa6ff] text-[#c9c6ff]"
                : "border-transparent text-[#aaa7b6] hover:text-[#d9d6e4]"
                }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <div className="mt-6 rounded-xl border border-red-400/20 bg-red-500/10 p-4 text-red-200">
          {error}
          <Button variant="ghost" onClick={() => setError("")} className="ml-3">
            Dismiss
          </Button>
        </div>
      ) : null}

      <div className="mt-6 flex gap-4 overflow-x-auto pb-4">
        {columns.map((column) => {
          const columnTasks = tasksByStatus[column.status];

          return (
            <section
              key={column.status}
              className={`flex w-72 shrink-0 flex-col rounded-2xl border bg-[#141316] transition ${dropTargetStatus === column.status
                ? "border-[#aaa6ff] bg-[#17161c]"
                : "border-[#4d4b5c]"
                }`}
              onDragOver={(event) => handleDragOver(event, column.status)}
              onDragLeave={() => setDropTargetStatus(null)}
              onDrop={(event) => handleDrop(event, column.status)}
            >
              <header className="flex items-center justify-between gap-3 border-b border-[#4d4b5c] px-4 py-4">
                <div className="flex items-center gap-2">
                  <span className={`size-2.5 rounded-full ${column.dotColor}`} />
                  <h2 className="text-xs font-semibold tracking-[0.18em] text-[#d9d6e4] uppercase">
                    {column.label}
                  </h2>
                  <span className="rounded-md bg-[#26252a] px-2 py-0.5 text-xs text-[#aaa7b6]">
                    {columnTasks.length}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openCreateDialog(column.status)}
                    className="rounded-md p-1.5 text-[#aaa7b6] transition hover:bg-white/5 hover:text-[#c9c6ff]"
                    aria-label={`Add task to ${column.label}`}
                  >
                    <Plus className="size-4" />
                  </button>
                  <button
                    type="button"
                    className="rounded-md p-1.5 text-[#aaa7b6] transition hover:bg-white/5 hover:text-[#c9c6ff]"
                    aria-label={`${column.label} column options`}
                  >
                    <MoreHorizontal className="size-4" />
                  </button>
                </div>
              </header>

              <div className="flex min-h-[420px] flex-1 flex-col gap-3 p-3">
                {columnTasks.map((task) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    onEdit={setEditTask}
                    onDragStart={setDraggingTaskId}
                    onDragEnd={() => {
                      setDraggingTaskId(null);
                      setDropTargetStatus(null);
                    }}
                    isDragging={draggingTaskId === task._id}
                  />
                ))}

                {columnTasks.length === 0 ? (
                  <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-[#4d4b5c] px-4 py-8 text-center text-sm text-[#6f6c7a]">
                    Drop tasks here or add a new one.
                  </div>
                ) : null}
              </div>
            </section>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => openCreateDialog()}
        className="fixed right-6 bottom-6 flex size-14 items-center justify-center rounded-full bg-[#3d27d9] text-white shadow-xl shadow-[#3d27d9]/30 transition hover:bg-[#4a33eb] lg:right-10 lg:bottom-10"
        aria-label="Add task"
      >
        <Plus className="size-6" />
      </button>

      <CreateTaskDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        projectId={projectId}
        members={members}
        defaultStatus={createDefaultStatus}
        onCreated={handleTaskCreated}
      />

      <EditTaskDialog
        open={Boolean(editTask)}
        onOpenChange={(open) => {
          if (!open) setEditTask(null);
        }}
        task={editTask}
        members={members}
        onUpdated={handleTaskUpdated}
        onDeleted={handleTaskDeleted}
      />

      {project ? (
        <EditProjectDialog
          open={editOpen}
          onOpenChange={setEditOpen}
          project={project}
          onUpdated={(updatedProject) =>
            setProject(updatedProject)
          }
        />
      ) : null}

      <InviteMemberDialog
        open={inviteOpen}
        onOpenChange={setInviteOpen}
        project={project}
        onUpdated={(updatedProject) =>
          setProject(updatedProject)
        }
      />
    </div>
  );
}
