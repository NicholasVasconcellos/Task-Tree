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
      <p className="text-ink-dim text-sm py-8 text-center">
        No ideas yet. Use the Quick Capture button to add one.
      </p>
    );
  }

  return (
    <div className="bg-paper rounded-lg border border-rule divide-y divide-rule">
      {ideas.map((idea) => (
        <IdeaRow key={idea.id} idea={idea} onMutate={onMutate} />
      ))}
    </div>
  );
}
