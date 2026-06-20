"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Circle,
  Search,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import type {
  TaskData,
  TaskStatus,
} from "@/types/project";

type TasksResponse = {
  success: boolean;
  message?: string;
  tasks?: TaskData[];
};


const statusLabels: Record<TaskStatus, string> = {
  todo: "Todo",
  "in-progress": "In Progress",
  review: "Review",
  done: "Done",
};


const priorityStyle = {
  high: "text-red-300 bg-red-500/10",
  medium: "text-yellow-300 bg-yellow-500/10",
  low: "text-green-300 bg-green-500/10",
};


export function TasksView() {

  const [tasks,setTasks] = useState<TaskData[]>([]);
  const [filter,setFilter] =
    useState<"all" | TaskStatus>("all");

  const [search,setSearch] = useState("");
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState("");



  useEffect(()=>{

    async function loadTasks(){

      try{

        const response =
          await fetch("/api/tasks");


        const data =
          (await response.json()) as TasksResponse;


        if(!response.ok || !data.success){

          setError(
            data.message || "Failed to load tasks"
          );

          return;

        }


        setTasks(data.tasks || []);


      }catch{

        setError(
          "Unable to load tasks"
        );

      }finally{

        setLoading(false);

      }

    }


    void loadTasks();


  },[]);



  const visibleTasks = useMemo(()=>{

    return tasks.filter((task)=>{

      const matchStatus =
        filter === "all" ||
        task.status === filter;


      const matchSearch =
        task.title
        .toLowerCase()
        .includes(search.toLowerCase());


      return matchStatus && matchSearch;

    });


  },[tasks,filter,search]);



  return (

    <div className="mx-auto w-full max-w-[1440px]">


      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">


        <div>

          <h1 className="text-4xl font-semibold text-[#f4f2f8]">

            Tasks

          </h1>


          <p className="mt-2 text-[#aaa7b6]">

            Track your assigned work across all projects.

          </p>

        </div>


      </div>



      <div className="mt-8 flex flex-col gap-4 sm:flex-row">


        <div className="relative max-w-md flex-1">

          <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-[#aaa7b6]" />


          <Input

            value={search}

            onChange={(e)=>
              setSearch(e.target.value)
            }

            placeholder="Search tasks..."

            className="h-11 rounded-full border-[#4d4b5c] bg-[#242329] pl-12 text-white"

          />


        </div>



        <select

          value={filter}

          onChange={(e)=>
            setFilter(
              e.target.value as "all" | TaskStatus
            )
          }

          className="h-11 rounded-full border border-[#4d4b5c] bg-[#242329] px-5 text-white"

        >

          <option value="all">
            All Tasks
          </option>

          <option value="todo">
            Todo
          </option>

          <option value="in-progress">
            In Progress
          </option>

          <option value="review">
            Review
          </option>

          <option value="done">
            Done
          </option>


        </select>


      </div>




      {loading ? (

        <p className="mt-10 text-[#aaa7b6]">

          Loading tasks...

        </p>

      ):null}



      {error ? (

        <p className="mt-10 text-red-300">

          {error}

        </p>

      ):null}




      <div className="mt-8 space-y-4">


        {visibleTasks.map((task)=>(


          <Link

            key={task._id}

            href={`/projects/${
              typeof task.project === "string"
              ? task.project
              : task.project._id
            }`}


            className="group flex items-center justify-between rounded-2xl border border-[#4d4b5c] bg-[#1a191d] p-5 transition hover:-translate-y-0.5 hover:border-[#7873a0] hover:shadow-xl hover:shadow-black/20"

          >


            <div className="flex gap-4">


              <div className="mt-1 text-[#aaa6ff]">

                {
                  task.status==="done"
                  ? <CheckCircle2/>
                  : <Circle/>
                }


              </div>



              <div>


                <h2 className="text-lg font-semibold text-white group-hover:text-[#c9c6ff]">

                  {task.title}

                </h2>



                <p className="mt-1 text-sm text-[#aaa7b6]">

                  {
                    typeof task.project === "string"
                    ? "Project"
                    : task.project.name
                  }

                </p>


              </div>


            </div>




            <div className="flex items-center gap-4">


              <span className={`rounded-md px-3 py-1 text-xs capitalize ${priorityStyle[task.priority]}`}>

                {task.priority}

              </span>



              <span className="text-sm text-[#aaa7b6]">

                {statusLabels[task.status]}

              </span>



            </div>


          </Link>


        ))}


      </div>


    </div>

  );

}