"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowUpDown,
  Boxes,
  Cloud,
  Database,
  Grid2X2,
  LayoutList,
  Paintbrush,
  Plus,
  Shield,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { CreateProjectDialog } from "@/components/projects/create-project-dialog";
import type { ProjectData, ProjectStatus } from "@/types/project";

type ProjectsViewProps = {
  initialCreateOpen?: boolean;
};

type ProjectsResponse = {
  success: boolean;
  message?: string;
  projects?: ProjectData[];
};

const icons = [Boxes, Database, Shield, Paintbrush, Cloud];

const statusStyles: Record<ProjectStatus, string> = {
  planning: "border-blue-400/30 bg-blue-500/10 text-blue-300",
  active: "border-emerald-400/30 bg-emerald-500/10 text-emerald-300",
  completed: "border-violet-400/30 bg-violet-500/10 text-violet-300",
  archived: "border-slate-400/30 bg-slate-500/10 text-slate-300",
};

function formatRelativeDate(value: string) {
  const difference = Date.now() - new Date(value).getTime();
  const minutes = Math.max(0, Math.floor(difference / 60000));

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  return days === 1 ? "Yesterday" : `${days}d ago`;
}

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function ProjectsView({ initialCreateOpen = false }: ProjectsViewProps) {
  const router = useRouter();
  const [projects, setProjects] = useState<ProjectData[]>([]);
  const [status, setStatus] = useState<"all" | ProjectStatus>("all");
  const [sort, setSort] = useState<"recent" | "name">("recent");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [createOpen, setCreateOpen] = useState(initialCreateOpen);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProjects = useCallback(async () => {
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/projects");
      const data = (await response.json()) as ProjectsResponse;

      if (!response.ok || !data.success) {
        setError(data.message || "Failed to load projects");
        return;
      }

      setProjects(data.projects || []);
    } catch {
      setError("Unable to load projects. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // useEffect(() => {
  //   void loadProjects();
  // }, [loadProjects]);

  useEffect(() => {
  const controller = new AbortController();

  async function fetchProjects() {
    await loadProjects();
  }

  void fetchProjects();

  return () => {
    controller.abort();
  };
}, [loadProjects]);

  const visibleProjects = useMemo(() => {
    const filtered =
      status === "all"
        ? projects.filter((project) => project.status !== "archived")
        : projects.filter((project) => project.status === status);

    return [...filtered].sort((first, second) => {
      if (sort === "name") return first.name.localeCompare(second.name);
      return (
        new Date(second.updatedAt).getTime() -
        new Date(first.updatedAt).getTime()
      );
    });
  }, [projects, sort, status]);

  function handleCreateOpenChange(open: boolean) {
    setCreateOpen(open);
    if (!open && initialCreateOpen) router.replace("/projects");
  }

  return (
    <div className="mx-auto w-full max-w-[1440px] overflow-hidden px-4 sm:px-6 lg:px-0">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-[#f4f2f8] sm:text-4xl">
            Projects
          </h1>
          <p className="mt-2 text-[#aaa7b6]">
            Manage and track your engineering team&apos;s high-velocity workflows.
          </p>
        </div>

        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
          <div className="hidden rounded-xl border border-[#4d4b5c] bg-[#211f25] p-1 sm:flex">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setView("grid")}
              className={view === "grid" ? "bg-[#3b3943] text-[#c9c6ff]" : "text-[#aaa7b6]"}
            >
              <Grid2X2 className="size-5" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setView("list")}
              className={view === "list" ? "bg-[#3b3943] text-[#c9c6ff]" : "text-[#aaa7b6]"}
            >
              <LayoutList className="size-5" />
            </Button>
          </div>
          <Button
            onClick={() => setCreateOpen(true)}
            className="h-12 w-full bg-[#aaa6ff] px-5 text-[#11105b] hover:bg-[#c2bfff] sm:w-auto"
          >
            <Plus className="size-5" />
            Create Project
          </Button>
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-3">
          <label className="sr-only" htmlFor="status-filter">Status</label>
          <select
            id="status-filter"
            value={status}
            onChange={(event) => setStatus(event.target.value as "all" | ProjectStatus)}
            className="h-11 rounded-full border border-[#4d4b5c] bg-[#26252a] px-5 text-sm text-[#f0eef5] outline-none"
          >
            <option value="all">Status: All</option>
            <option value="planning">Planning</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="archived">Archived</option>
          </select>

          <button
            type="button"
            onClick={() => setSort((value) => (value === "recent" ? "name" : "recent"))}
            className="flex h-11 items-center gap-2 rounded-full border border-[#4d4b5c] bg-[#26252a] px-5 text-sm text-[#f0eef5]"
          >
            Sort: {sort === "recent" ? "Recent" : "Name"}
            <ArrowUpDown className="size-4" />
          </button>
        </div>

        <p className="text-sm text-[#aaa7b6]">
          Showing {visibleProjects.length} project{visibleProjects.length === 1 ? "" : "s"}
        </p>
      </div>

      {error ? (
        <div className="mt-8 rounded-xl border border-red-400/20 bg-red-500/10 p-4 text-red-200">
          {error}
          <Button variant="ghost" onClick={() => void loadProjects()} className="ml-3">
            Retry
          </Button>
        </div>
      ) : null}

      {isLoading ? (
        <div className="mt-8 grid min-w-0 gap-5 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-72 animate-pulse rounded-2xl border border-white/10 bg-white/[0.035]" />
          ))}
        </div>
      ) : null}

      {!isLoading && !error ? (
        <div className={view === "grid" ? "mt-8 grid min-w-0 grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4" : "mt-8 space-y-4"}>
          {visibleProjects.map((project, index) => {
            const Icon = icons[index % icons.length];
            const members = project.members?.length ? project.members : [project.owner];

            return (
              <Link
                key={project._id}
                href={`/projects/${project._id}`}
                className={`group min-w-0 overflow-hidden border border-[#4d4b5c] bg-[#1a191d] transition hover:-translate-y-0.5 hover:border-[#7873a0] hover:shadow-xl hover:shadow-black/20 ${
                  view === "grid" ? "rounded-2xl p-5" : "flex flex-col gap-5 rounded-xl p-5 sm:flex-row sm:items-center"
                }`}
              >
                <div className={view === "grid" ? "" : "flex min-w-0 flex-1 items-center gap-4"}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#302d59] text-[#c9c6ff]">
                      <Icon className="size-6" />
                    </div>
                    {view === "grid" ? (
                      <span className={`rounded-md border px-2 py-1 text-xs font-medium capitalize ${statusStyles[project.status]}`}>
                        {project.status}
                      </span>
                    ) : null}
                  </div>

                  <div className={view === "grid" ? "mt-6" : "min-w-0"}>
                    <h2 className="max-w-full truncate text-lg font-semibold text-[#f4f2f8] group-hover:text-[#c9c6ff] sm:text-xl">                      {project.name}
                    </h2>
                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-[#b7b4c2]">
                      {project.description || "No description yet."}
                    </p>
                  </div>
                </div>

                <div className={view === "grid" ? "mt-8" : "w-full sm:max-w-xs"}>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="text-[#b7b4c2]">Progress</span>
                    <span className="font-semibold text-white">{project.progress}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[#343238]">
                    <div className="h-full rounded-full bg-[#aaa6ff]" style={{ width: `${project.progress}%` }} />
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-4">
                    <div className="flex -space-x-2">
                      {members.slice(0, 3).map((member) => (
                        <div
                          key={member._id}
                          title={member.name}
                          className="flex size-8 items-center justify-center rounded-full border-2 border-[#1a191d] bg-[#2c2a32] text-[10px] font-semibold text-[#d9d6e4]"
                        >
                          {initials(member.name)}
                        </div>
                      ))}
                    </div>
                    <span className="text-xs italic text-[#b7b4c2]">
                      {formatRelativeDate(project.updatedAt)}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="flex min-h-64 min-w-0 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#4d4b5c] bg-transparent p-8 text-center text-[#d4d1dc] transition hover:border-[#8d88bf] hover:bg-white/[0.02]"
          >
            <span className="flex size-14 items-center justify-center rounded-full bg-[#343238]">
              <Plus className="size-7" />
            </span>
            <span className="mt-5 text-xl font-semibold">Add New</span>
            <span className="mt-2 max-w-48 text-sm text-[#aaa7b6]">
              Kick off a new project with the team.
            </span>
          </button>
        </div>
      ) : null}

      <CreateProjectDialog
        open={createOpen}
        onOpenChange={handleCreateOpenChange}
        onCreated={(project) => setProjects((current) => [project, ...current])}
      />
    </div>
  );
}
