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
  TaskData,
  TaskPriority,
  TaskStatus,
  UserSummary,
} from "@/types/project";

type CreateTaskDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  members: UserSummary[];
  defaultStatus?: TaskStatus;
  onCreated: (task: TaskData) => void;
};

type CreateTaskResponse = {
  success: boolean;
  message?: string;
  task?: TaskData;
};

const fieldClassName =
  "h-11 border-[#4d4b5c] bg-[#242329] text-[#f4f2f8] placeholder:text-[#858290] focus-visible:border-[#aaa6ff] focus-visible:ring-[#aaa6ff]/25";

export function CreateTaskDialog({
  open,
  onOpenChange,
  projectId,
  members,
  defaultStatus = "todo",
  onCreated,
}: CreateTaskDialogProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<TaskStatus>(defaultStatus);
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [assignee, setAssignee] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  function resetForm() {
    setTitle("");
    setDescription("");
    setStatus(defaultStatus);
    setPriority("medium");
    setAssignee("");
    setDueDate("");
    setError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch(`/api/projects/${projectId}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          status,
          priority,
          assignee: assignee || null,
          dueDate: dueDate || null,
        }),
      });

      const data = (await response.json()) as CreateTaskResponse;

      if (!response.ok || !data.success || !data.task) {
        setError(data.message || "Failed to create task");
        return;
      }

      onCreated(data.task);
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
          if (nextOpen) {
            setStatus(defaultStatus);
          }
          onOpenChange(nextOpen);
          if (!nextOpen) resetForm();
        }
      }}
    >
      <DialogContent className="border border-[#4d4b5c] bg-[#1b1a1f] text-white sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl">Add Task</DialogTitle>
          <DialogDescription className="text-[#aaa7b6]">
            Create a new task for this project board.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="task-title" className="mb-2 block text-sm font-medium">
              Title
            </label>
            <Input
              id="task-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Fix navbar contrast in dark mode"
              required
              maxLength={160}
              className={fieldClassName}
            />
          </div>

          <div>
            <label htmlFor="task-description" className="mb-2 block text-sm font-medium">
              Description
            </label>
            <Textarea
              id="task-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Add details about this task..."
              maxLength={4000}
              className="min-h-24 border-[#4d4b5c] bg-[#242329] text-[#f4f2f8] placeholder:text-[#858290] focus-visible:border-[#aaa6ff] focus-visible:ring-[#aaa6ff]/25"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="task-status" className="mb-2 block text-sm font-medium">
                Status
              </label>
              <select
                id="task-status"
                value={status}
                onChange={(event) => setStatus(event.target.value as TaskStatus)}
                className={`${fieldClassName} w-full rounded-lg border px-3 outline-none`}
              >
                <option value="todo">Todo</option>
                <option value="in-progress">In Progress</option>
                <option value="review">Review</option>
                <option value="done">Done</option>
              </select>
            </div>

            <div>
              <label htmlFor="task-priority" className="mb-2 block text-sm font-medium">
                Priority
              </label>
              <select
                id="task-priority"
                value={priority}
                onChange={(event) => setPriority(event.target.value as TaskPriority)}
                className={`${fieldClassName} w-full rounded-lg border px-3 outline-none`}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="task-assignee" className="mb-2 block text-sm font-medium">
                Assignee
              </label>
              <select
                id="task-assignee"
                value={assignee}
                onChange={(event) => setAssignee(event.target.value)}
                className={`${fieldClassName} w-full rounded-lg border px-3 outline-none`}
              >
                <option value="">Unassigned</option>
                {members.map((member) => (
                  <option key={member._id} value={member._id}>
                    {member.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="task-due-date" className="mb-2 block text-sm font-medium">
                Due Date
              </label>
              <Input
                id="task-due-date"
                type="date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
                className={fieldClassName}
              />
            </div>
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
              {isLoading ? "Creating..." : "Add Task"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
