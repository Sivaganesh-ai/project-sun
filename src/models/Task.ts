import mongoose, { Schema, models } from "mongoose";

export const TASK_STATUSES = [
  "todo",
  "in-progress",
  "review",
  "done",
] as const;

export const TASK_PRIORITIES = ["low", "medium", "high"] as const;

const TaskSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, "Task title is required"],
      trim: true,
      maxlength: [160, "Task title cannot exceed 160 characters"],
    },

    description: {
      type: String,
      trim: true,
      maxlength: [4000, "Description cannot exceed 4000 characters"],
      default: "",
    },

    status: {
      type: String,
      enum: TASK_STATUSES,
      default: "todo",
    },

    priority: {
      type: String,
      enum: TASK_PRIORITIES,
      default: "medium",
    },

    project: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    assignee: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    dueDate: {
      type: Date,
      default: null,
    },

    position: {
      type: Number,
      min: 0,
      default: 0,
    },

    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

TaskSchema.index({ project: 1, status: 1, position: 1 });
TaskSchema.index({ assignee: 1, status: 1, dueDate: 1 });
TaskSchema.index({ createdBy: 1, createdAt: -1 });

const Task = models.Task || mongoose.model("Task", TaskSchema);

export default Task;
