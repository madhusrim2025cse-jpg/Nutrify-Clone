import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Beef, Calendar, CalendarDays, Droplets, Flame, Plus, Wheat } from 'lucide-react';
import Loading from '../components/Loading';
import NutritionCard from '../components/NutritionCard';
import { useAuth } from '../context/AuthContext';
import { getAllFoods } from '../services/foodService';
import { getMyTracks, getMyTracksByDate } from '../services/trackService';
import {
  calculateTrackNutrition,
  formatDisplayDate,
  getTodayISO,
  matchesTrackDate,
  roundNutrient,
  summarizeTracks,
} from '../utils/nutrition';
import './MyTracking.css';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80';

export default function MyTracking() {
  const { user } = useAuth();
  const [viewMode, setViewMode] = useState('date'); // 'date' | 'all'
  const [selectedDate, setSelectedDate] = useState(getTodayISO);
  const [foods, setFoods] = useState([]);
  const [allTracks, setAllTracks] = useState([]);
  const [dateTracks, setDateTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const loadTrackingData = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    setErrorMsg('');

    try {
      const [foodsList, fullHistory, dayHistory] = await Promise.all([
        getAllFoods(),
        getMyTracks(user.id),
        getMyTracksByDate(user.id, selectedDate),
      ]);

      setFoods(foodsList);
      setAllTracks(fullHistory);
      setDateTracks(dayHistory);
    } catch (err) {
      setErrorMsg(err.userMessage || 'Unable to load tracking history.');
    } finally {
      setLoading(false);
    }
  }, [user?.id, selectedDate]);

  useEffect(() => {
    loadTrackingData();
  }, [loadTrackingData]);

  const foodMap = useMemo(() => {
    const map = {};
    foods.forEach((food) => {
      map[food._id] = food;
    });
    return map;
  }, [foods]);

  const displayedTracks = useMemo(() => {
    if (viewMode === 'all') {
      return [...allTracks].reverse();
    }

    const seen = new Set();
    const merged = [];

    dateTracks.forEach((item) => {
      if (item?._id && !seen.has(item._id)) {
        seen.add(item._id);
        merged.push(item);
      }
    });

    allTracks.forEach((item) => {
      if (item?._id && !seen.has(item._id) && matchesTrackDate(item, selectedDate)) {
        seen.add(item._id);
        merged.push(item);
      }
    });

    return merged;
  }, [viewMode, allTracks, dateTracks, selectedDate]);

  const summary = useMemo(
    () => summarizeTracks(displayedTracks, foodMap),
    [displayedTracks, foodMap]
  );

  return (
    <div className="page-transition">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Meal Log & Analytics</div>
          <h1 className="page-title">My Tracking History</h1>
          <p className="page-subtitle">
            {viewMode === 'date'
              ? `Showing meals logged for ${formatDisplayDate(selectedDate)}`
              : `Showing all ${displayedTracks.length} recorded meal entries`}
          </p>
        </div>

        <div className="tracking-controls">
          <div className="tracking-mode-tabs" role="tablist" aria-label="Tracking View Mode">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'date'}
              className={`tracking-mode-tab ${viewMode === 'date' ? 'active' : ''}`}
              onClick={() => setViewMode('date')}
            >
              By Date
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'all'}
              className={`tracking-mode-tab ${viewMode === 'all' ? 'active' : ''}`}
              onClick={() => setViewMode('all')}
            >
              All History
            </button>
          </div>

          {viewMode === 'date' && (
            <label className="date-picker-wrap" aria-label="Filter tracking by date">
              <Calendar size={16} />
              <input
                type="date"
                className="date-picker-input"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value || getTodayISO())}
              />
            </label>
          )}

          <Link to="/add-food" className="btn btn-primary">
            <Plus size={16} />
            Log Meal
          </Link>
        </div>
      </div>

      {errorMsg && (
        <div className="form-error" style={{ marginBottom: '20px' }}>
          {errorMsg}
        </div>
      )}

      {loading ? (
        <Loading message="Fetching your tracking records..." />
      ) : (
        <>
          <section className="tracking-summary-grid" aria-label="Nutrition Summary">
            <NutritionCard
              label={viewMode === 'date' ? 'Daily Calories' : 'Total Calories'}
              value={Math.round(summary.calories)}
              unit="kcal"
              icon={Flame}
              tone="accent"
              subtitle={`${displayedTracks.length} entries`}
            />
            <NutritionCard
              label="Protein"
              value={roundNutrient(summary.protein)}
              unit="g"
              icon={Beef}
              tone="primary"
            />
            <NutritionCard
              label="Carbohydrates"
              value={roundNutrient(summary.carbs)}
              unit="g"
              icon={Wheat}
              tone="accent"
            />
            <NutritionCard
              label="Fats"
              value={roundNutrient(summary.fats)}
              unit="g"
              icon={Droplets}
              tone="sage"
            />
          </section>

          <section className="tracking-history-card">
            <div className="tracking-history-header">
              <h3>
                {viewMode === 'date' ? 'Meals for Selected Date' : 'Complete Food History'}
              </h3>
              <span className="badge badge-category">
                {displayedTracks.length} {displayedTracks.length === 1 ? 'record' : 'records'}
              </span>
            </div>

            {displayedTracks.length === 0 ? (
              <div className="empty-state" style={{ border: 'none', borderRadius: 0 }}>
                <CalendarDays
                  size={30}
                  style={{ margin: '0 auto 10px', color: 'var(--color-primary)' }}
                />
                <h3>No tracking records found</h3>
                <p>
                  {viewMode === 'date'
                    ? 'No meals were logged on this date. Pick another date or log a new meal.'
                    : 'Start logging meals to build your personal nutrition history.'}
                </p>
                <Link to="/add-food" className="btn btn-primary">
                  Log Your First Meal
                </Link>
              </div>
            ) : (
              <div className="tracking-table-wrap">
                <table className="tracking-table">
                  <thead>
                    <tr>
                      <th>Food</th>
                      <th>Date</th>
                      <th>Quantity</th>
                      <th>Calories</th>
                      <th>Protein</th>
                      <th>Carbs</th>
                      <th>Fats</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayedTracks.map((track) => {
                      const calc = calculateTrackNutrition(track, foodMap);
                      const food = calc.food;
                      const formattedCreated = track.createdAt
                        ? new Date(track.createdAt).toLocaleDateString()
                        : track.date || '—';

                      return (
                        <tr key={track._id}>
                          <td>
                            <div className="tracking-food-cell">
                              <img
                                src={food?.image || FALLBACK_IMAGE}
                                alt={food?.name || 'Food item'}
                                className="tracking-food-img"
                                onError={(e) => {
                                  e.currentTarget.src = FALLBACK_IMAGE;
                                }}
                              />
                              <div>
                                <div className="tracking-food-name">
                                  {food ? (
                                    <Link to={`/foods/${food._id}`} state={{ food }}>
                                      {food.name}
                                    </Link>
                                  ) : (
                                    `Food #${String(track.foodId).slice(-6)}`
                                  )}
                                </div>
                                <div className="tracking-food-cat">
                                  {food?.category || 'Nutrition Record'}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td>{track.date || formattedCreated}</td>
                          <td>
                            {calc.quantity} {food?.servingUnit || 'g'}
                          </td>
                          <td>
                            <strong>{Math.round(calc.calories)} kcal</strong>
                          </td>
                          <td>{roundNutrient(calc.protein)}g</td>
                          <td>{roundNutrient(calc.carbs)}g</td>
                          <td>{roundNutrient(calc.fats)}g</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

