import { redirect } from 'next/navigation';

interface ProjectTaskPageProps {
  params: Promise<{ id: string; taskId: string }>;
}

// Task detail is now an overlay on /tasks — redirect to it
export default async function ProjectTaskPage({ params }: ProjectTaskPageProps) {
  const { taskId } = await params;
  redirect('/tasks?task=' + taskId);
}
