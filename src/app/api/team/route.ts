import { NextResponse } from "next/server";

import { connectDB } from "@/lib/db";
import User from "@/models/User";
import Project from "@/models/Project";
import Task from "@/models/Task";

export async function GET() {
  try {
    await connectDB();

    const users = await User.find()
      .select("_id name email role createdAt")
      .lean();

    const members = await Promise.all(
      users.map(async (user) => {
        const projectCount = await Project.countDocuments({
          $or: [
            { owner: user._id },
            { members: user._id },
          ],
        });

        const taskCount = await Task.countDocuments({
          assignee: user._id,
        });

        return {
          _id: String(user._id),
          name: user.name,
          email: user.email,
          role: user.role || "Member",
          projects: projectCount,
          tasks: taskCount,
          status: "Active",
          createdAt: user.createdAt,
        };
      })
    );

    return NextResponse.json({
      success: true,
      members,
    });

  } catch (error) {
    console.error("TEAM_GET_ERROR", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to load team members",
      },
      {
        status: 500,
      }
    );
  }
}