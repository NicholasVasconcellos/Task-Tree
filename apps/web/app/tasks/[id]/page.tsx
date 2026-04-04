import TaskDetail from "@/components/tasks/TaskDetail";

interface StandaloneTaskPageProps {
  params: Promise<{ id: string }>;
}

export default async function StandaloneTaskPage({
  params,
}: StandaloneTaskPageProps) {
  const { id } = await params;
  return <TaskDetail taskId={id} />;
}
