export type UserSummary = {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
};

export type ProjectStatus =
  | "planning"
  | "active"
  | "completed"
  | "archived";

export type ProjectPriority = "low" | "medium" | "high";

export type ProjectData = {
  _id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  owner: UserSummary;
  members: UserSummary[];
  dueDate: string | null;
  progress: number;
  createdAt: string;
  updatedAt: string;
};

export type TaskStatus = "todo" | "in-progress" | "review" | "done";
export type TaskPriority = "low" | "medium" | "high";

export type TaskData = {
  _id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  project: string | Pick<ProjectData, "_id" | "name" | "status" | "priority">;
  createdBy: UserSummary;
  assignee: UserSummary | null;
  dueDate: string | null;
  position: number;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
};
