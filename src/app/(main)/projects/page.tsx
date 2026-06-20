import { ProjectsView } from "@/components/projects/projects-view";

type ProjectsPageProps = {
  searchParams: Promise<{ new?: string }>;
};

export default async function ProjectsPage({ searchParams }: ProjectsPageProps) {
  const params = await searchParams;

  return <ProjectsView initialCreateOpen={params.new === "1"} />;
}
