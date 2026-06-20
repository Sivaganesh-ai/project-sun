export const runtime = "nodejs";

import mongoose from "mongoose";
import { NextResponse } from "next/server";
import Activity from "@/models/Activity";

import {
  isApiAuthError,
  requireApiUser,
} from "@/lib/api-auth";
import {
  isProjectMember,
  isProjectOwner,
} from "@/lib/project-access";
import Project from "@/models/Project";
import Task, {
  TASK_PRIORITIES,
  TASK_STATUSES,
} from "@/models/Task";

type RouteContext = {
  params: Promise<{ id: string }>;
};

type UpdateTaskBody = {
  title?: unknown;
  description?: unknown;
  status?: unknown;
  priority?: unknown;
  assigneeId?: unknown;
  dueDate?: unknown;
  position?: unknown;
};

function authErrorResponse(error: unknown) {
  if (!isApiAuthError(error)) {
    return null;
  }

  return NextResponse.json(
    { success: false, message: error.message },
    { status: error.status }
  );
}

function invalidTaskIdResponse() {
  return NextResponse.json(
    { success: false, message: "Invalid task id" },
    { status: 400 }
  );
}

function taskNotFoundResponse() {
  return NextResponse.json(
    { success: false, message: "Task not found" },
    { status: 404 }
  );
}

async function getTaskAndProject(taskId: string) {
  const task = await Task.findById(taskId);

  if (!task) {
    return null;
  }

  const project = await Project.findById(task.project).select(
    "owner members"
  );

  if (!project) {
    return null;
  }

  return { task, project };
}

