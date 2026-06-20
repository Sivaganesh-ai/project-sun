"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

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

type EditProjectDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: ProjectData;
  onUpdated: (project: ProjectData) => void;
};

type ProjectResponse = {
  success: boolean;
  message?: string;
  project?: ProjectData;
};

const fieldClassName =
  "h-11 border-[#4d4b5c] bg-[#242329] text-[#f4f2f8] placeholder:text-[#858290] focus-visible:border-[#aaa6ff] focus-visible:ring-[#aaa6ff]/25";

export function EditProjectDialog({
  open,
  onOpenChange,
  project,
  onUpdated,
}: EditProjectDialogProps) {
  const router = useRouter();

  const [name, setName] = useState(project.name);
  const [description, setDescription] = useState(project.description);

  const [status, setStatus] =
    useState<ProjectStatus>(project.status);

  const [priority, setPriority] =
    useState<ProjectPriority>(project.priority);

  const [dueDate, setDueDate] = useState(
    project.dueDate ? project.dueDate.slice(0, 10) : ""
  );

  const [error, setError] = useState("");

  const [isLoading, setIsLoading] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);

  const [isDeleting, setIsDeleting] = useState(false);


  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setIsLoading(true);

    try {
      const response = await fetch(
        `/api/projects/${project._id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name,
            description,
            status,
            priority,
            dueDate: dueDate || null,
          }),
        }
      );

      const data =
        (await response.json()) as ProjectResponse;

      if (!response.ok || !data.success || !data.project) {
        setError(
          data.message || "Failed to update project"
        );
        return;
      }

      onUpdated(data.project);

      onOpenChange(false);

    } catch {
      setError("Something went wrong");
    } finally {
      setIsLoading(false);
    }
  }


  async function handleDelete() {
    setIsDeleting(true);

    try {
      const response = await fetch(
        `/api/projects/${project._id}`,
        {
          method: "DELETE",
        }
      );

      const data =
        (await response.json()) as ProjectResponse;

      if (!response.ok || !data.success) {
        setError(
          data.message || "Failed to delete project"
        );

        setDeleteOpen(false);
        return;
      }

      setDeleteOpen(false);

      onOpenChange(false);

      router.push("/projects");

    } catch {
      setError("Something went wrong");
      setDeleteOpen(false);
    } finally {
      setIsDeleting(false);
    }
  }


  return (
    <>
      <Dialog
        open={open}
        onOpenChange={onOpenChange}
      >
        <DialogContent className="border border-[#4d4b5c] bg-[#1b1a1f] text-white sm:max-w-lg">

          <DialogHeader>

            <DialogTitle className="text-xl">
              Edit Project
            </DialogTitle>

            <DialogDescription className="text-[#aaa7b6]">
              Update project details or remove this project.
            </DialogDescription>

          </DialogHeader>


          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >

            <Input
              value={name}
              onChange={(e) =>
                setName(e.target.value)
              }
              required
              className={fieldClassName}
            />


            <Textarea
              value={description}
              onChange={(e) =>
                setDescription(e.target.value)
              }
              className="min-h-24 border-[#4d4b5c] bg-[#242329] text-[#f4f2f8] focus-visible:border-[#aaa6ff] focus-visible:ring-[#aaa6ff]/25"
            />


            <div className="grid gap-4 sm:grid-cols-2">

              <select
                value={status}
                onChange={(e) =>
                  setStatus(
                    e.target.value as ProjectStatus
                  )
                }
                className={`${fieldClassName} rounded-lg border px-3`}
              >

                <option value="planning">
                  Planning
                </option>

                <option value="active">
                  Active
                </option>

                <option value="completed">
                  Completed
                </option>

              </select>


              <select
                value={priority}
                onChange={(e) =>
                  setPriority(
                    e.target.value as ProjectPriority
                  )
                }
                className={`${fieldClassName} rounded-lg border px-3`}
              >

                <option value="low">
                  Low
                </option>

                <option value="medium">
                  Medium
                </option>

                <option value="high">
                  High
                </option>

              </select>

            </div>


            <Input
              type="date"
              value={dueDate}
              onChange={(e) =>
                setDueDate(e.target.value)
              }
              className={`${fieldClassName} [color-scheme:dark]`}
            />


            {error ? (
              <p className="rounded-lg border border-red-400/20 bg-red-500/10 px-3 py-2 text-sm text-red-200">
                {error}
              </p>
            ) : null}


            <DialogFooter className="border-[#383640] bg-[#17161a]">

              <Button
                type="button"
                variant="outline"
                onClick={() => setDeleteOpen(true)}
                className="mr-auto border-red-400/30 bg-transparent text-red-300 hover:bg-red-500/10"
              >

                <Trash2 className="size-4" />

                Delete

              </Button>


              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="border-[#4d4b5c] bg-transparent text-[#d9d6e4] hover:bg-[#2a2830] hover:text-white"
              >

                Cancel

              </Button>


              <Button
                disabled={isLoading}
                className="bg-[#aaa6ff] text-[#11105b] hover:bg-[#c2bfff]"
              >

                {isLoading
                  ? "Saving..."
                  : "Save Changes"}

              </Button>

            </DialogFooter>

          </form>

        </DialogContent>

      </Dialog>


      <AlertDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
      >

        <AlertDialogContent className="border border-[#4d4b5c] bg-[#1b1a1f] text-white">

          <AlertDialogHeader>

            <AlertDialogTitle>
              Delete this project?
            </AlertDialogTitle>

            <AlertDialogDescription className="text-[#aaa7b6]">
              This action cannot be undone. All project tasks will also be removed.
            </AlertDialogDescription>

          </AlertDialogHeader>


          <AlertDialogFooter>

            <AlertDialogCancel className="border-[#4d4b5c] bg-transparent">

              Cancel

            </AlertDialogCancel>


            <AlertDialogAction
              onClick={(event) => {
                event.preventDefault();
                void handleDelete();
              }}
              disabled={isDeleting}
              className="bg-red-600 text-white hover:bg-red-500"
            >

              {isDeleting
                ? "Deleting..."
                : "Delete Project"}

            </AlertDialogAction>

          </AlertDialogFooter>

        </AlertDialogContent>

      </AlertDialog>

    </>
  );
}