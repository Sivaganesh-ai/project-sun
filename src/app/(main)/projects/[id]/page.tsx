import { ProjectKanbanView } from "@/components/projects/project-kanban-view";

type ProjectDetailsPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProjectDetailsPage({ params }: ProjectDetailsPageProps) {
  const { id } = await params;

  return <ProjectKanbanView projectId={id} />;
}
