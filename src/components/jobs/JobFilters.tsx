import { motion } from "@/lib/motion";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, X } from "lucide-react";
import { FilterOption } from "@/types/job";
import { employmentTypes } from "@/data/jobs";

interface JobFiltersProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedFilter: FilterOption;
  onFilterChange: (filter: FilterOption) => void;
}

export function JobFilters({
  searchQuery,
  onSearchChange,
  selectedFilter,
  onFilterChange,
}: JobFiltersProps) {
  return (
    <motion.div className="space-y-4 mb-8">
      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search by job title..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10 pr-10 h-12 rounded-full border-[#E3E8EF] dark:border-[rgba(255,255,255,0.08)] bg-[#F6F9FD] dark:bg-[rgba(255,255,255,0.04)]"
        />
        {searchQuery && (
          <button
            onClick={() => onSearchChange("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Employment Type Filters */}
      <div>
        <p className="text-sm font-bold text-foreground mb-3">
          Filter by type
        </p>
        <Tabs value={selectedFilter} onValueChange={(value) => onFilterChange(value as FilterOption)}>
          <TabsList className="flex flex-wrap justify-start gap-2 bg-transparent h-auto p-0">
            {employmentTypes.map((type) => (
              <TabsTrigger
                key={type.value}
                value={type.value}
                className="text-sm px-4 py-2 rounded-full border border-[#E3E8EF] dark:border-[rgba(255,255,255,0.08)] bg-[#FFFFFF] dark:bg-[#1B1F25] font-semibold text-[#0F2A4F] dark:text-white hover:border-primary/50 data-[state=active]:border-primary data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-none transition-colors duration-200"
              >
                {type.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>
    </motion.div>
  );
}
