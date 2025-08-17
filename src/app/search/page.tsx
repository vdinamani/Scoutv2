"use client";

import { useState } from "react";
import { SearchForm } from "@/components/search/SearchForm";
import { SearchResults } from "@/components/search/SearchResults";
import { SearchResultItem } from "@/types";

export default function SearchPage() {
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = async (industry: string, companySize: string, location: string) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/v1/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ industry, company_size: companySize, location }),
      });
      if (!response.ok) {
        throw new Error("Search failed");
      }
      const data = await response.json();
      setResults(data.results);
    } catch (error) {
      console.error(error);
      // Here you could add some user-facing error handling, like a toast notification.
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Search for New Leads</h1>
      <SearchForm onSearch={handleSearch} isLoading={isLoading} />
      <SearchResults results={results} isLoading={isLoading} />
    </div>
  );
}