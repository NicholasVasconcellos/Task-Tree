import { getSupabase } from "./supabase";
import type { Idea } from "../types/idea";
import type { Project } from "../types/project";
import type { Task } from "../types/task";

// --- Filter / Condition types ---

export type FilterOperator =
  | "equals"
  | "not_equals"
  | "contains"
  | "greater_than"
  | "less_than"
  | "is_empty"
  | "is_not_empty"
  | "between";

export type FilterLogic = "AND" | "OR";

export interface FilterCondition {
  field: string;
  operator: FilterOperator;
  value: string;
  valueTo?: string; // for "between" operator
  objectType?: string;
}

export interface SavedFilter {
  id: string;
  name: string;
  conditions: FilterCondition[];
  logic: FilterLogic;
}

export interface SearchResult {
  id: string;
  title: string;
  objectType: "idea" | "project" | "task";
  snippet?: string;
}

export interface SearchResponse {
  ideas: Idea[];
  projects: Project[];
  tasks: Task[];
}

// --- Search function ---

export async function searchAll(
  query: string,
  limit = 20,
  offset = 0,
): Promise<SearchResponse> {
  const supabase = getSupabase();
  const pattern = `%${query}%`;

  const [ideasRes, projectsRes, tasksRes] = await Promise.all([
    supabase
      .from("ideas")
      .select("*")
      .or(`title.ilike.${pattern},body.ilike.${pattern}`)
      .range(offset, offset + limit - 1)
      .order("created_at", { ascending: false }),
    supabase
      .from("projects")
      .select("*")
      .or(
        `name.ilike.${pattern},description.ilike.${pattern},goal.ilike.${pattern}`,
      )
      .range(offset, offset + limit - 1)
      .order("created_at", { ascending: false }),
    supabase
      .from("tasks")
      .select("*")
      .or(`title.ilike.${pattern},description.ilike.${pattern}`)
      .range(offset, offset + limit - 1)
      .order("created_at", { ascending: false }),
  ]);

  return {
    ideas: (ideasRes.data as Idea[]) ?? [],
    projects: (projectsRes.data as Project[]) ?? [],
    tasks: (tasksRes.data as Task[]) ?? [],
  };
}

// --- Filter builder ---

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SupabaseQuery = any;

export function applyFilter(
  conditions: FilterCondition[],
  logic: FilterLogic,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
): { table: string; filterFn: (query: SupabaseQuery) => SupabaseQuery }[] {
  const tables = ["ideas", "projects", "tasks"];

  return tables.map((table) => ({
    table,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    filterFn: (query: SupabaseQuery) => {
      let q = query;
      for (const condition of conditions) {
        if (condition.objectType && condition.objectType !== table) continue;
        q = applyCondition(q, condition, logic);
      }
      return q;
    },
  }));
}

function applyCondition(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  query: SupabaseQuery,
  condition: FilterCondition,
  _logic: FilterLogic,
) {
  const { field, operator, value } = condition;

  switch (operator) {
    case "equals":
      return query.eq(field, value);
    case "not_equals":
      return query.neq(field, value);
    case "contains":
      return query.ilike(field, `%${value}%`);
    case "greater_than":
      return query.gt(field, value);
    case "less_than":
      return query.lt(field, value);
    case "is_empty":
      return query.is(field, null);
    case "is_not_empty":
      return query.not(field, "is", null);
    case "between":
      return query.gte(field, value).lte(field, condition.valueTo ?? value);
    default:
      return query;
  }
}

export async function executeFilter(
  conditions: FilterCondition[],
  logic: FilterLogic,
  limit = 20,
  offset = 0,
): Promise<SearchResponse> {
  const supabase = getSupabase();
  const filters = applyFilter(conditions, logic);

  const results = await Promise.all(
    filters.map(({ table, filterFn }) => {
      let q = supabase.from(table).select("*");
      q = filterFn(q);
      return q
        .range(offset, offset + limit - 1)
        .order("created_at", { ascending: false });
    }),
  );

  return {
    ideas: (results[0].data as Idea[]) ?? [],
    projects: (results[1].data as Project[]) ?? [],
    tasks: (results[2].data as Task[]) ?? [],
  };
}
