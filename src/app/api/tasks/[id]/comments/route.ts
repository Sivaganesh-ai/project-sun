export const runtime = "nodejs";

import mongoose from "mongoose";
import { NextResponse } from "next/server";

import {
  isApiAuthError,
  requireApiUser,
} from "@/lib/api-auth";

import {
  isProjectMember,
} from "@/lib/project-access";

import Task from "@/models/Task";
import Project from "@/models/Project";
import Comment from "@/models/Comment";
import Activity from "@/models/Activity";


type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};


type CreateCommentBody = {
  message?: string;
};



export async function GET(
  _request: Request,
  context: RouteContext
) {

  try {

    const user =
      await requireApiUser();


    const { id } =
      await context.params;


    if (!mongoose.isValidObjectId(id)) {

      return NextResponse.json(
        {
          success:false,
          message:"Invalid task id",
        },
        {
          status:400,
        }
      );

    }


    const task =
      await Task.findById(id);


    if (!task) {

      return NextResponse.json(
        {
          success:false,
          message:"Task not found",
        },
        {
          status:404,
        }
      );

    }


    const project =
      await Project.findById(
        task.project
      );


    if (
      !project ||
      !isProjectMember(
        project,
        user._id
      )
    ) {

      return NextResponse.json(
        {
          success:false,
          message:"Access denied",
        },
        {
          status:403,
        }
      );

    }



    const comments =
      await Comment.find({
        task:id,
      })
      .sort({
        createdAt:-1,
      })
      .populate(
        "user",
        "name email avatar"
      );



    return NextResponse.json({

      success:true,

      comments,

    });


  } catch(error) {


    if(isApiAuthError(error)) {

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
        message:"Failed to fetch comments",
      },
      {
        status:500,
      }
    );

  }

}




export async function POST(
  request:Request,
  context:RouteContext
){

  try {


    const user =
      await requireApiUser();


    const { id } =
      await context.params;


    const body =
      (await request.json()) as CreateCommentBody;


    const message =
      body.message?.trim();



    if(!message){

      return NextResponse.json(
        {
          success:false,
          message:"Comment is required",
        },
        {
          status:400,
        }
      );

    }


    const task =
      await Task.findById(id);


    if(!task){

      return NextResponse.json(
        {
          success:false,
          message:"Task not found",
        },
        {
          status:404,
        }
      );

    }



    const project =
      await Project.findById(
        task.project
      );



    if(
      !project ||
      !isProjectMember(
        project,
        user._id
      )
    ){

      return NextResponse.json(
        {
          success:false,
          message:"Access denied",
        },
        {
          status:403,
        }
      );

    }



    const comment =
      await Comment.create({

        task:task._id,

        project:project._id,

        user:user._id,

        message,

      });



    await Activity.create({

      user:user._id,

      project:project._id,

      task:task._id,

      action:"comment_added",

      message:
      `Commented on task "${task.title}"`,

    });



    await comment.populate(
      "user",
      "name email avatar"
    );



    return NextResponse.json({

      success:true,

      message:"Comment added",

      comment,

    });


  } catch(error){


    if(isApiAuthError(error)){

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
        message:"Failed to add comment",
      },
      {
        status:500,
      }
    );


  }

}