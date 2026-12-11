import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Beef,
  Calendar,
  Droplets,
  Plus,
  UtensilsCrossed,
  Wheat,
} from 'lucide-react';
import CalorieProgress from '../components/CalorieProgress';
import Loading from '../components/Loading';
import MacroChart from '../components/MacroChart';
import NutritionCard from '../components/NutritionCard';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { getAllFoods } from '../services/foodService';
import { addFoodTrack, getMyTracks, getMyTracksByDate } from '../services/trackService';
import {
  calculateProportionalValue,
  calculateTrackNutrition,
  formatDisplayDate,
  getFoodServingSize,
  getPastDates,
  getTodayISO,
  matchesTrackDate,
  roundNutrient,
  summarizeTracks,
} from '../utils/nutrition';
import './Dashboard.css';

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80';

function getGreetingPrefix() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function Dashboard() {
  const { user } = useAuth();
  const { notify } = useNotification();

  const [selectedDate, setSelectedDate] = useState(getTodayISO);
  const [trendMetric, setTrendMetric] = useState('calories');
  const [calorieGoal, setCalorieGoal] = useState(() => {
    const saved = localStorage.getItem('nutrify_calorie_goal');
    return saved ? Number(saved) : 2000;
  });

  const [foods, setFoods] = useState([]);
  const [allTracks, setAllTracks] = useState([]);
  const [dateTracks, setDateTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [quickFoodId, setQuickFoodId] = useState('');
  const [quickQty, setQuickQty] = useState('100');
  const [addingQuick, setAddingQuick] = useState(false);

  const handleGoalChange = (nextGoal) => {
    setCalorieGoal(nextGoal);
    localStorage.setItem('nutrify_calorie_goal', String(nextGoal));
  };

  const fetchDashboardData = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    setErrorMsg('');

    try {
      const [foodsList, historyList, dayList] = await Promise.all([
        getAllFoods(),
        getMyTracks(user.id),
        getMyTracksByDate(user.id, selectedDate),
      ]);

      setFoods(foodsList);
      setAllTracks(historyList);
      setDateTracks(dayList);

      if (foodsList.length > 0) {
        setQuickFoodId((prev) => {
          if (prev) return prev;
          setQuickQty(String(getFoodServingSize(foodsList[0])));
          return foodsList[0]._id;
        });
      }
    } catch (err) {
      setErrorMsg(err.userMessage || 'Unable to load dashboard nutrition data.');
    } finally {
      setLoading(false);
    }
  }, [user?.id, selectedDate]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const foodMap = useMemo(() => {
    const map = {};
    foods.forEach((food) => {
      map[food._id] = food;
    });
    return map;
  }, [foods]);

  const effectiveDayTracks = useMemo(() => {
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
  }, [dateTracks, allTracks, selectedDate]);

  const daySummary = useMemo(
    () => summarizeTracks(effectiveDayTracks, foodMap),
    [effectiveDayTracks, foodMap]
  );

  const weeklyProgressData = useMemo(() => {
    const past7Days = getPastDates(7);
    return past7Days.map((dayInfo) => {
      const tracksForDay = allTracks.filter((track) => matchesTrackDate(track, dayInfo.iso));
      const summary = summarizeTracks(tracksForDay, foodMap);
      return {
        day: dayInfo.label,
        date: dayInfo.shortDate,
        calories: Math.round(summary.calories),
        protein: roundNutrient(summary.protein),
      };
    });
  }, [allTracks, foodMap]);

  const selectedQuickFood = foodMap[quickFoodId] || null;
  const quickPreview = useMemo(() => {
    if (!selectedQuickFood) {
      return { calories: 0, protein: 0, carbs: 0, fats: 0 };
    }
    const base = getFoodServingSize(selectedQuickFood);
    const qty = Number(quickQty) || 0;
    return {
      calories: Math.round(calculateProportionalValue(selectedQuickFood.calories, base, qty)),
      protein: roundNutrient(calculateProportionalValue(selectedQuickFood.protein, base, qty)),
      carbs: roundNutrient(calculateProportionalValue(selectedQuickFood.carbs, base, qty)),
      fats: roundNutrient(calculateProportionalValue(selectedQuickFood.fats, base, qty)),
    };
  }, [selectedQuickFood, quickQty]);

  const handleQuickAddSubmit = async (e) => {
    e.preventDefault();
    if (!quickFoodId || Number(quickQty) <= 0) {
      notify('Please select a food and enter a valid quantity.', 'error');
      return;
    }

    setAddingQuick(true);
    try {
      const res = await addFoodTrack({
        userId: user.id,
        foodId: quickFoodId,
        quantity: Number(quickQty),
      });
      notify(res?.message || 'Food Item Added to Your track', 'success');
      await fetchDashboardData();
    } catch (err) {
      notify(err.userMessage || 'Failed to add food to track.', 'error');
    } finally {
      setAddingQuick(false);
    }
  };

  const displayName = user?.email ? user.email.split('@')[0] : 'there';

  return (
    <div className="page-transition">
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Personalized Overview</div>
          <h1 className="page-title">
            {getGreetingPrefix()}, {displayName}
          </h1>
          <p className="page-subtitle">
            Nutrition telemetry for {formatDisplayDate(selectedDate)}
          </p>
        </div>

        <div className="dashboard-header-controls">
          <label className="date-picker-wrap" aria-label="Select tracking date">
            <Calendar size={16} />
            <input
              type="date"
              className="date-picker-input"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value || getTodayISO())}
            />
          </label>
          <Link to="/add-food" className="btn btn-primary">
            <Plus size={17} />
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
        <Loading message="Calculating your nutrition summary..." />
      ) : (
        <>
          <section className="dashboard-bento-hero" aria-label="Calorie Progress and Macros">
            <CalorieProgress
              consumed={daySummary.calories}
              goal={calorieGoal}
              mealsCount={effectiveDayTracks.length}
              fiber={daySummary.fiber}
              onGoalChange={handleGoalChange}
            />
            <MacroChart
              protein={daySummary.protein}
              carbs={daySummary.carbs}
              fats={daySummary.fats}
            />
          </section>

          <section className="dashboard-macro-strip" aria-label="Macronutrient Breakdown">
            <NutritionCard
              label="Protein Intake"
              value={roundNutrient(daySummary.protein)}
              unit="g"
              icon={Beef}
              tone="primary"
              progress={(daySummary.protein / 120) * 100}
              barColor="var(--color-primary)"
              subtitle="Daily reference: 120g"
            />
            <NutritionCard
              label="Carbohydrates"
              value={roundNutrient(daySummary.carbs)}
              unit="g"
              icon={Wheat}
              tone="accent"
              progress={(daySummary.carbs / 250) * 100}
              barColor="var(--color-accent-dark)"
              subtitle="Daily reference: 250g"
            />
            <NutritionCard
              label="Fat Intake"
              value={roundNutrient(daySummary.fats)}
              unit="g"
              icon={Droplets}
              tone="sage"
              progress={(daySummary.fats / 70) * 100}
              barColor="var(--color-fats)"
              subtitle={`Natural & added sugars: ${roundNutrient(daySummary.sugar)}g`}
            />
          </section>

          <section className="dashboard-lower-grid">
            <div className="dashboard-panel">
              <div className="dashboard-panel-header">
                <div>
                  <h3>7-Day Nutrition Trend</h3>
                  <p className="dashboard-panel-sub">
                    Calculated from your tracked meal logs over the past 7 days
                  </p>
                </div>

                <div className="chart-metric-pills" role="group" aria-label="Chart metric">
                  <button
                    type="button"
                    className={`chart-metric-pill ${trendMetric === 'calories' ? 'active' : ''}`}
                    onClick={() => setTrendMetric('calories')}
                  >
                    Calories
                  </button>
                  <button
                    type="button"
                    className={`chart-metric-pill ${trendMetric === 'protein' ? 'active' : ''}`}
                    onClick={() => setTrendMetric('protein')}
                  >
                    Protein
                  </button>
                </div>
              </div>

              <div className="dashboard-chart-box">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={weeklyProgressData}
                    margin={{ top: 10, right: 12, left: -14, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="nutrifyTrendGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop
                          offset="5%"
                          stopColor={trendMetric === 'calories' ? '#174C3C' : '#F4A261'}
                          stopOpacity={0.3}
                        />
                        <stop
                          offset="95%"
                          stopColor={trendMetric === 'calories' ? '#174C3C' : '#F4A261'}
                          stopOpacity={0.02}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E3E3D8" />
                    <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#5A665E' }} />
                    <YAxis tick={{ fontSize: 12, fill: '#5A665E' }} />
                    <Tooltip
                      formatter={(val) => [
                        trendMetric === 'calories' ? `${val} kcal` : `${val} g`,
                        trendMetric === 'calories' ? 'Calories' : 'Protein',
                      ]}
                      contentStyle={{
                        borderRadius: '10px',
                        border: '1px solid #E3E3D8',
                        fontSize: '0.85rem',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey={trendMetric}
                      stroke={trendMetric === 'calories' ? '#174C3C' : '#D97F36'}
                      strokeWidth={2.5}
                      fill="url(#nutrifyTrendGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="dashboard-panel">
              <div className="dashboard-panel-header">
                <div>
                  <h3>Quick Add Food</h3>
                  <p className="dashboard-panel-sub">Log a serving straight to today&apos;s track</p>
                </div>
              </div>

              {foods.length === 0 ? (
                <div className="empty-state" style={{ padding: '24px' }}>
                  <p>No foods available in catalog yet.</p>
                </div>
              ) : (
                <form className="quick-add-form" onSubmit={handleQuickAddSubmit}>
                  <div className="form-field">
                    <label className="form-label" htmlFor="quick-food-select">
                      Select Dish / Food
                    </label>
                    <select
                      id="quick-food-select"
                      className="form-select"
                      value={quickFoodId}
                      onChange={(e) => {
                        const nextId = e.target.value;
                        setQuickFoodId(nextId);
                        const matched = foodMap[nextId];
                        if (matched) {
                          setQuickQty(String(getFoodServingSize(matched)));
                        }
                      }}
                    >
                      {foods.map((food) => (
                        <option key={food._id} value={food._id}>
                          {food.name} ({food.calories} kcal / {getFoodServingSize(food)}
                          {food.servingUnit || 'g'})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-field">
                    <label className="form-label" htmlFor="quick-food-qty">
                      Quantity ({selectedQuickFood?.servingUnit || 'g'})
                    </label>
                    <input
                      id="quick-food-qty"
                      type="number"
                      min={1}
                      step="any"
                      className="form-input"
                      value={quickQty}
                      onChange={(e) => setQuickQty(e.target.value)}
                      required
                    />
                  </div>

                  <div className="quick-add-preview">
                    <div className="quick-add-preview-item">
                      <span>Calories</span>
                      <strong>{quickPreview.calories} kcal</strong>
                    </div>
                    <div className="quick-add-preview-item">
                      <span>Protein</span>
                      <strong>{quickPreview.protein}g</strong>
                    </div>
                    <div className="quick-add-preview-item">
                      <span>Carbs</span>
                      <strong>{quickPreview.carbs}g</strong>
                    </div>
                    <div className="quick-add-preview-item">
                      <span>Fats</span>
                      <strong>{quickPreview.fats}g</strong>
                    </div>
                  </div>

                  <button type="submit" className="btn btn-primary" disabled={addingQuick}>
                    <Plus size={16} />
                    {addingQuick ? 'Adding...' : 'Add to Track'}
                  </button>
                </form>
              )}
            </div>
          </section>

          <section className="dashboard-panel">
            <div className="dashboard-panel-header">
              <div>
                <h3>Recent Food Activity</h3>
                <p className="dashboard-panel-sub">
                  Meals recorded for {formatDisplayDate(selectedDate)}
                </p>
              </div>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <Link to="/tracking" className="btn btn-ghost">
                  Full History
                </Link>
                <Link to="/foods" className="btn btn-secondary">
                  Explore Foods
                </Link>
              </div>
            </div>

            {effectiveDayTracks.length === 0 ? (
              <div className="empty-state">
                <UtensilsCrossed
                  size={28}
                  style={{ margin: '0 auto 10px', color: 'var(--color-primary)' }}
                />
                <h3>No meals logged for this date</h3>
                <p>Use Quick Add above or browse the Food Explorer to log your meals.</p>
                <Link to="/foods" className="btn btn-primary">
                  Browse Food Catalog
                </Link>
              </div>
            ) : (
              <div className="recent-meals-list">
                {effectiveDayTracks.map((track) => {
                  const calc = calculateTrackNutrition(track, foodMap);
                  const food = calc.food;

                  return (
                    <div key={track._id} className="recent-meal-row">
                      <div className="recent-meal-left">
                        <img
                          src={food?.image || FALLBACK_IMG}
                          alt={food?.name || 'Tracked food'}
                          className="recent-meal-thumb"
                          onError={(e) => {
                            e.currentTarget.src = FALLBACK_IMG;
                          }}
                        />
                        <div>
                          <div className="recent-meal-name">
                            {food ? (
                              <Link to={`/foods/${food._id}`} state={{ food }}>
                                {food.name}
                              </Link>
                            ) : (
                              `Food #${String(track.foodId).slice(-6)}`
                            )}
                          </div>
                          <div className="recent-meal-meta">
                            {calc.quantity} {food?.servingUnit || 'g'} •{' '}
                            {food?.category || 'Tracked Item'}
                          </div>
                        </div>
                      </div>

                      <div className="recent-meal-right">
                        <span className="recent-meal-kcal">{Math.round(calc.calories)} kcal</span>
                        <span className="recent-meal-macros">
                          P: {roundNutrient(calc.protein)}g • C: {roundNutrient(calc.carbs)}g • F:{' '}
                          {roundNutrient(calc.fats)}g
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
