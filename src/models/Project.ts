import mongoose, { Schema, models } from "mongoose";

export const PROJECT_STATUSES = [
  "planning",
  "active",
  "completed",
  "archived",
] as const;

export const PROJECT_PRIORITIES = ["low", "medium", "high"] as const;

const ProjectSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Project name is required"],
      trim: true,
      maxlength: [120, "Project name cannot exceed 120 characters"],
    },

    description: {
      type: String,
      trim: true,
      maxlength: [2000, "Description cannot exceed 2000 characters"],
      default: "",
    },

    status: {
      type: String,
      enum: PROJECT_STATUSES,
      default: "planning",
    },

    priority: {
      type: String,
      enum: PROJECT_PRIORITIES,
      default: "medium",
    },

    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    members: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    dueDate: {
      type: Date,
      default: null,
    },

    progress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

ProjectSchema.index({ owner: 1, status: 1, updatedAt: -1 });
ProjectSchema.index({ members: 1, status: 1 });
ProjectSchema.index({ dueDate: 1 });

const Project =
  models.Project || mongoose.model("Project", ProjectSchema);

export default Project;
