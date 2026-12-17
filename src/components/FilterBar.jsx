import { RotateCcw, Search, X } from 'lucide-react'
import { ALL_CATEGORY_NAMES } from '../constants/categories'

export default function FilterBar({
  searchQuery,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  categoryFilter,
  onCategoryFilterChange,
  sortBy,
  onSortByChange,
  onResetFilters,
  hasActiveFilters,
  availableCategories,
}) {
  const categoryOptions =
    availableCategories.length > 0 ? availableCategories : ALL_CATEGORY_NAMES

  return (
    <div className="filter-bar">
      <div className="search-wrap">
        <Search size={15} className="search-icon" aria-hidden="true" />
        <input
          type="text"
          className="field-input search-input"
          placeholder="Search title, category, or note..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Search transactions"
        />
        {searchQuery && (
          <button
            type="button"
            className="clear-search-btn"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
          >
            <X size={14} />
          </button>
        )}
      </div>

      <div className="filter-selects">
        <select
          className="field-input filter-select"
          value={typeFilter}
          onChange={(e) => onTypeFilterChange(e.target.value)}
          aria-label="Filter by type"
        >
          <option value="all">All Types</option>
          <option value="expense">Expenses Only</option>
          <option value="income">Income Only</option>
        </select>

        <select
          className="field-input filter-select"
          value={categoryFilter}
          onChange={(e) => onCategoryFilterChange(e.target.value)}
          aria-label="Filter by category"
        >
          <option value="all">All Categories</option>
          {categoryOptions.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        <select
          className="field-input filter-select"
          value={sortBy}
          onChange={(e) => onSortByChange(e.target.value)}
          aria-label="Sort transactions"
        >
          <option value="date-desc">Newest First</option>
          <option value="date-asc">Oldest First</option>
          <option value="amount-desc">Highest Amount</option>
          <option value="amount-asc">Lowest Amount</option>
        </select>

        {hasActiveFilters && (
          <button
            type="button"
            className="reset-filters-btn"
            onClick={onResetFilters}
          >
            <RotateCcw size={14} />
            <span>Reset</span>
          </button>
        )}
      </div>
    </div>
  )
}
