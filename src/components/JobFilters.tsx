import { Search, SlidersHorizontal, X } from 'lucide-react'

export type WorkMode = 'any' | 'remote' | 'hybrid' | 'onsite'

export interface JobFilterValues {
  search: string
  mode: WorkMode
  salaryOnly: boolean
  tech: string[]
}

interface JobFiltersProps {
  values: JobFilterValues
  availableTech: string[]
  onChange: (next: JobFilterValues) => void
}

export function JobFilters({ values, availableTech, onChange }: JobFiltersProps) {
  const update = (patch: Partial<JobFilterValues>) =>
    onChange({ ...values, ...patch })

  return (
    <section aria-label="Search and filter jobs" className="filters-panel">
      <div className="search-row">
        <label className="search-box">
          <Search aria-hidden="true" size={18} />
          <span className="visually-hidden">Search jobs</span>
          <input
            onChange={(event) => update({ search: event.target.value })}
            placeholder="Job title, company, or skill"
            type="search"
            value={values.search}
          />
          {values.search && (
            <button
              aria-label="Clear search"
              className="clear-search"
              onClick={() => update({ search: '' })}
              type="button"
            >
              <X size={15} />
            </button>
          )}
        </label>
        <label className="select-wrap">
          <SlidersHorizontal aria-hidden="true" size={16} />
          <span className="visually-hidden">Work arrangement</span>
          <select
            onChange={(event) => update({ mode: event.target.value as WorkMode })}
            value={values.mode}
          >
            <option value="any">Any workplace</option>
            <option value="remote">Remote</option>
            <option value="hybrid">Hybrid</option>
            <option value="onsite">On-site</option>
          </select>
        </label>
      </div>

      <div className="filter-bottom">
        <div aria-label="Technology filters" className="skill-filters">
          {availableTech.map((tech) => {
            const selected = values.tech.includes(tech)
            return (
              <button
                aria-pressed={selected}
                className={selected ? 'skill-pill selected' : 'skill-pill'}
                key={tech}
                onClick={() =>
                  update({
                    tech: selected
                      ? values.tech.filter((item) => item !== tech)
                      : [...values.tech, tech],
                  })
                }
                type="button"
              >
                {tech}
              </button>
            )
          })}
        </div>
        <label className="salary-toggle">
          <input
            checked={values.salaryOnly}
            onChange={(event) => update({ salaryOnly: event.target.checked })}
            type="checkbox"
          />
          <span className="toggle-track" aria-hidden="true"><span /></span>
          Salary listed
        </label>
      </div>
    </section>
  )
}
