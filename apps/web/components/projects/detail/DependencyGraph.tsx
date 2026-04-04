"use client";

import { useMemo } from "react";
import type { Task, TaskDependency } from "@task-tree/shared";

interface DependencyGraphProps {
  tasks: Task[];
  dependencies: TaskDependency[];
}

interface NodePosition {
  x: number;
  y: number;
}

export default function DependencyGraph({
  tasks,
  dependencies,
}: DependencyGraphProps) {
  const { nodes, edges } = useMemo(() => {
    const taskMap = new Map(tasks.map((t) => [t.id, t]));

    // Identify tasks that have dependencies (as source or target)
    const involvedIds = new Set<string>();
    for (const dep of dependencies) {
      involvedIds.add(dep.task_id);
      involvedIds.add(dep.blocked_by_task_id);
    }

    const involved = tasks.filter((t) => involvedIds.has(t.id));
    if (involved.length === 0 && dependencies.length === 0) {
      return {
        nodes: [] as (Task & NodePosition)[],
        edges: [] as { from: NodePosition; to: NodePosition; key: string }[],
      };
    }

    // Layout: simple grid
    const NODE_W = 180;
    const NODE_H = 60;
    const GAP_X = 60;
    const GAP_Y = 40;
    const COLS = Math.max(Math.ceil(Math.sqrt(involved.length)), 1);

    const positionedNodes = involved.map((task, i) => ({
      ...task,
      x: (i % COLS) * (NODE_W + GAP_X) + 20,
      y: Math.floor(i / COLS) * (NODE_H + GAP_Y) + 20,
    }));

    const posMap = new Map(positionedNodes.map((n) => [n.id, n]));

    const edgeList = dependencies
      .filter((d) => posMap.has(d.blocked_by_task_id) && posMap.has(d.task_id))
      .map((d) => {
        const from = posMap.get(d.blocked_by_task_id)!;
        const to = posMap.get(d.task_id)!;
        return {
          from: { x: from.x + NODE_W / 2, y: from.y + NODE_H },
          to: { x: to.x + NODE_W / 2, y: to.y },
          key: `${d.blocked_by_task_id}-${d.task_id}`,
        };
      });

    return { nodes: positionedNodes, edges: edgeList };
  }, [tasks, dependencies]);

  if (nodes.length === 0) {
    return (
      <p className="text-sm text-gray-500">
        No task dependencies to display. Add blocked_by relationships to see the
        graph.
      </p>
    );
  }

  const svgW = Math.max(...nodes.map((n) => n.x + 200), 400);
  const svgH = Math.max(...nodes.map((n) => n.y + 80), 200);

  return (
    <div className="overflow-auto">
      <svg width={svgW} height={svgH} className="min-w-full">
        <defs>
          <marker
            id="arrow"
            viewBox="0 0 10 10"
            refX="10"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#94a3b8" />
          </marker>
        </defs>

        {/* Edges */}
        {edges.map((edge) => (
          <line
            key={edge.key}
            x1={edge.from.x}
            y1={edge.from.y}
            x2={edge.to.x}
            y2={edge.to.y}
            stroke="#94a3b8"
            strokeWidth={2}
            markerEnd="url(#arrow)"
          />
        ))}

        {/* Nodes */}
        {nodes.map((node) => (
          <g key={node.id}>
            <rect
              x={node.x}
              y={node.y}
              width={180}
              height={50}
              rx={8}
              fill="white"
              stroke={node.status === "blocked" ? "#ef4444" : "#d1d5db"}
              strokeWidth={1.5}
            />
            <text
              x={node.x + 90}
              y={node.y + 20}
              textAnchor="middle"
              className="text-xs font-medium"
              fill="#1f2937"
            >
              {node.title.length > 22
                ? node.title.slice(0, 22) + "…"
                : node.title}
            </text>
            <text
              x={node.x + 90}
              y={node.y + 38}
              textAnchor="middle"
              className="text-[10px]"
              fill="#6b7280"
            >
              {node.status.replace(/_/g, " ")}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
