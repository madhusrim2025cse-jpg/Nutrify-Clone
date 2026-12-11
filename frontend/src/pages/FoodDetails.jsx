import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, Check, PlusCircle } from 'lucide-react';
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
import './FoodDetails.css';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80';

export default function FoodDetails() {
  const { id } = useParams();
  const location = useLocation();
  const { user } = useAuth();
  const { notify } = useNotification();

  const [food, setFood] = useState(location.state?.food || null);
  const [loading, setLoading] = useState(!location.state?.food);
  const [errorMsg, setErrorMsg] = useState('');
  const [showTrackInput, setShowTrackInput] = useState(false);
  const [quantity, setQuantity] = useState(() =>
    String(getFoodServingSize(location.state?.food))
  );
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (food && food._id === id) {
      setQuantity(String(getFoodServingSize(food)));
      return;
    }

    let active = true;
    async function loadFoodById() {
      setLoading(true);
      setErrorMsg('');
      try {
        const list = await getAllFoods();
        const found = list.find((item) => item._id === id);
        if (active) {
          if (found) {
            setFood(found);
            setQuantity(String(getFoodServingSize(found)));
          } else {
            setErrorMsg('Food item could not be found.');
          }
        }
      } catch (err) {
        if (active) {
          setErrorMsg(err.userMessage || 'Unable to load food details.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadFoodById();
    return () => {
      active = false;
    };
  }, [id, food]);

  const handleTrackSubmit = async (e) => {
    e.preventDefault();
    if (!user?.id || !food?._id) return;
    if (Number(quantity) <= 0) {
      notify('Quantity must be greater than zero.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await addFoodTrack({
        userId: user.id,
        foodId: food._id,
        quantity: Number(quantity),
      });
      notify(res?.message || 'Food Item Added to Your track', 'success');
      setShowTrackInput(false);
    } catch (err) {
      notify(err.userMessage || 'Failed to add food to your track.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Loading message="Loading food nutrition profile..." />;
  }

  if (errorMsg || !food) {
    return (
      <div className="empty-state">
        <h3>{errorMsg || 'Food item unavailable'}</h3>
        <p>Return to the Food Explorer to pick another dish.</p>
        <Link to="/foods" className="btn btn-primary">
          Back to Foods
        </Link>
      </div>
    );
  }

  const base = getFoodServingSize(food);
  const activeQty = showTrackInput ? Number(quantity) || 0 : base;
  const scale = (val) => roundNutrient(calculateProportionalValue(val, base, activeQty), 1);

  const micronutrients = [
    { label: 'Fiber', value: scale(food.fiber), unit: 'g' },
    { label: 'Sugar', value: scale(food.sugar), unit: 'g' },
    { label: 'Saturated Fat', value: scale(food.saturatedFat), unit: 'g' },
    { label: 'Cholesterol', value: scale(food.cholesterol), unit: 'mg' },
    { label: 'Sodium', value: scale(food.sodium), unit: 'mg' },
    { label: 'Potassium', value: scale(food.potassium), unit: 'mg' },
    { label: 'Vitamin C', value: scale(food.vitaminC), unit: 'mg' },
    { label: 'Calcium', value: scale(food.calcium), unit: 'mg' },
    { label: 'Iron', value: scale(food.iron), unit: 'mg' },
  ];

  const isVeg = food.foodType === 'Vegetarian';

  return (
    <div className="page-transition">
      <Link to="/foods" className="food-details-back">
        <ArrowLeft size={16} />
        Back to Food Explorer
      </Link>

      <section className="food-details-hero">
        <div className="food-details-image-wrap">
          <img
            src={food.image || FALLBACK_IMAGE}
            alt={food.name}
            className="food-details-image"
            onError={(e) => {
              e.currentTarget.src = FALLBACK_IMAGE;
            }}
          />
        </div>

        <div className="food-details-info">
          <div className="food-details-badges">
            <span className="badge badge-category">{food.category}</span>
            <span className={`badge ${isVeg ? 'badge-veg' : 'badge-nonveg'}`}>
              <span className={`veg-dot ${isVeg ? 'veg' : 'nonveg'}`} />
              {food.foodType}
            </span>
          </div>

          <div>
            <h1 className="food-details-title">{food.name}</h1>
            <p className="food-details-serving">
              Standard serving: {base} {food.servingUnit || 'g'}
              {showTrackInput ? ` • Previewing for ${activeQty} ${food.servingUnit || 'g'}` : ''}
            </p>
          </div>

          <div className="food-details-macro-strip">
            <div className="food-details-macro-box">
              <span>Calories</span>
              <strong>{Math.round(scale(food.calories))} kcal</strong>
            </div>
            <div className="food-details-macro-box">
              <span>Protein</span>
              <strong>{scale(food.protein)}g</strong>
            </div>
            <div className="food-details-macro-box">
              <span>Carbs</span>
              <strong>{scale(food.carbs)}g</strong>
            </div>
            <div className="food-details-macro-box">
              <span>Fats</span>
              <strong>{scale(food.fats)}g</strong>
            </div>
          </div>

          <div className="food-details-track-box">
            {!showTrackInput ? (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '12px',
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <strong>Want to log this meal?</strong>
                  <p style={{ fontSize: '0.86rem', color: 'var(--color-text-muted)' }}>
                    Enter your exact portion to add it to today&apos;s tracking log.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setShowTrackInput(true)}
                >
                  <PlusCircle size={17} />
                  Add to Track
                </button>
              </div>
            ) : (
              <form className="food-details-track-form" onSubmit={handleTrackSubmit}>
                <div className="form-field">
                  <label className="form-label" htmlFor="detail-qty-input">
                    Quantity ({food.servingUnit || 'g'})
                  </label>
                  <input
                    id="detail-qty-input"
                    type="number"
                    min={1}
                    step="any"
                    className="form-input"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  <Check size={16} />
                  {submitting ? 'Logging...' : 'Confirm Track'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowTrackInput(false)}
                >
                  Cancel
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      <section className="food-details-nutrients-card">
        <h2>Complete Nutritional Breakdown</h2>
        <p className="food-details-nutrients-sub">
          Values shown per {activeQty} {food.servingUnit || 'g'}
        </p>

        <div className="nutrients-grid">
          {micronutrients.map((item) => (
            <div key={item.label} className="nutrient-item">
              <span>{item.label}</span>
              <strong>
                {item.value} {item.unit}
              </strong>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
