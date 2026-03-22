import { SlidersHorizontal } from 'lucide-react';
import { FilterOptions } from '../../types/index';
import { CATEGORIES } from '../../data/mockData';

interface ProductFiltersProps {
  filters: FilterOptions;
  onFilterChange: (filters: FilterOptions) => void;
  isOpen: boolean;
  onToggle: () => void;
}

export function ProductFilters({ filters, onFilterChange, isOpen, onToggle }: ProductFiltersProps) {
  return (
    <div className="mb-6">
      {/* Filter Toggle Button */}
      <button
        onClick={onToggle}
        className="flex items-center gap-2 px-4 py-2 bg-[#0a0a0a] border border-gray-300 rounded-lg hover:bg-[#050505] transition-colors mb-4"
      >
        <SlidersHorizontal className="w-5 h-5" />
        <span>Filters & Sort</span>
      </button>

      {/* Filter Panel */}
      {isOpen && (
        <div className="bg-[#0a0a0a] rounded-lg shadow-sm p-4 space-y-4">
          {/* Category */}
          <div>
            <label className="block text-white mb-2">Category</label>
            <select
              value={filters.category}
              onChange={(e) => onFilterChange({ ...filters, category: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Price Range */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-white mb-2">Min Price</label>
              <input
                type="number"
                placeholder="0"
                value={filters.minPrice}
                onChange={(e) => onFilterChange({ ...filters, minPrice: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500"
              />
            </div>
            <div>
              <label className="block text-white mb-2">Max Price</label>
              <input
                type="number"
                placeholder="Any"
                value={filters.maxPrice}
                onChange={(e) => onFilterChange({ ...filters, maxPrice: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500"
              />
            </div>
          </div>

          {/* Sort */}
          <div>
            <label className="block text-white mb-2">Sort By</label>
            <select
              value={filters.sortBy}
              onChange={(e) =>
                onFilterChange({ ...filters, sortBy: e.target.value as FilterOptions['sortBy'] })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500"
            >
              <option value="latest">Latest First</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>

          {/* Reset Button */}
          <button
            onClick={() =>
              onFilterChange({
                category: 'All',
                minPrice: '',
                maxPrice: '',
                sortBy: 'latest',
              })
            }
            className="w-full px-4 py-2 bg-[#050505] text-white rounded-lg hover:bg-gray-200 transition-colors"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
}
