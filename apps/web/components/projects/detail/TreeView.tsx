"use client";

import { useState, useMemo, useCallback } from "react";
import type { Task } from "@task-tree/shared";

interface TreeViewProps {
  tasks: Task[];
}

interface TreeNodeData {
  task: Task;
  children: TreeNodeData[];
}

function buildTree(tasks: Task[], rootId: string | null): TreeNodeData[] {
  return tasks
    .filter((t) => t.parent_id === rootId)
    .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
    .map((task) => ({
      task,
      children: buildTree(tasks, task.id),
    }));
}

function TreeNode({
  node,
  depth,
  onSelectNode,
}: {
  node: TreeNodeData;
  depth: number;
  onSelectNode: (id: string) => void;
}) {
  const [expanded, setExpanded] = useState(true);
  const hasChildren = node.children.length > 0;

  return (
    <div className="flex flex-col items-center">
      <button
        onClick={() => onSelectNode(node.task.id)}
        className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm shadow-sm hover:border-blue-400 hover:shadow-md transition-all max-w-[200px] truncate"
        title={node.task.title}
      >
        {node.task.title}
      </button>

      {hasChildren && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="mt-1 text-xs text-gray-400 hover:text-gray-600"
        >
          {expanded ? "▾" : "▸"} {node.children.length}
        </button>
      )}

      {hasChildren && expanded && (
        <>
          <div className="w-px h-4 bg-gray-300" />
          <div className="flex gap-6">
            {node.children.map((child, i) => (
              <div key={child.task.id} className="flex flex-col items-center">
                <div className="w-px h-4 bg-gray-300" />
                <TreeNode
                  node={child}
                  depth={depth + 1}
                  onSelectNode={onSelectNode}
                />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function TreeView({ tasks }: TreeViewProps) {
  const [currentRoot, setCurrentRoot] = useState<string | null>(null);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  const tree = useMemo(
    () => buildTree(tasks, currentRoot),
    [tasks, currentRoot],
  );

  const rootTask = useMemo(
    () => (currentRoot ? tasks.find((t) => t.id === currentRoot) : null),
    [tasks, currentRoot],
  );

  const handleSelectNode = useCallback(
    (id: string) => {
      setSelectedNode(id);
      const node = tasks.find((t) => t.id === id);
      if (node && tasks.some((t) => t.parent_id === id)) {
        setCurrentRoot(id);
      }
    },
    [tasks],
  );

  return (
    <div className="space-y-4">
      {currentRoot && (
        <button
          onClick={() => {
            setCurrentRoot(rootTask?.parent_id ?? null);
            setSelectedNode(null);
          }}
          className="text-sm text-blue-600 hover:underline"
        >
          ← Back to parent
        </button>
      )}

      {tree.length === 0 ? (
        <p className="text-sm text-gray-500">No tasks to display.</p>
      ) : (
        <div className="flex flex-wrap justify-center gap-8 overflow-auto p-4">
          {tree.map((node) => (
            <TreeNode
              key={node.task.id}
              node={node}
              depth={0}
              onSelectNode={handleSelectNode}
            />
          ))}
        </div>
      )}
    </div>
  );
}
