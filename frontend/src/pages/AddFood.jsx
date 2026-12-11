import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, PlusCircle } from 'lucide-react';
import Loading from '../components/Loading';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { getAllFoods } from '../services/foodService';
import { addFoodTrack } from '../services/trackService';
import {
  calculateProportionalValue,
  getFoodServingSize,
  roundNutrient,
} from '../utils/nutrition';
import './AddFood.css';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80';

export default function AddFood() {
  const { user } = useAuth();
  const { notify } = useNotification();
  const location = useLocation();
  const preselectedFood = location.state?.food || null;

  const [foods, setFoods] = useState([]);
  const [selectedFoodId, setSelectedFoodId] = useState(preselectedFood?._id || '');
  const [quantity, setQuantity] = useState(() =>
    String(getFoodServingSize(preselectedFood))
  );
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    let active = true;

    async function loadFoods() {
      setLoading(true);
      setErrorMsg('');
      try {
        const list = await getAllFoods();
        if (!active) return;
        setFoods(list);

        if (list.length > 0) {
          setSelectedFoodId((prev) => {
            if (prev) return prev;
            setQuantity(String(getFoodServingSize(list[0])));
            return list[0]._id;
          });
        }
      } catch (err) {
        if (active) {
          setErrorMsg(err.userMessage || 'Unable to load foods.');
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
  }, []);

  const selectedFood = useMemo(() => {
    return foods.find((f) => f._id === selectedFoodId) || preselectedFood || null;
  }, [foods, selectedFoodId, preselectedFood]);

  const baseServing = getFoodServingSize(selectedFood);

  const proportional = useMemo(() => {
    if (!selectedFood) {
      return { calories: 0, protein: 0, carbs: 0, fats: 0, fiber: 0, sugar: 0 };
    }
    const qty = Number(quantity) || 0;
    return {
      calories: Math.round(calculateProportionalValue(selectedFood.calories, baseServing, qty)),
      protein: roundNutrient(calculateProportionalValue(selectedFood.protein, baseServing, qty)),
      carbs: roundNutrient(calculateProportionalValue(selectedFood.carbs, baseServing, qty)),
      fats: roundNutrient(calculateProportionalValue(selectedFood.fats, baseServing, qty)),
      fiber: roundNutrient(calculateProportionalValue(selectedFood.fiber, baseServing, qty)),
      sugar: roundNutrient(calculateProportionalValue(selectedFood.sugar, baseServing, qty)),
    };
  }, [selectedFood, baseServing, quantity]);

  const handleFoodSelect = (nextId) => {
    setSelectedFoodId(nextId);
    const nextFood = foods.find((f) => f._id === nextId);
    if (nextFood) {
      setQuantity(String(getFoodServingSize(nextFood)));
    }
    setSuccessMsg('');
    setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!user?.id || !selectedFoodId) {
      setErrorMsg('Please select a food item to track.');
      return;
    }

    if (!quantity || Number(quantity) <= 0) {
      setErrorMsg('Please enter a quantity greater than 0.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await addFoodTrack({
        userId: user.id,
        foodId: selectedFoodId,
        quantity: Number(quantity),
      });
      const msg = response?.message || 'Food Item Added to Your track';
      setSuccessMsg(msg);
      notify(msg, 'success');
    } catch (err) {
      const msg = err.userMessage || 'Unable to log meal.';
      setErrorMsg(msg);
      notify(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Loading message="Loading foods for meal logging..." />;
  }

  return (
    <div className="page-transition">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Meal Logger</div>
          <h1 className="page-title">Log Food Intake</h1>
          <p className="page-subtitle">
            Choose a dish, customize the portion size, and add it to your nutrition history
          </p>
        </div>
        <Link to="/tracking" className="btn btn-secondary">
          View Tracking History
        </Link>
      </div>

      {foods.length === 0 ? (
        <div className="empty-state">
          <h3>No foods available</h3>
          <p>{errorMsg || 'Your food database currently has no items to track.'}</p>
          <Link to="/foods" className="btn btn-primary">
            Open Food Explorer
          </Link>
        </div>
      ) : (
        <div className="add-food-layout">
          <form className="add-food-card" onSubmit={handleSubmit}>
            <h2>Meal Entry</h2>

            {errorMsg && <div className="form-error">{errorMsg}</div>}
            {successMsg && (
              <div
                className="form-success"
                style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <CheckCircle2 size={17} />
                <span>{successMsg}</span>
              </div>
            )}

            <div className="form-field">
              <label className="form-label" htmlFor="track-food-select">
                Select Food Item
              </label>
              <select
                id="track-food-select"
                className="form-select"
                value={selectedFoodId}
                onChange={(e) => handleFoodSelect(e.target.value)}
              >
                {foods.map((food) => (
                  <option key={food._id} value={food._id}>
                    {food.name} — {food.category} ({food.calories} kcal / {getFoodServingSize(food)}
                    {food.servingUnit || 'g'})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="track-quantity">
                Quantity Consumed ({selectedFood?.servingUnit || 'g'})
              </label>
              <input
                id="track-quantity"
                type="number"
                min={1}
                step="any"
                className="form-input"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
              />
            </div>

            {selectedFood && (
              <div>
                <span className="form-label" style={{ display: 'block', marginBottom: '8px' }}>
                  Quick Portion Presets
                </span>
                <div className="add-food-presets">
                  {[0.5, 1, 1.5, 2].map((mult) => {
                    const presetVal = Math.round(baseServing * mult);
                    return (
                      <button
                        key={mult}
                        type="button"
                        className="preset-btn"
                        onClick={() => setQuantity(String(presetVal))}
                      >
                        {mult}x ({presetVal} {selectedFood.servingUnit || 'g'})
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              <PlusCircle size={17} />
              {submitting ? 'Saving Entry...' : 'Add Food to Track'}
            </button>
          </form>

          {selectedFood && (
            <aside className="add-food-card" aria-label="Calculated Nutrition Preview">
              <div className="add-food-preview-header">
                <img
                  src={selectedFood.image || FALLBACK_IMAGE}
                  alt={selectedFood.name}
                  className="add-food-preview-img"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_IMAGE;
                  }}
                />
                <div>
                  <span className="badge badge-category" style={{ marginBottom: '6px' }}>
                    {selectedFood.category}
                  </span>
                  <h3>{selectedFood.name}</h3>
                  <p style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)' }}>
                    Scaled for {Number(quantity) || 0} {selectedFood.servingUnit || 'g'} (base:{' '}
                    {baseServing} {selectedFood.servingUnit || 'g'})
                  </p>
                </div>
              </div>

              <div className="add-food-preview-grid">
                <div className="add-food-stat">
                  <span>Calories</span>
                  <strong>{proportional.calories} kcal</strong>
                </div>
                <div className="add-food-stat">
                  <span>Protein</span>
                  <strong>{proportional.protein} g</strong>
                </div>
                <div className="add-food-stat">
                  <span>Carbohydrates</span>
                  <strong>{proportional.carbs} g</strong>
                </div>
                <div className="add-food-stat">
                  <span>Fats</span>
                  <strong>{proportional.fats} g</strong>
                </div>
                <div className="add-food-stat">
                  <span>Fiber</span>
                  <strong>{proportional.fiber} g</strong>
                </div>
                <div className="add-food-stat">
                  <span>Sugar</span>
                  <strong>{proportional.sugar} g</strong>
                </div>
              </div>
            </aside>
          )}
        </div>
      )}
    </div>
  );
}
