import { roundNutrient } from '../utils/nutrition';
import './CalorieProgress.css';

export default function CalorieProgress({
  consumed = 0,
  goal = 2000,
  mealsCount = 0,
  fiber = 0,
  onGoalChange,
}) {
  const safeGoal = Math.max(500, Number(goal) || 2000);
  const roundedConsumed = Math.round(consumed);
  const rawPct = Math.round((roundedConsumed / safeGoal) * 100);
  const clampedPct = Math.min(100, Math.max(0, rawPct));
  const remaining = safeGoal - roundedConsumed;

  const size = 164;
  const strokeWidth = 13;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clampedPct / 100) * circumference;

  const ringColor = remaining < 0 ? 'var(--color-accent)' : 'var(--color-secondary)';

  return (
    <div className="calorie-hero-panel">
      <div className="calorie-hero-top">
        <div>
          <div className="calorie-hero-kicker">Energy Telemetry</div>
          <h3>Daily Calorie Intake</h3>
        </div>
        <span className="calorie-hero-target-pill">Goal: {safeGoal} kcal</span>
      </div>

      <div className="calorie-hero-body">
        <div className="calorie-ring-svg-wrap">
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="rgba(255, 255, 255, 0.14)"
              strokeWidth={strokeWidth}
            />
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={ringColor}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
              style={{ transition: 'stroke-dashoffset 0.55s cubic-bezier(0.22, 1, 0.36, 1)' }}
            />
          </svg>
          <div className="calorie-ring-center">
            <span className="calorie-ring-kcal">{roundedConsumed}</span>
            <span className="calorie-ring-caption">kcal • {rawPct}%</span>
          </div>
        </div>

        <div className="calorie-hero-metrics">
          <div className="calorie-metric-tile">
            <span>{remaining >= 0 ? 'Remaining' : 'Over Target'}</span>
            <strong>{Math.abs(remaining)} kcal</strong>
          </div>
          <div className="calorie-metric-tile">
            <span>Meals Logged</span>
            <strong>{mealsCount}</strong>
          </div>
          <div className="calorie-metric-tile">
            <span>Dietary Fiber</span>
            <strong>{roundNutrient(fiber)} g</strong>
          </div>
          <div className="calorie-metric-tile">
            <span>Status</span>
            <strong>
              {roundedConsumed === 0
                ? 'Ready'
                : remaining >= 0
                  ? 'On Track'
                  : 'Over Goal'}
            </strong>
          </div>
        </div>
      </div>

      {onGoalChange && (
        <div className="calorie-goal-editor">
          <label htmlFor="daily-calorie-goal">Daily Calorie Target (kcal)</label>
          <input
            id="daily-calorie-goal"
            type="number"
            min={800}
            max={6000}
            step={50}
            value={safeGoal}
            onChange={(e) => onGoalChange(Number(e.target.value) || 2000)}
            className="calorie-goal-input"
          />
        </div>
      )}
    </div>
  );
}
