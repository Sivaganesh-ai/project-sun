export const runtime = "nodejs";

import { NextResponse } from "next/server";

import {
  isApiAuthError,
  requireApiUser,
} from "@/lib/api-auth";

import Project from "@/models/Project";
import Task from "@/models/Task";


export async function GET() {
  try {
    const user = await requireApiUser();

    const today = new Date();

    const nextWeek = new Date();
    nextWeek.setDate(today.getDate() + 7);


    const userProjects = await Project.find({
      $or: [
        { owner: user._id },
        { members: user._id },
      ],
    })
      .select("_id")
      .lean();


    const projectIds = userProjects.map(
      (project) => project._id
    );


    const [
      completedTasks,
      pendingTasks,
      upcomingDeadlines,
      myTasks,
    ] = await Promise.all([
      
      Task.countDocuments({
        project: { $in: projectIds },
        status: "done",
      }),


      Task.countDocuments({
        project: { $in: projectIds },
        status: { $ne: "done" },
      }),


      Task.countDocuments({
        project: { $in: projectIds },
        dueDate: {
          $gte: today,
          $lte: nextWeek,
        },
        status: { $ne: "done" },
      }),


      Task.find({
        project: { $in: projectIds },
        $or: [
          { assignee: user._id },
          { createdBy: user._id },
        ],
      })
        .sort({
          dueDate: 1,
          updatedAt: -1,
        })
        .limit(5)
        .populate(
          "project",
          "name"
        )
        .lean(),
    ]);


    return NextResponse.json({
      success: true,

      stats: {
        totalProjects: projectIds.length,
        completedTasks,
        pendingTasks,
        upcomingDeadlines,
      },

      myTasks,
    });


  } catch (error) {

    if (isApiAuthError(error)) {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        {
          status: error.status,
        }
      );
    }


    console.log(error);


    return NextResponse.json(
      {
        success: false,
        message: "Failed to load dashboard stats",
      },
      {
        status: 500,
      }
    );
  }
}