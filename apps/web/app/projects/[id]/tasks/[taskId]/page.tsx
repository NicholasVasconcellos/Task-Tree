import TaskDetail from "@/components/tasks/TaskDetail";

interface ProjectTaskPageProps {
  params: Promise<{ id: string; taskId: string }>;
}

export default async function ProjectTaskPage({
  params,
}: ProjectTaskPageProps) {
  const { taskId } = await params;
  return <TaskDetail taskId={taskId} />;
}
