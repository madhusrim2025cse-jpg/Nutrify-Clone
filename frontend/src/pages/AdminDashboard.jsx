import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Apple, Leaf, PlusCircle, ShieldCheck, Utensils } from 'lucide-react';
import FoodSearch from '../components/FoodSearch';
import Loading from '../components/Loading';
import NutritionCard from '../components/NutritionCard';
import { useNotification } from '../context/NotificationContext';
import { addNewFood, getAllFoods } from '../services/foodService';
import { getFoodServingSize } from '../utils/nutrition';
import './AdminDashboard.css';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80';

const INITIAL_FOOD_FORM = {
  name: '',
  category: 'Indian Dishes',
  image: '',
  servingsSize: '100',
  servingUnit: 'g',
  calories: '',
  protein: '',
  carbs: '',
  fats: '',
  fiber: '',
  sugar: '',
  saturatedFat: '',
  cholesterol: '',
  sodium: '',
  potassium: '',
  vitaminC: '',
  calcium: '',
  iron: '',
  foodType: 'Vegetarian',
};

const NUMERIC_FIELDS = [
  { key: 'calories', label: 'Calories (kcal)' },
  { key: 'protein', label: 'Protein (g)' },
  { key: 'carbs', label: 'Carbs (g)' },
  { key: 'fats', label: 'Fats (g)' },
  { key: 'fiber', label: 'Fiber (g)' },
  { key: 'sugar', label: 'Sugar (g)' },
  { key: 'saturatedFat', label: 'Saturated Fat (g)' },
  { key: 'cholesterol', label: 'Cholesterol (mg)' },
  { key: 'sodium', label: 'Sodium (mg)' },
  { key: 'potassium', label: 'Potassium (mg)' },
  { key: 'vitaminC', label: 'Vitamin C (mg)' },
  { key: 'calcium', label: 'Calcium (mg)' },
  { key: 'iron', label: 'Iron (mg)' },
];

