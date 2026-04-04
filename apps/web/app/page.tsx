import { SHARED_VERSION } from "@task-tree/shared";

export default function Home() {
  return (
    <main>
      <h1>Task Tree</h1>
      <p>Shared package version: {SHARED_VERSION}</p>
    </main>
  );
}
