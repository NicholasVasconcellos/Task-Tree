export default function ProjectDetailPage({
  params,
}: {
  params: { id: string };
}) {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Project Detail</h1>
      <p className="mt-2 text-gray-500">
        Project ID: {params.id}
      </p>
    </div>
  );
}
