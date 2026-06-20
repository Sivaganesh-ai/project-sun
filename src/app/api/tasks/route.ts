export const runtime = "nodejs";

import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";

import {
  isApiAuthError,
  requireApiUser,
} from "@/lib/api-auth";
import { isProjectMember } from "@/lib/project-access";
import Project from "@/models/Project";
import Task, {
  TASK_PRIORITIES,
  TASK_STATUSES,
} from "@/models/Task";

type CreateTaskBody = {
  projectId?: unknown;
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

function invalidProjectIdResponse() {
  return NextResponse.json(
    { success: false, message: "Invalid project id" },
    { status: 400 }
  );
}

// export async function GET(request: NextRequest) {
//   try {
//     const user = await requireApiUser();
//     const projectId = request.nextUrl.searchParams.get("projectId");

//     if (!projectId) {
//       return NextResponse.json(
//         { success: false, message: "projectId is required" },
//         { status: 400 }
//       );
//     }

//     if (!mongoose.isValidObjectId(projectId)) {
//       return invalidProjectIdResponse();
//     }

//     const project = await Project.findById(projectId).select(
//       "owner members"
//     );

//     if (!project || !isProjectMember(project, user._id)) {
//       return NextResponse.json(
//         { success: false, message: "Project not found" },
//         { status: 404 }
//       );
//     }

//     const tasks = await Task.find({ project: projectId })
//       .sort({ status: 1, position: 1, createdAt: 1 })
//       .populate("assignee", "name email avatar")
//       .populate("createdBy", "name email avatar")
//       .lean();

//     return NextResponse.json({
//       success: true,
//       tasks,
//     });
//   } catch (error) {
//     const response = authErrorResponse(error);

//     if (response) {
//       return response;
//     }

//     console.log(error);

//     return NextResponse.json(
//       { success: false, message: "Failed to fetch tasks" },
//       { status: 500 }
//     );
//   }
// }

export async function GET(request: NextRequest) {
  try {
    const user = await requireApiUser();

    const projectId =
      request.nextUrl.searchParams.get("projectId");


    // Project specific tasks
    if (projectId) {

      if (!mongoose.isValidObjectId(projectId)) {
        return invalidProjectIdResponse();
      }


      const project =
        await Project.findById(projectId)
          .select("owner members");


      if (!project || !isProjectMember(project, user._id)) {

        return NextResponse.json(
          {
            success:false,
            message:"Project not found"
          },
          {
            status:404
          }
        );

      }



      const tasks =
        await Task.find({
          project:projectId
        })
        .sort({
          status:1,
          position:1,
          createdAt:1
        })
        .populate(
          "assignee",
          "name email avatar"
        )
        .populate(
          "createdBy",
          "name email avatar"
        )
        .populate(
          "project",
          "name status priority"
        )
        .lean();



      return NextResponse.json({

        success:true,
        tasks

      });

    }



    // Global my tasks


    const tasks =
      await Task.find({

        $or:[
          {
            assignee:user._id
          },
          {
            createdBy:user._id
          }
        ]

      })
      .sort({
        updatedAt:-1
      })
      .populate(
        "assignee",
        "name email avatar"
      )
      .populate(
        "createdBy",
        "name email avatar"
      )
      .populate(
        "project",
        "name status priority"
      )
      .lean();



    return NextResponse.json({

      success:true,
      tasks

    });


  } catch(error){

    const response =
      authErrorResponse(error);


    if(response){
      return response;
    }


    console.log(error);


    return NextResponse.json(
      {
        success:false,
        message:"Failed to fetch tasks"
      },
      {
        status:500
      }
    );

  }
}

export async function POST(request: Request) {
  try {
    const user = await requireApiUser();
    const body = (await request.json()) as CreateTaskBody;

    if (
      typeof body.projectId !== "string" ||
      !mongoose.isValidObjectId(body.projectId)
    ) {
      return invalidProjectIdResponse();
    }

    const project = await Project.findById(body.projectId).select(
      "owner members"
    );

    if (!project || !isProjectMember(project, user._id)) {
      return NextResponse.json(
        { success: false, message: "Project not found" },
        { status: 404 }
      );
    }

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

    const description =
      typeof body.description === "string"
        ? body.description.trim()
        : "";

    if (description.length > 4000) {
      return NextResponse.json(
        {
          success: false,
          message: "Description cannot exceed 4000 characters",
        },
        { status: 400 }
      );
    }

    const status =
      typeof body.status === "string" ? body.status : "todo";

    if (
      !TASK_STATUSES.includes(
        status as (typeof TASK_STATUSES)[number]
      )
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid task status" },
        { status: 400 }
      );
    }

    const priority =
      typeof body.priority === "string" ? body.priority : "medium";

    if (
      !TASK_PRIORITIES.includes(
        priority as (typeof TASK_PRIORITIES)[number]
      )
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid task priority" },
        { status: 400 }
      );
    }

    let assigneeId: string | null = null;

    if (body.assigneeId !== undefined && body.assigneeId !== null) {
      if (
        typeof body.assigneeId !== "string" ||
        !mongoose.isValidObjectId(body.assigneeId)
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid assignee id" },
          { status: 400 }
        );
      }

      if (!isProjectMember(project, new mongoose.Types.ObjectId(body.assigneeId))) {
        return NextResponse.json(
          {
            success: false,
            message: "Assignee must be a project member",
          },
          { status: 400 }
        );
      }

      assigneeId = body.assigneeId;
    }

    let dueDate: Date | null = null;

    if (body.dueDate !== undefined && body.dueDate !== null && body.dueDate !== "") {
      if (typeof body.dueDate !== "string") {
        return NextResponse.json(
          { success: false, message: "Invalid due date" },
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

    let position: number;

    if (body.position === undefined) {
      const lastTask = (await Task.findOne({
        project: project._id,
        status,
      })
        .sort({ position: -1 })
        .select("position")
        .lean()) as { position: number } | null;

      position = (lastTask?.position ?? -1) + 1;
    } else if (
      typeof body.position === "number" &&
      Number.isFinite(body.position) &&
      body.position >= 0
    ) {
      position = body.position;
    } else {
      return NextResponse.json(
        {
          success: false,
          message: "Position must be a non-negative number",
        },
        { status: 400 }
      );
    }

    const task = await Task.create({
      title: body.title.trim(),
      description,
      status,
      priority,
      project: project._id,
      createdBy: user._id,
      assignee: assigneeId,
      dueDate,
      position,
      completedAt: status === "done" ? new Date() : null,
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
    const response = authErrorResponse(error);

    if (response) {
      return response;
    }

    console.log(error);

    return NextResponse.json(
      { success: false, message: "Failed to create task" },
      { status: 500 }
    );
  }
}
