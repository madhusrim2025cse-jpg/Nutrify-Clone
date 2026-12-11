import './FoodFilter.css';

const DEFAULT_CATEGORIES = ['All', 'Fruits', 'Indian Dishes', 'Grains'];
const FOOD_TYPES = ['All', 'Vegetarian', 'Non-Vegetarian'];

export default function FoodFilter({
  categories = DEFAULT_CATEGORIES,
  selectedCategory,
  onCategoryChange,
  selectedFoodType,
  onFoodTypeChange,
}) {
  return (
    <div className="food-filter">
      <div className="food-filter-group" role="group" aria-label="Filter by category">
        <span className="food-filter-label">Category:</span>
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            className={`filter-pill ${selectedCategory === category ? 'active' : ''}`}
            onClick={() => onCategoryChange(category)}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="food-filter-group" role="group" aria-label="Filter by diet type">
        <span className="food-filter-label">Diet:</span>
        {FOOD_TYPES.map((type) => (
          <button
            key={type}
            type="button"
            className={`filter-pill ${selectedFoodType === type ? 'active' : ''}`}
            onClick={() => onFoodTypeChange(type)}
          >
            {type}
          </button>
        ))}
      </div>
    </div>
  );
}
