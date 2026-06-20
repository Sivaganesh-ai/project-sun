"use client";

import { FormEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type {
  ProjectData,
  ProjectPriority,
  ProjectStatus,
} from "@/types/project";

type CreateProjectDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (project: ProjectData) => void;
};

type CreateProjectResponse = {
  success: boolean;
  message?: string;
  project?: ProjectData;
};

const fieldClassName =
  "h-11 border-[#4d4b5c] bg-[#242329] text-[#f4f2f8] placeholder:text-[#858290] focus-visible:border-[#aaa6ff] focus-visible:ring-[#aaa6ff]/25";

export function CreateProjectDialog({
  open,
  onOpenChange,
  onCreated,
}: CreateProjectDialogProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<ProjectStatus>("planning");
  const [priority, setPriority] = useState<ProjectPriority>("medium");
  const [dueDate, setDueDate] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  function resetForm() {
    setName("");
    setDescription("");
    setStatus("planning");
    setPriority("medium");
    setDueDate("");
    setError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description,
          status,
          priority,
          dueDate: dueDate || null,
        }),
      });

      const data = (await response.json()) as CreateProjectResponse;

      if (!response.ok || !data.success || !data.project) {
        setError(data.message || "Failed to create project");
        return;
      }

      onCreated(data.project);
      resetForm();
      onOpenChange(false);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!isLoading) {
          onOpenChange(nextOpen);
          if (!nextOpen) resetForm();
        }
      }}
    >
      <DialogContent className="border border-[#4d4b5c] bg-[#1b1a1f] text-white sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl">Create Project</DialogTitle>
          <DialogDescription className="text-[#aaa7b6]">
            Set up a project for your team and start adding tasks.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="project-name" className="mb-2 block text-sm font-medium">
              Project Name
            </label>
            <Input
              id="project-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Website Redesign"
              required
              maxLength={120}
              className={fieldClassName}
            />
          </div>

          <div>
            <label htmlFor="project-description" className="mb-2 block text-sm font-medium">
              Description
            </label>
            <Textarea
              id="project-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="What is this project about?"
              maxLength={2000}
              className="min-h-24 border-[#4d4b5c] bg-[#242329] text-[#f4f2f8] placeholder:text-[#858290] focus-visible:border-[#aaa6ff] focus-visible:ring-[#aaa6ff]/25"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="project-status" className="mb-2 block text-sm font-medium">
                Status
              </label>
              <select
                id="project-status"
                value={status}
                onChange={(event) => setStatus(event.target.value as ProjectStatus)}
                className={`${fieldClassName} w-full rounded-lg border px-3 outline-none`}
              >
                <option value="planning">Planning</option>
                <option value="active">Active</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <div>
              <label htmlFor="project-priority" className="mb-2 block text-sm font-medium">
                Priority
              </label>
              <select
                id="project-priority"
                value={priority}
                onChange={(event) => setPriority(event.target.value as ProjectPriority)}
                className={`${fieldClassName} w-full rounded-lg border px-3 outline-none`}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="project-due-date" className="mb-2 block text-sm font-medium">
              Due Date
            </label>
            <Input
              id="project-due-date"
              type="date"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
              className={fieldClassName}
            />
          </div>

          {error ? (
            <p className="rounded-lg border border-red-400/20 bg-red-500/10 px-3 py-2 text-sm text-red-200">
              {error}
            </p>
          ) : null}

          <DialogFooter className="border-[#383640] bg-[#17161a]">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
              className="border-[#4d4b5c] bg-transparent"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="bg-[#aaa6ff] text-[#11105b] hover:bg-[#c2bfff]"
            >
              {isLoading ? "Creating..." : "Create Project"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
