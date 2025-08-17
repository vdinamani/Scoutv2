"use client";

import { SearchResultItem } from "@/types";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface SearchResultsProps {
  results: SearchResultItem[];
  isLoading: boolean;
}

export function SearchResults({ results, isLoading }: SearchResultsProps) {
  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (results.length === 0) {
    return <div>No results found.</div>;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Company Name</TableHead>
          <TableHead>Contact Person</TableHead>
          <TableHead>Email</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {results.map((result, index) => (
          <TableRow key={index}>
            <TableCell>{result.company_name}</TableCell>
            <TableCell>{result.contact_person}</TableCell>
            <TableCell>{result.email}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}