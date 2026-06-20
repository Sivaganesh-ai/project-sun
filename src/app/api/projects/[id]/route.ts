export const runtime = "nodejs";

import mongoose from "mongoose";
import { NextResponse } from "next/server";

import {
  isApiAuthError,
  requireApiUser,
} from "@/lib/api-auth";
import Project, {
  PROJECT_PRIORITIES,
  PROJECT_STATUSES,
} from "@/models/Project";
import Task from "@/models/Task";

type RouteContext = {
  params: Promise<{ id: string }>;
};

type UpdateProjectBody = {
  name?: unknown;
  description?: unknown;
  status?: unknown;
  priority?: unknown;
  dueDate?: unknown;
  progress?: unknown;
};

function invalidProjectIdResponse() {
  return NextResponse.json(
    {
      success: false,
      message: "Invalid project id",
    },
    { status: 400 }
  );
}

function projectNotFoundResponse() {
  return NextResponse.json(
    {
      success: false,
      message: "Project not found",
    },
    { status: 404 }
  );
}

function authErrorResponse(error: unknown) {
  if (!isApiAuthError(error)) {
    return null;
  }

  return NextResponse.json(
    {
      success: false,
      message: error.message,
    },
    { status: error.status }
  );
}

export async function GET(
  _request: Request,
  context: RouteContext
) {
  try {
    const user = await requireApiUser();
    const { id } = await context.params;

    if (!mongoose.isValidObjectId(id)) {
      return invalidProjectIdResponse();
    }

    const project = await Project.findOne({
      _id: id,
      $or: [{ owner: user._id }, { members: user._id }],
    })
      .populate("owner", "name email avatar")
      .populate("members", "name email avatar")
      .lean();

    if (!project) {
      return projectNotFoundResponse();
    }

    return NextResponse.json({
      success: true,
      project,
    });
  } catch (error) {
    const response = authErrorResponse(error);

    if (response) {
      return response;
    }

    console.log(error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch project",
      },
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
      return invalidProjectIdResponse();
    }

    const project = await Project.findById(id);

    if (!project) {
      return projectNotFoundResponse();
    }

    if (project.owner.toString() !== user._id.toString()) {
      return NextResponse.json(
        {
          success: false,
          message: "Only the project owner can update this project",
        },
        { status: 403 }
      );
    }

    const body = (await request.json()) as UpdateProjectBody;

    if (body.name !== undefined) {
      if (typeof body.name !== "string" || !body.name.trim()) {
        return NextResponse.json(
          {
            success: false,
            message: "Project name cannot be empty",
          },
          { status: 400 }
        );
      }

      if (body.name.trim().length > 120) {
        return NextResponse.json(
          {
            success: false,
            message: "Project name cannot exceed 120 characters",
          },
          { status: 400 }
        );
      }

      project.name = body.name.trim();
    }

    if (body.description !== undefined) {
      if (typeof body.description !== "string") {
        return NextResponse.json(
          {
            success: false,
            message: "Description must be a string",
          },
          { status: 400 }
        );
      }

      if (body.description.trim().length > 2000) {
        return NextResponse.json(
          {
            success: false,
            message: "Description cannot exceed 2000 characters",
          },
          { status: 400 }
        );
      }

      project.description = body.description.trim();
    }

    if (body.status !== undefined) {
      if (
        typeof body.status !== "string" ||
        !PROJECT_STATUSES.includes(
          body.status as (typeof PROJECT_STATUSES)[number]
        )
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid project status",
          },
          { status: 400 }
        );
      }

      project.status = body.status;
    }

    if (body.priority !== undefined) {
      if (
        typeof body.priority !== "string" ||
        !PROJECT_PRIORITIES.includes(
          body.priority as (typeof PROJECT_PRIORITIES)[number]
        )
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid project priority",
          },
          { status: 400 }
        );
      }

      project.priority = body.priority;
    }

    if (body.progress !== undefined) {
      if (
        typeof body.progress !== "number" ||
        !Number.isFinite(body.progress) ||
        body.progress < 0 ||
        body.progress > 100
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "Progress must be between 0 and 100",
          },
          { status: 400 }
        );
      }

      project.progress = body.progress;
    }

    if (body.dueDate !== undefined) {
      if (body.dueDate === null || body.dueDate === "") {
        project.dueDate = null;
      } else if (typeof body.dueDate === "string") {
        const dueDate = new Date(body.dueDate);

        if (Number.isNaN(dueDate.getTime())) {
          return NextResponse.json(
            {
              success: false,
              message: "Invalid due date",
            },
            { status: 400 }
          );
        }

        project.dueDate = dueDate;
      } else {
        return NextResponse.json(
          {
            success: false,
            message: "Due date must be a date string or null",
          },
          { status: 400 }
        );
      }
    }

    await project.save();
    await project.populate("owner", "name email avatar");
    await project.populate("members", "name email avatar");

    return NextResponse.json({
      success: true,
      message: "Project updated successfully",
      project,
    });
  } catch (error) {
    const response = authErrorResponse(error);

    if (response) {
      return response;
    }

    console.log(error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to update project",
      },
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
      return invalidProjectIdResponse();
    }

    const project = await Project.findById(id);

    if (!project) {
      return projectNotFoundResponse();
    }

    if (project.owner.toString() !== user._id.toString()) {
      return NextResponse.json(
        {
          success: false,
          message: "Only the project owner can delete this project",
        },
        { status: 403 }
      );
    }

    await Task.deleteMany({ project: project._id });
    await project.deleteOne();

    return NextResponse.json({
      success: true,
      message: "Project deleted successfully",
    });
  } catch (error) {
    const response = authErrorResponse(error);

    if (response) {
      return response;
    }

    console.log(error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to delete project",
      },
      { status: 500 }
    );
  }
}