export default function AdminDashboard() {
  const { notify } = useNotification();
  const [formData, setFormData] = useState(INITIAL_FOOD_FORM);
  const [foods, setFoods] = useState([]);
  const [catalogSearch, setCatalogSearch] = useState('');
  const [loadingFoods, setLoadingFoods] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const loadFoods = useCallback(async () => {
    setLoadingFoods(true);
    try {
      const list = await getAllFoods();
      setFoods(list);
    } catch (err) {
      notify(err.userMessage || 'Unable to load food catalog.', 'error');
    } finally {
      setLoadingFoods(false);
    }
  }, [notify]);

  useEffect(() => {
    loadFoods();
  }, [loadFoods]);

  const stats = useMemo(() => {
    const vegCount = foods.filter((f) => f.foodType === 'Vegetarian').length;
    const nonVegCount = foods.filter((f) => f.foodType === 'Non-Vegetarian').length;
    return {
      total: foods.length,
      veg: vegCount,
      nonVeg: nonVegCount,
    };
  }, [foods]);

  const filteredCatalog = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    if (!q) return foods;
    return foods.filter(
      (item) =>
        item.name?.toLowerCase().includes(q) ||
        item.category?.toLowerCase().includes(q)
    );
  }, [foods, catalogSearch]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    if (formData.name.trim().length < 3) {
      return 'Food name must contain at least 3 characters.';
    }
    if (!formData.image.trim()) {
      return 'Food image URL is required.';
    }
    if (!formData.servingsSize || Number(formData.servingsSize) <= 0) {
      return 'Serving size must be greater than 0.';
    }
    if (!formData.servingUnit.trim()) {
      return 'Serving unit is required (e.g. g, ml, cup).';
    }
    for (const field of NUMERIC_FIELDS) {
      if (formData[field.key] === '' || Number(formData[field.key]) < 0) {
        return `${field.label} is required and cannot be negative.`;
      }
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const validationError = validateForm();
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const response = await addNewFood(formData);
      const msg = response?.message || 'New Dish is Added';
      setSuccessMsg(msg);
      notify(msg, 'success');
      setFormData(INITIAL_FOOD_FORM);
      await loadFoods();
    } catch (err) {
      const msg = err.userMessage || 'Failed to add new food.';
      setErrorMsg(msg);
      notify(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-transition">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Admin Control Center</div>
          <h1 className="page-title">Food Catalog Administration</h1>
          <p className="page-subtitle">
            Publish verified dishes and inspect the active Nutrify food database
          </p>
        </div>
        <span className="badge badge-category" style={{ padding: '8px 14px', fontSize: '0.84rem' }}>
          <ShieldCheck size={15} />
          Admin Access Verified
        </span>
      </div>

      <section className="admin-overview-grid">
        <NutritionCard
          label="Total Catalog Dishes"
          value={stats.total}
          unit="items"
          icon={Utensils}
          tone="primary"
          subtitle="Across Fruits, Indian Dishes & Grains"
        />
        <NutritionCard
          label="Vegetarian Items"
          value={stats.veg}
          unit="items"
          icon={Leaf}
          tone="sage"
          subtitle="Plant-based & dairy dishes"
        />
        <NutritionCard
          label="Non-Vegetarian Items"
          value={stats.nonVeg}
          unit="items"
          icon={Apple}
          tone="accent"
          subtitle="Meat, poultry & seafood dishes"
        />
      </section>

      <div className="admin-layout">
        <form className="admin-card" onSubmit={handleSubmit} noValidate>
          <div className="admin-card-header">
            <div>
              <h2>Add New Food</h2>
              <p style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)' }}>
                All fields map directly to the Nutrify food schema
              </p>
            </div>
          </div>

          {errorMsg && <div className="form-error">{errorMsg}</div>}
          {successMsg && <div className="form-success">{successMsg}</div>}

          <div className="admin-form-section-title">Basic Details</div>
          <div className="admin-form-grid-2">
            <div className="form-field">
              <label className="form-label" htmlFor="food-name">
                Food Name
              </label>
              <input
                id="food-name"
                name="name"
                type="text"
                className="form-input"
                placeholder="e.g. Paneer Tikka Bowl"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="food-category">
                Category
              </label>
              <select
                id="food-category"
                name="category"
                className="form-select"
                value={formData.category}
                onChange={handleChange}
              >
                <option value="Fruits">Fruits</option>
                <option value="Indian Dishes">Indian Dishes</option>
                <option value="Grains">Grains</option>
              </select>
            </div>
          </div>

          <div className="admin-form-grid-2">
            <div className="form-field">
              <label className="form-label" htmlFor="food-type">
                Food Type
              </label>
              <select
                id="food-type"
                name="foodType"
                className="form-select"
                value={formData.foodType}
                onChange={handleChange}
              >
                <option value="Vegetarian">Vegetarian</option>
                <option value="Non-Vegetarian">Non-Vegetarian</option>
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="food-image">
                Image URL
              </label>
              <input
                id="food-image"
                name="image"
                type="url"
                className="form-input"
                placeholder="https://images.unsplash.com/..."
                value={formData.image}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="admin-form-grid-2">
            <div className="form-field">
              <label className="form-label" htmlFor="food-serving-size">
                Serving Size
              </label>
              <input
                id="food-serving-size"
                name="servingsSize"
                type="number"
                min={1}
                step="any"
                className="form-input"
                value={formData.servingsSize}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="food-serving-unit">
                Serving Unit
              </label>
              <input
                id="food-serving-unit"
                name="servingUnit"
                type="text"
                className="form-input"
                placeholder="g / ml / piece"
                value={formData.servingUnit}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="admin-form-section-title">Macronutrients & Micronutrients</div>
          <div className="admin-form-grid-3">
            {NUMERIC_FIELDS.map((field) => (
              <div key={field.key} className="form-field">
                <label className="form-label" htmlFor={`food-${field.key}`}>
                  {field.label}
                </label>
                <input
                  id={`food-${field.key}`}
                  name={field.key}
                  type="number"
                  min={0}
                  step="any"
                  className="form-input"
                  placeholder="0"
                  value={formData[field.key]}
                  onChange={handleChange}
                  required
                />
              </div>
            ))}
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            <PlusCircle size={17} />
            {submitting ? 'Adding Food...' : 'Publish Food to Catalog'}
          </button>
        </form>

        <section className="admin-card">
          <div className="admin-card-header">
            <div>
              <h2>Catalog Overview</h2>
              <p style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)' }}>
                {filteredCatalog.length} items listed
              </p>
            </div>
          </div>

          <FoodSearch
            value={catalogSearch}
            onChange={setCatalogSearch}
            placeholder="Filter catalog..."
          />

          {loadingFoods ? (
            <Loading message="Loading catalog items..." />
          ) : filteredCatalog.length === 0 ? (
            <div className="empty-state" style={{ padding: '28px 16px' }}>
              <h3>No foods in catalog</h3>
              <p>Use the form to publish the first food item.</p>
            </div>
          ) : (
            <div className="admin-catalog-list">
              {filteredCatalog.map((food) => (
                <Link
                  key={food._id}
                  to={`/foods/${food._id}`}
                  state={{ food }}
                  className="admin-catalog-item"
                >
                  <div className="admin-catalog-item-left">
                    <img
                      src={food.image || FALLBACK_IMAGE}
                      alt={food.name}
                      className="admin-catalog-thumb"
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_IMAGE;
                      }}
                    />
                    <div style={{ minWidth: 0 }}>
                      <div className="admin-catalog-name">{food.name}</div>
                      <div className="admin-catalog-meta">
                        {food.category} • {food.foodType} • {getFoodServingSize(food)}{' '}
                        {food.servingUnit || 'g'}
                      </div>
                    </div>
                  </div>
                  <strong style={{ color: 'var(--color-primary)', fontSize: '0.9rem', flexShrink: 0 }}>
                    {food.calories} kcal
                  </strong>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

