import { Search, X } from 'lucide-react';
import './FoodSearch.css';

export default function FoodSearch({
  value,
  onChange,
  placeholder = 'Search foods by name...',
}) {
  return (
    <div className="food-search">
      <Search size={18} className="food-search-icon" />
      <input
        type="text"
        className="food-search-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label="Search foods"
      />
      {value && (
        <button
          type="button"
          className="food-search-clear"
          onClick={() => onChange('')}
          aria-label="Clear search"
        >
          <X size={15} />
        </button>
      )}
    </div>
  );
}

