export const runtime = "nodejs";

import { NextResponse } from "next/server";

import Activity from "@/models/Activity";

import {
  isApiAuthError,
  requireApiUser,
} from "@/lib/api-auth";
import Project, {
  PROJECT_PRIORITIES,
  PROJECT_STATUSES,
} from "@/models/Project";

type CreateProjectBody = {
  name?: string;
  description?: string;
  status?: (typeof PROJECT_STATUSES)[number];
  priority?: (typeof PROJECT_PRIORITIES)[number];
  dueDate?: string | null;
};

export async function GET() {
  try {
    const user = await requireApiUser();

    const projects = await Project.find({
      $or: [{ owner: user._id }, { members: user._id }],
    })
      .sort({ updatedAt: -1 })
      .populate("owner", "name email avatar")
      .populate("members", "name email avatar")
      .lean();

    return NextResponse.json({
      success: true,
      projects,
    });
  } catch (error) {
    if (isApiAuthError(error)) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.status }
      );
    }

    console.log(error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch projects" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireApiUser();
    const body = (await request.json()) as CreateProjectBody;
    const name = body.name?.trim();

    if (!name) {
      return NextResponse.json(
        { success: false, message: "Project name is required" },
        { status: 400 }
      );
    }

    if (name.length > 120) {
      return NextResponse.json(
        {
          success: false,
          message: "Project name cannot exceed 120 characters",
        },
        { status: 400 }
      );
    }

    if (
      body.status &&
      !PROJECT_STATUSES.includes(body.status)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid project status" },
        { status: 400 }
      );
    }

    if (
      body.priority &&
      !PROJECT_PRIORITIES.includes(body.priority)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid project priority" },
        { status: 400 }
      );
    }

    const dueDate = body.dueDate ? new Date(body.dueDate) : null;

    if (dueDate && Number.isNaN(dueDate.getTime())) {
      return NextResponse.json(
        { success: false, message: "Invalid due date" },
        { status: 400 }
      );
    }

    const project = await Project.create({
      name,
      description: body.description?.trim() || "",
      status: body.status || "planning",
      priority: body.priority || "medium",
      owner: user._id,
      members: [user._id],
      dueDate,
    });

    await Activity.create({
      user: user._id,
      action: "project_created",
      message: `Created project "${project.name}"`,
      project: project._id,
    });

    await project.populate("owner", "name email avatar");
    await project.populate("members", "name email avatar");

    return NextResponse.json(
      {
        success: true,
        message: "Project created successfully",
        project,
      },
      { status: 201 }
    );
  } catch (error) {
    if (isApiAuthError(error)) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.status }
      );
    }

    console.log(error);

    return NextResponse.json(
      { success: false, message: "Failed to create project" },
      { status: 500 }
    );
  }
}
