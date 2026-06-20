import Project from "@/models/Project";

type ProjectAccessShape = {
  owner: { toString(): string };
  members: Array<{ toString(): string }>;
};

export async function findProjectForUser(
  projectId: string,
  userId: { toString(): string }
) {
  return Project.findOne({
    _id: projectId,
    $or: [{ owner: userId }, { members: userId }],
  });
}

export function isProjectOwner(
  project: ProjectAccessShape,
  userId: { toString(): string }
) {
  return project.owner.toString() === userId.toString();
}

export function isProjectMember(
  project: ProjectAccessShape,
  userId: { toString(): string }
) {
  const id = userId.toString();

  return (
    project.owner.toString() === id ||
    project.members.some((member) => member.toString() === id)
  );
}
