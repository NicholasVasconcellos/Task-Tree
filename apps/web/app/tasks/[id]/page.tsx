import { redirect } from 'next/navigation';

interface StandaloneTaskPageProps {
  params: Promise<{ id: string }>;
}

// Task detail is now an overlay on /tasks — redirect to it
export default async function StandaloneTaskPage({ params }: StandaloneTaskPageProps) {
  const { id } = await params;
  redirect('/tasks?task=' + id);
}
