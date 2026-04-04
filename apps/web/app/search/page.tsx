"use client";

import { Suspense, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import GlobalSearch from "../../components/search/GlobalSearch";
import SearchResults from "../../components/search/SearchResults";
import QueryBuilder from "../../components/search/QueryBuilder";
import SavedFilters from "../../components/search/SavedFilters";
import type {
  FilterCondition,
  FilterLogic,
  SearchResponse,
} from "@task-tree/shared/src/lib/search";

function SearchContent() {
  const searchParams = useSearchParams();
  const view = searchParams.get("view") || "search";

  const [results, setResults] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [conditions, setConditions] = useState<FilterCondition[]>([]);
  const [logic, setLogic] = useState<FilterLogic>("AND");

  const handleResults = useCallback((r: SearchResponse | null) => {
    setResults(r);
  }, []);

  const handleLoading = useCallback((l: boolean) => {
    setLoading(l);
  }, []);

  const handleLoadFilter = useCallback(
    (loadedConditions: FilterCondition[], loadedLogic: FilterLogic) => {
      setConditions(loadedConditions);
      setLogic(loadedLogic);
    },
    [],
  );

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold text-gray-900">Search</h1>

      <div className="mb-6">
        <GlobalSearch onResults={handleResults} onLoading={handleLoading} />
      </div>

      {view === "query" && (
        <div className="mb-6 space-y-4">
          <QueryBuilder
            onResults={handleResults}
            onLoading={handleLoading}
            conditions={conditions}
            setConditions={setConditions}
            logic={logic}
            setLogic={setLogic}
          />
          <SavedFilters
            currentConditions={conditions}
            currentLogic={logic}
            onLoad={handleLoadFilter}
          />
        </div>
      )}

      <SearchResults results={results} loading={loading} />
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SearchContent />
    </Suspense>
  );
}
