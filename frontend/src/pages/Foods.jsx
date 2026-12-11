import { useEffect, useMemo, useState } from 'react';
import { Apple } from 'lucide-react';
import FoodCard from '../components/FoodCard';
import FoodFilter from '../components/FoodFilter';
import FoodSearch from '../components/FoodSearch';
import Loading from '../components/Loading';
import { getAllFoods, searchFoodsByName } from '../services/foodService';
import './Foods.css';

export default function Foods() {
  const [foods, setFoods] = useState([]);
  const [allCategories, setAllCategories] = useState(['All', 'Fruits', 'Indian Dishes', 'Grains']);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedFoodType, setSelectedFoodType] = useState('All');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
    }, 350);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    let active = true;

    async function loadFoods() {
      setLoading(true);
      setErrorMsg('');
      try {
        const result = debouncedSearch
          ? await searchFoodsByName(debouncedSearch)
          : await getAllFoods();
        if (active) {
          setFoods(result);
          if (!debouncedSearch && result.length > 0) {
            const uniqueCats = Array.from(
              new Set(result.map((item) => item.category).filter(Boolean))
            ).sort();
            setAllCategories(['All', ...uniqueCats]);
          }
        }
      } catch (err) {
        if (active) {
          setErrorMsg(err.userMessage || 'Failed to load food catalog.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadFoods();
    return () => {
      active = false;
    };
  }, [debouncedSearch]);

  const filteredFoods = useMemo(() => {
    return foods.filter((item) => {
      const matchCategory =
        selectedCategory === 'All' || item.category === selectedCategory;
      const matchType =
        selectedFoodType === 'All' || item.foodType === selectedFoodType;
      return matchCategory && matchType;
    });
  }, [foods, selectedCategory, selectedFoodType]);

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedCategory('All');
    setSelectedFoodType('All');
  };

  return (
    <div className="page-transition">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Nutrition Database</div>
          <h1 className="page-title">Food Explorer</h1>
          <p className="page-subtitle">
            Browse curated dishes, inspect full micronutrient profiles, and log portions
          </p>
        </div>
      </div>

      <div className="foods-toolbar">
        <div className="foods-toolbar-top">
          <FoodSearch
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="Search by food name (e.g. Banana, Paneer, Oats)..."
          />
          <span className="foods-count">
            Showing {filteredFoods.length} {filteredFoods.length === 1 ? 'food' : 'foods'}
          </span>
        </div>

        <FoodFilter
          categories={allCategories}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          selectedFoodType={selectedFoodType}
          onFoodTypeChange={setSelectedFoodType}
        />
      </div>

      {errorMsg && (
        <div className="form-error" style={{ marginBottom: '20px' }}>
          {errorMsg}
        </div>
      )}

      {loading ? (
        <Loading variant="cards" count={6} message="Searching food catalog..." />
      ) : filteredFoods.length === 0 ? (
        <div className="empty-state">
          <Apple size={30} style={{ margin: '0 auto 10px', color: 'var(--color-primary)' }} />
          <h3>No matching foods found</h3>
          <p>
            Try adjusting your search keyword or resetting the category and diet filters.
          </p>
          <button type="button" className="btn btn-secondary" onClick={resetFilters}>
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="foods-grid">
          {filteredFoods.map((food) => (
            <FoodCard key={food._id} food={food} />
          ))}
        </div>
      )}
    </div>
  );
}
