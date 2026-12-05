import { Suspense } from "react";
import { GenreTiles } from "@/components/genre-tiles";
import { SearchField } from "@/components/search-field";
import { SearchResults } from "@/components/search-results";

export const metadata = { title: "Search" };

export default function SearchPage() {
  return (
    <div className="pt-4">
      <h1 className="font-display text-h1 font-extrabold">Search</h1>

      <div className="mt-4 tab:hidden">
        <Suspense
          fallback={<div className="h-11 rounded-full border border-line" />}
        >
          <SearchField />
        </Suspense>
      </div>

      <div className="mt-6">
        <Suspense fallback={null}>
          <SearchResults>
            <Suspense fallback={null}>
              <GenreTiles />
            </Suspense>
          </SearchResults>
        </Suspense>
      </div>
    </div>
  );
}
