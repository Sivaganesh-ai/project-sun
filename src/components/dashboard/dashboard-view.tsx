"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  CheckCircle2,
  Clock,
  FolderKanban,
  Plus,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { CreateProjectDialog } from "@/components/projects/create-project-dialog";
import type { ProjectData } from "@/types/project";

type Stats = {
  totalProjects: number;
  completedTasks: number;
  pendingTasks: number;
  upcomingDeadlines: number;
};

type Task = {
  _id: string;
  title: string;
  priority: string;
  project: {
    name: string;
  };
};

type ActivityData = {
  _id: string;
  message: string;
  action: string;
  createdAt: string;
  user: {
    name: string;
  };
  project?: {
    name: string;
  };
  task?: {
    title: string;
  } | null;
};

type DashboardResponse = {
  success: boolean;
  stats: Stats;
  myTasks: Task[];
};

type ActivityResponse = {
  success: boolean;
  activities: ActivityData[];
};

export function DashboardView() {
  const router = useRouter();

  const [stats, setStats] = useState<Stats>();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activities, setActivities] = useState<ActivityData[]>([]);
  const [createOpen, setCreateOpen] = useState(false);

  useEffect(() => {
    async function loadDashboard() {
      const [dashboardResponse, activityResponse] =
        await Promise.all([
          fetch("/api/dashboard/stats"),
          fetch("/api/activity"),
        ]);

      const dashboardData =
        (await dashboardResponse.json()) as DashboardResponse;

      const activityData =
        (await activityResponse.json()) as ActivityResponse;


      if (dashboardData.success) {
        setStats(dashboardData.stats);
        setTasks(dashboardData.myTasks || []);
      }


      if (activityData.success) {
        setActivities(activityData.activities);
      }
    }

    void loadDashboard();
  }, []);


  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-8">

      {/* HEADER */}

      <div className="flex items-start justify-between">

        <div>
          <h1 className="text-4xl font-semibold text-[#f4f2f8]">
            Dashboard Overview
          </h1>

          <p className="mt-2 text-[#aaa7b6]">
            Welcome back. Here&apos;s what&apos;s happening today.
          </p>
        </div>


        <Button
          onClick={() => setCreateOpen(true)}
          className="h-12 bg-[#aaa6ff] px-6 text-[#11105b] hover:bg-[#c2bfff]"
        >
          <Plus className="size-5" />
          New Project
        </Button>

      </div>


      {/* STATS */}

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">

        <Stat
          title="Total Projects"
          value={stats?.totalProjects ?? 0}
          icon={<FolderKanban />}
        />

        <Stat
          title="Completed Tasks"
          value={stats?.completedTasks ?? 0}
          icon={<CheckCircle2 />}
        />

        <Stat
          title="Pending Tasks"
          value={stats?.pendingTasks ?? 0}
          icon={<Clock />}
        />

        <Stat
          title="Upcoming Deadlines"
          value={stats?.upcomingDeadlines ?? 0}
          icon={<Calendar />}
        />

      </div>



      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">

        <div className="space-y-6">


          <Card title="Project Progress">

            <div className="flex h-64 items-center justify-center text-[#858290]">
              Analytics coming soon
            </div>

          </Card>



          <Card title="Recent Activity">

            <div className="space-y-4">

              {activities.length ? (

                activities.map((activity) => (

                  <div
                    key={activity._id}
                    className="
                    rounded-xl
                    border
                    border-[#4d4b5c]
                    bg-[#242329]
                    p-4
                    transition
                    hover:border-[#7873a0]
                    hover:bg-[#2c2a32]
                    "
                  >

                    <p className="text-sm text-[#f4f2f8]">
                      {activity.message}
                    </p>


                    <div className="mt-3 flex justify-between text-xs text-[#aaa7b6]">

                      <span>
                        by {activity.user.name}
                      </span>


                      <span>
                        {new Date(
                          activity.createdAt
                        ).toLocaleDateString()}
                      </span>

                    </div>


                  </div>

                ))

              ) : (

                <p className="text-sm text-[#aaa7b6]">
                  No recent activity yet.
                </p>

              )}

            </div>

          </Card>


        </div>



        <Card title="My Tasks">

          <div className="space-y-4">

            {tasks.map((task) => (

              <div
                key={task._id}
                className="
                rounded-xl
                border
                border-[#4d4b5c]
                bg-[#242329]
                p-4
                transition
                hover:border-[#7873a0]
                hover:bg-[#2c2a32]
                "
              >

                <div className="flex justify-between">

                  <h3 className="font-medium text-white">
                    {task.title}
                  </h3>


                  <span className="text-xs uppercase text-[#aaa6ff]">
                    {task.priority}
                  </span>

                </div>


                <p className="mt-3 text-sm text-[#aaa7b6]">
                  {task.project.name}
                </p>


              </div>

            ))}

          </div>

        </Card>


      </div>



      <CreateProjectDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreated={(project: ProjectData) => {
          setCreateOpen(false);
          router.push(`/projects/${project._id}`);
        }}
      />


    </div>
  );
}




function Stat({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
}) {

  return (
    <div className="
    group rounded-2xl border border-[#4d4b5c]
    bg-[#1a191d] p-6 transition
    hover:-translate-y-0.5
    hover:border-[#7873a0]
    hover:shadow-xl hover:shadow-black/20
    ">

      <div className="flex items-center justify-between text-[#aaa7b6]">

        <p>{title}</p>

        <div className="
        flex size-11 items-center justify-center
        rounded-xl bg-[#302d59]
        text-[#c9c6ff]
        ">
          {icon}
        </div>

      </div>


      <h2 className="mt-8 text-3xl font-bold text-[#f4f2f8]">
        {value}
      </h2>

    </div>
  );

}




function Card({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {

  return (
    <section className="
    group rounded-2xl border border-[#4d4b5c]
    bg-[#1a191d] p-6 transition
    hover:-translate-y-0.5
    hover:border-[#7873a0]
    hover:shadow-xl hover:shadow-black/20
    ">

      <h2 className="
      mb-6 text-xl font-semibold
      text-[#f4f2f8]
      group-hover:text-[#c9c6ff]
      ">
        {title}
      </h2>

      {children}

    </section>
  );
}