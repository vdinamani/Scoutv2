"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface SearchFormProps {
  onSearch: (industry: string, companySize: string, location: string) => void;
  isLoading: boolean;
}

export function SearchForm({ onSearch, isLoading }: SearchFormProps) {
  const [industry, setIndustry] = useState("");
  const [companySize, setCompanySize] = useState("");
  const [location, setLocation] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (industry && companySize && location) {
      onSearch(industry, companySize, location);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-4 mb-4">
      <Select onValueChange={setIndustry} value={industry}>
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="Industry" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="tech">Technology</SelectItem>
          <SelectItem value="finance">Finance</SelectItem>
          <SelectItem value="healthcare">Healthcare</SelectItem>
        </SelectContent>
      </Select>
      <Select onValueChange={setCompanySize} value={companySize}>
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="Company Size" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="1-10">1-10 employees</SelectItem>
          <SelectItem value="11-50">11-50 employees</SelectItem>
          <SelectItem value="51-200">51-200 employees</SelectItem>
        </SelectContent>
      </Select>
      <Select onValueChange={setLocation} value={location}>
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="Location" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="sf">San Francisco</SelectItem>
          <SelectItem value="ny">New York</SelectItem>
          <SelectItem value="london">London</SelectItem>
        </SelectContent>
      </Select>
      <Button type="submit" disabled={isLoading || !industry || !companySize || !location}>
        {isLoading ? "Searching..." : "Search Now"}
      </Button>
    </form>
  );
}