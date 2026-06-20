export const runtime = "nodejs";

import mongoose from "mongoose";
import { NextResponse } from "next/server";

import {
  isApiAuthError,
  requireApiUser,
} from "@/lib/api-auth";

import {
  isProjectOwner,
} from "@/lib/project-access";

import Project from "@/models/Project";
import User from "@/models/User";
import Activity from "@/models/Activity";


type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};


type AddMemberBody = {
  email?: string;
};


export async function POST(
  request: Request,
  context: RouteContext
) {
  try {

    const currentUser = await requireApiUser();

    const { id } = await context.params;


    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        {
          success:false,
          message:"Invalid project id",
        },
        {
          status:400,
        }
      );
    }


    const body =
      (await request.json()) as AddMemberBody;


    const email =
      body.email?.trim().toLowerCase();


    if (!email) {
      return NextResponse.json(
        {
          success:false,
          message:"Email is required",
        },
        {
          status:400,
        }
      );
    }



    const project =
      await Project.findById(id);


    if (!project) {
      return NextResponse.json(
        {
          success:false,
          message:"Project not found",
        },
        {
          status:404,
        }
      );
    }



    if (
      !isProjectOwner(
        project,
        currentUser._id
      )
    ) {
      return NextResponse.json(
        {
          success:false,
          message:
          "Only project owner can invite members",
        },
        {
          status:403,
        }
      );
    }



    const member =
      await User.findOne({
        email,
      });


    if (!member) {
      return NextResponse.json(
        {
          success:false,
          message:
          "User not found",
        },
        {
          status:404,
        }
      );
    }



    const alreadyMember =
      project.members.some(
        (item: mongoose.Types.ObjectId) =>
          item.toString() ===
          member._id.toString()
      );


    if (alreadyMember) {
      return NextResponse.json(
        {
          success:false,
          message:
          "User already added",
        },
        {
          status:400,
        }
      );
    }



    project.members.push(member._id);

    await project.save();



    await Activity.create({
      user: currentUser._id,
      project: project._id,
      action:"member_added",
      message:`Added ${member.name} to project "${project.name}"`,
    });



    await project.populate(
      "owner",
      "name email avatar"
    );

    await project.populate(
      "members",
      "name email avatar"
    );



    return NextResponse.json({

      success:true,

      message:
      "Member added successfully",

      project,

    });


  } catch(error) {


    if (isApiAuthError(error)) {

      return NextResponse.json(
        {
          success:false,
          message:error.message,
        },
        {
          status:error.status,
        }
      );

    }


    console.log(error);


    return NextResponse.json(
      {
        success:false,
        message:
        "Failed to add member",
      },
      {
        status:500,
      }
    );

  }
}