export async function GET(
  _request: Request,
  context: RouteContext
) {
  try {
    const user = await requireApiUser();
    const { id } = await context.params;

    if (!mongoose.isValidObjectId(id)) {
      return invalidTaskIdResponse();
    }

    const result = await getTaskAndProject(id);

    if (!result || !isProjectMember(result.project, user._id)) {
      return taskNotFoundResponse();
    }

    await result.task.populate("assignee", "name email avatar");
    await result.task.populate("createdBy", "name email avatar");
    await result.task.populate("project", "name status priority");

    return NextResponse.json({
      success: true,
      task: result.task,
    });
  } catch (error) {
    const response = authErrorResponse(error);

    if (response) {
      return response;
    }

    console.log(error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch task" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  context: RouteContext
) {
  try {
    const user = await requireApiUser();
    const { id } = await context.params;

    if (!mongoose.isValidObjectId(id)) {
      return invalidTaskIdResponse();
    }

    const result = await getTaskAndProject(id);

    if (!result || !isProjectMember(result.project, user._id)) {
      return taskNotFoundResponse();
    }

    const { task, project } = result;
    const previousStatus = task.status;
    const body = (await request.json()) as UpdateTaskBody;

    if (body.title !== undefined) {
      if (typeof body.title !== "string" || !body.title.trim()) {
        return NextResponse.json(
          { success: false, message: "Task title cannot be empty" },
          { status: 400 }
        );
      }

      if (body.title.trim().length > 160) {
        return NextResponse.json(
          {
            success: false,
            message: "Task title cannot exceed 160 characters",
          },
          { status: 400 }
        );
      }

      task.title = body.title.trim();
    }

    if (body.description !== undefined) {
      if (typeof body.description !== "string") {
        return NextResponse.json(
          { success: false, message: "Description must be a string" },
          { status: 400 }
        );
      }

      if (body.description.trim().length > 4000) {
        return NextResponse.json(
          {
            success: false,
            message: "Description cannot exceed 4000 characters",
          },
          { status: 400 }
        );
      }

      task.description = body.description.trim();
    }

    let nextStatus = task.status;

    if (body.status !== undefined) {
      if (
        typeof body.status !== "string" ||
        !TASK_STATUSES.includes(
          body.status as (typeof TASK_STATUSES)[number]
        )
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid task status" },
          { status: 400 }
        );
      }

      nextStatus = body.status;
    }

    if (body.priority !== undefined) {
      if (
        typeof body.priority !== "string" ||
        !TASK_PRIORITIES.includes(
          body.priority as (typeof TASK_PRIORITIES)[number]
        )
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid task priority" },
          { status: 400 }
        );
      }

      task.priority = body.priority;
    }

    if (body.assigneeId !== undefined) {
      if (body.assigneeId === null || body.assigneeId === "") {
        task.assignee = null;
      } else if (
        typeof body.assigneeId === "string" &&
        mongoose.isValidObjectId(body.assigneeId)
      ) {
        const assigneeId = new mongoose.Types.ObjectId(body.assigneeId);

        if (!isProjectMember(project, assigneeId)) {
          return NextResponse.json(
            {
              success: false,
              message: "Assignee must be a project member",
            },
            { status: 400 }
          );
        }

        task.assignee = assigneeId;
      } else {
        return NextResponse.json(
          { success: false, message: "Invalid assignee id" },
          { status: 400 }
        );
      }
    }

    if (body.dueDate !== undefined) {
      if (body.dueDate === null || body.dueDate === "") {
        task.dueDate = null;
      } else if (typeof body.dueDate === "string") {
        const dueDate = new Date(body.dueDate);

        if (Number.isNaN(dueDate.getTime())) {
          return NextResponse.json(
            { success: false, message: "Invalid due date" },
            { status: 400 }
          );
        }

        task.dueDate = dueDate;
      } else {
        return NextResponse.json(
          { success: false, message: "Invalid due date" },
          { status: 400 }
        );
      }
    }

    if (body.position !== undefined) {
      if (
        typeof body.position !== "number" ||
        !Number.isFinite(body.position) ||
        body.position < 0
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "Position must be a non-negative number",
          },
          { status: 400 }
        );
      }

      task.position = body.position;
    } else if (nextStatus !== task.status) {
      const lastTask = (await Task.findOne({
        project: task.project,
        status: nextStatus,
        _id: { $ne: task._id },
      })
        .sort({ position: -1 })
        .select("position")
        .lean()) as { position: number } | null;

      task.position = (lastTask?.position ?? -1) + 1;
    }

    if (nextStatus !== task.status) {
      task.status = nextStatus;
      task.completedAt = nextStatus === "done" ? new Date() : null;
    }

    await task.save();

    if (previousStatus !== task.status) {
      await Activity.create({
        user: user._id,
        project: task.project,
        task: task._id,
        action: "task_moved",
        message: `Moved task "${task.title}" from ${previousStatus} to ${task.status}`,
      });
    }

    await task.populate("assignee", "name email avatar");
    await task.populate("createdBy", "name email avatar");

    return NextResponse.json({
      success: true,
      message: "Task updated successfully",
      task,
    });
  } catch (error) {
    const response = authErrorResponse(error);

    if (response) {
      return response;
    }

    console.log(error);

    return NextResponse.json(
      { success: false, message: "Failed to update task" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: RouteContext
) {
  try {
    const user = await requireApiUser();
    const { id } = await context.params;

    if (!mongoose.isValidObjectId(id)) {
      return invalidTaskIdResponse();
    }

    const result = await getTaskAndProject(id);

    if (!result || !isProjectMember(result.project, user._id)) {
      return taskNotFoundResponse();
    }

    const canDelete =
      isProjectOwner(result.project, user._id) ||
      result.task.createdBy.toString() === user._id.toString();

    if (!canDelete) {
      return NextResponse.json(
        {
          success: false,
          message: "Only the project owner or task creator can delete this task",
        },
        { status: 403 }
      );
    }

    await result.task.deleteOne();

    return NextResponse.json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    const response = authErrorResponse(error);

    if (response) {
      return response;
    }

    console.log(error);

    return NextResponse.json(
      { success: false, message: "Failed to delete task" },
      { status: 500 }
    );
  }
}
