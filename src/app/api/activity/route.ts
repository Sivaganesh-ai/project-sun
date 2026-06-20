import { NextResponse } from "next/server";

import { connectDB } from "@/lib/db";
import { getAuthPayload } from "@/lib/auth";
import Activity from "@/models/Activity";

export async function GET() {
  try {
    await connectDB();

    const user = await getAuthPayload();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized",
        },
        { status: 401 }
      );
    }


    const activities = await Activity.find()
      .populate("user", "name email")
      .populate("project", "name")
      .populate("task", "title")
      .sort({ createdAt: -1 })
      .limit(20);


    return NextResponse.json({
      success: true,
      activities,
    });

  } catch {

    return NextResponse.json(
      {
        success: false,
        message: "Failed to load activities",
      },
      {
        status: 500,
      }
    );

  }
}