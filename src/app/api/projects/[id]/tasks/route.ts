export const runtime = "nodejs";

import mongoose from "mongoose";
import { NextResponse } from "next/server";
import Activity from "@/models/Activity";
import {
  isApiAuthError,
  requireApiUser,
} from "@/lib/api-auth";
import {
  findProjectForUser,
  isProjectMember,
} from "@/lib/project-access";
import Task, {
  TASK_PRIORITIES,
  TASK_STATUSES,
} from "@/models/Task";

type RouteContext = {
  params: Promise<{ id: string }>;
};

type CreateTaskBody = {
  title?: unknown;
  description?: unknown;
  status?: unknown;
  priority?: unknown;
  assignee?: unknown;
  dueDate?: unknown;
};

function taskApiError(error: unknown, fallbackMessage: string) {
  if (isApiAuthError(error)) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: error.status }
    );
  }

  console.log(error);

  return NextResponse.json(
    { success: false, message: fallbackMessage },
    { status: 500 }
  );
}

export async function GET(
  _request: Request,
  context: RouteContext
) {
  try {
    const user = await requireApiUser();
    const { id: projectId } = await context.params;

    if (!mongoose.isValidObjectId(projectId)) {
      return NextResponse.json(
        { success: false, message: "Invalid project id" },
        { status: 400 }
      );
    }

    const project = await findProjectForUser(projectId, user._id);

    if (!project) {
      return NextResponse.json(
        { success: false, message: "Project not found" },
        { status: 404 }
      );
    }

    const tasks = await Task.find({ project: projectId })
      .sort({ status: 1, position: 1, createdAt: 1 })
      .populate("assignee", "name email avatar")
      .populate("createdBy", "name email avatar")
      .lean();

    return NextResponse.json({
      success: true,
      tasks,
    });
  } catch (error) {
    return taskApiError(error, "Failed to fetch tasks");
  }
}

export async function POST(
  request: Request,
  context: RouteContext
) {
  try {
    const user = await requireApiUser();
    const { id: projectId } = await context.params;

    if (!mongoose.isValidObjectId(projectId)) {
      return NextResponse.json(
        { success: false, message: "Invalid project id" },
        { status: 400 }
      );
    }

    const project = await findProjectForUser(projectId, user._id);

    if (!project) {
      return NextResponse.json(
        { success: false, message: "Project not found" },
        { status: 404 }
      );
    }

    const body = (await request.json()) as CreateTaskBody;

    if (typeof body.title !== "string" || !body.title.trim()) {
      return NextResponse.json(
        { success: false, message: "Task title is required" },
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

    if (
      body.description !== undefined &&
      typeof body.description !== "string"
    ) {
      return NextResponse.json(
        { success: false, message: "Description must be a string" },
        { status: 400 }
      );
    }

    if (
      typeof body.description === "string" &&
      body.description.trim().length > 4000
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Description cannot exceed 4000 characters",
        },
        { status: 400 }
      );
    }

    const status = body.status ?? "todo";

    if (
      typeof status !== "string" ||
      !TASK_STATUSES.includes(status as (typeof TASK_STATUSES)[number])
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid task status" },
        { status: 400 }
      );
    }

    const priority = body.priority ?? "medium";

    if (
      typeof priority !== "string" ||
      !TASK_PRIORITIES.includes(
        priority as (typeof TASK_PRIORITIES)[number]
      )
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid task priority" },
        { status: 400 }
      );
    }

    let assignee = null;

    if (body.assignee !== undefined && body.assignee !== null) {
      if (
        typeof body.assignee !== "string" ||
        !mongoose.isValidObjectId(body.assignee) ||
        !isProjectMember(project, body.assignee)
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "Assignee must be a project member",
          },
          { status: 400 }
        );
      }

      assignee = body.assignee;
    }

    let dueDate = null;

    if (body.dueDate !== undefined && body.dueDate !== null) {
      if (typeof body.dueDate !== "string") {
        return NextResponse.json(
          {
            success: false,
            message: "Due date must be a date string or null",
          },
          { status: 400 }
        );
      }

      dueDate = new Date(body.dueDate);

      if (Number.isNaN(dueDate.getTime())) {
        return NextResponse.json(
          { success: false, message: "Invalid due date" },
          { status: 400 }
        );
      }
    }

    const lastTask = (await Task.findOne({
      project: projectId,
      status,
    })
      .sort({ position: -1 })
      .select("position")
      .lean()) as { position: number } | null;

    const task = await Task.create({
      title: body.title.trim(),
      description:
        typeof body.description === "string"
          ? body.description.trim()
          : "",
      status,
      priority,
      project: projectId,
      createdBy: user._id,
      assignee,
      dueDate,
      position: lastTask ? lastTask.position + 1 : 0,
    });

    await Activity.create({
      user: user._id,
      project: project._id,
      task: task._id,
      action: "task_created",
      message: `Created task "${task.title}"`,
    });

    await task.populate("assignee", "name email avatar");
    await task.populate("createdBy", "name email avatar");

    return NextResponse.json(
      {
        success: true,
        message: "Task created successfully",
        task,
      },
      { status: 201 }
    );
  } catch (error) {
    return taskApiError(error, "Failed to create task");
  }
}
