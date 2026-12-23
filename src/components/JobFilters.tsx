import { Search, X } from "lucide-react";

const POPULAR_STACKS = [
  "TypeScript",
  "React",
  "Node.js",
  "Python",
  "Go",
  "PostgreSQL",
  "AWS",
  "Kubernetes",
];

export interface FilterState {
  search: string;
  selectedTech: string[];
  remoteOnly: boolean;
  salaryOnly: boolean;
}

interface JobFiltersProps {
  filters: FilterState;
  onChange: (next: FilterState) => void;
}

export function JobFilters({ filters, onChange }: JobFiltersProps) {
  const toggleTech = (tech: string) => {
    const exists = filters.selectedTech.includes(tech);
    const updated = exists
      ? filters.selectedTech.filter((t) => t !== tech)
      : [...filters.selectedTech, tech];
    onChange({ ...filters, selectedTech: updated });
  };

  const resetFilters = () =>
    onChange({
      search: "",
      selectedTech: [],
      remoteOnly: false,
      salaryOnly: false,
    });

  const hasActiveFilters =
    filters.search ||
    filters.selectedTech.length > 0 ||
    filters.remoteOnly ||
    filters.salaryOnly;

  return (
    <div className="filters-panel">
      <div className="search-row">
        <label className="search-box">
          <Search aria-hidden="true" size={16} />
          <input
            aria-label="Search role title"
            placeholder="Search role title..."
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
          />
        </label>
      </div>

      <div className="filter-bottom">
        <div aria-label="Tech stack filters" className="skill-filters">
          {POPULAR_STACKS.map((tech) => {
            const active = filters.selectedTech.includes(tech);
            return (
              <button
                aria-pressed={active}
                className={active ? "skill-pill selected" : "skill-pill"}
                key={tech}
                onClick={() => toggleTech(tech)}
                type="button"
              >
                {tech}
              </button>
            );
          })}
        </div>
        <label className="salary-toggle">
          <input
            checked={filters.remoteOnly}
            onChange={(e) => onChange({ ...filters, remoteOnly: e.target.checked })}
            type="checkbox"
          />
          <span aria-hidden="true" className="toggle-track"><span /></span>
          Remote only
        </label>
        <label className="salary-toggle">
          <input
            checked={filters.salaryOnly}
            onChange={(e) => onChange({ ...filters, salaryOnly: e.target.checked })}
            type="checkbox"
          />
          <span aria-hidden="true" className="toggle-track"><span /></span>
          Salary disclosed
        </label>
        {hasActiveFilters && (
          <button
            className="text-link"
            onClick={resetFilters}
            type="button"
          >
            <X size={14} /> Clear
          </button>
        )}
      </div>
    </div>
  );
}
