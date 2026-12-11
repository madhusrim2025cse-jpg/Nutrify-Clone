import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, Plus } from 'lucide-react';
import { getFoodServingSize } from '../utils/nutrition';
import './FoodCard.css';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80';

export default function FoodCard({ food, onQuickAdd }) {
  const navigate = useNavigate();
  const [imgSrc, setImgSrc] = useState(food?.image || FALLBACK_IMAGE);

  const openDetails = () => {
    navigate(`/foods/${food._id}`, { state: { food } });
  };

  const handleQuickAdd = (e) => {
    e.stopPropagation();
    if (onQuickAdd) {
      onQuickAdd(food);
    } else {
      navigate('/add-food', { state: { food } });
    }
  };

  const isVeg = food.foodType === 'Vegetarian';
  const servingSize = getFoodServingSize(food);

  return (
    <article
      className="food-card"
      onClick={openDetails}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openDetails();
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`View nutrition details for ${food.name}`}
    >
      <div className="food-card-media">
        <img
          src={imgSrc}
          alt={food.name}
          className="food-card-img"
          loading="lazy"
          onError={() => {
            if (imgSrc !== FALLBACK_IMAGE) {
              setImgSrc(FALLBACK_IMAGE);
            }
          }}
        />
        <div className="food-card-scrim" />
        <div className="food-card-badges">
          <span className="badge badge-category">{food.category}</span>
          <span className={`badge ${isVeg ? 'badge-veg' : 'badge-nonveg'}`}>
            <span className={`veg-dot ${isVeg ? 'veg' : 'nonveg'}`} />
            {food.foodType}
          </span>
        </div>
        <span className="food-card-kcal-overlay">{food.calories} kcal</span>
      </div>

      <div className="food-card-body">
        <div>
          <h3 className="food-card-title">{food.name}</h3>
          <p className="food-card-serving">
            Serving size: {servingSize} {food.servingUnit || 'g'}
          </p>
        </div>

        <div className="food-card-macros">
          <div className="food-card-macro">
            <span className="food-card-macro-label">Protein</span>
            <span className="food-card-macro-value">{food.protein}g</span>
          </div>
          <div className="food-card-macro">
            <span className="food-card-macro-label">Carbs</span>
            <span className="food-card-macro-value">{food.carbs}g</span>
          </div>
          <div className="food-card-macro">
            <span className="food-card-macro-label">Fats</span>
            <span className="food-card-macro-value">{food.fats}g</span>
          </div>
        </div>

        <div className="food-card-actions">
          <span className="food-card-detail-hint">
            Inspect Nutrients <ArrowUpRight size={15} />
          </span>
          <button
            type="button"
            className="btn btn-primary food-card-add-btn"
            onClick={handleQuickAdd}
          >
            <Plus size={15} />
            Track
          </button>
        </div>
      </div>
    </article>
  );
}
