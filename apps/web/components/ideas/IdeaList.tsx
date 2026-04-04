'use client';

import type { Idea } from '@task-tree/shared';
import IdeaRow from './IdeaRow';

interface IdeaListProps {
  ideas: Idea[];
  onMutate: () => void;
}

export default function IdeaList({ ideas, onMutate }: IdeaListProps) {
  if (ideas.length === 0) {
    return (
      <p className="text-gray-500 text-sm py-8 text-center">
        No ideas yet. Use the Quick Capture button to add one.
      </p>
    );
  }

  return (
    <div className="bg-white rounded-lg border divide-y">
      {ideas.map((idea) => (
        <IdeaRow key={idea.id} idea={idea} onMutate={onMutate} />
      ))}
    </div>
  );
}
