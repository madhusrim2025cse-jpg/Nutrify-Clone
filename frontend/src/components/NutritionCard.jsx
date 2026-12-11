import './NutritionCard.css';

export default function NutritionCard({
  label,
  value,
  unit,
  subtitle,
  icon: Icon,
  tone = 'primary',
  progress,
  barColor = 'var(--color-primary)',
}) {
  const clampedProgress =
    typeof progress === 'number' ? Math.max(0, Math.min(100, progress)) : null;

  return (
    <div className="nutrition-card">
      <div className="nutrition-card-top">
        <span className="nutrition-card-label">{label}</span>
        {Icon && (
          <span className={`nutrition-card-icon tone-${tone}`}>
            <Icon size={18} />
          </span>
        )}
      </div>

      <div className="nutrition-card-value-row">
        <span className="nutrition-card-value">{value}</span>
        {unit && <span className="nutrition-card-unit">{unit}</span>}
      </div>

      {clampedProgress !== null && (
        <div className="nutrition-card-bar-track">
          <div
            className="nutrition-card-bar-fill"
            style={{ width: `${clampedProgress}%`, backgroundColor: barColor }}
          />
        </div>
      )}

      {subtitle && <div className="nutrition-card-sub">{subtitle}</div>}
    </div>
  );
}

