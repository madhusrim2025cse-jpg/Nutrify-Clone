import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { roundNutrient } from '../utils/nutrition';
import './MacroChart.css';

const MACRO_COLORS = {
  Protein: '#174C3C',
  Carbs: '#F4A261',
  Fats: '#7AA682',
};

export default function MacroChart({ protein = 0, carbs = 0, fats = 0 }) {
  const p = roundNutrient(protein);
  const c = roundNutrient(carbs);
  const f = roundNutrient(fats);
  const totalGrams = p + c + f;

  const data = [
    { name: 'Protein', value: p, color: MACRO_COLORS.Protein },
    { name: 'Carbs', value: c, color: MACRO_COLORS.Carbs },
    { name: 'Fats', value: f, color: MACRO_COLORS.Fats },
  ];

  const chartData =
    totalGrams > 0
      ? data
      : [{ name: 'No Data', value: 1, color: '#E3E5DC' }];

  return (
    <div className="macro-chart-card">
      <div className="macro-chart-header">
        <div>
          <h3>Macronutrient Balance</h3>
          <p className="macro-chart-subtitle">
            {totalGrams > 0 ? `${roundNutrient(totalGrams)}g total macros` : 'Log a meal to view breakdown'}
          </p>
        </div>
      </div>

      <div className="macro-chart-body">
        <div className="macro-chart-canvas">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={52}
                outerRadius={82}
                paddingAngle={totalGrams > 0 ? 3 : 0}
                stroke="none"
              >
                {chartData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              {totalGrams > 0 && (
                <Tooltip
                  formatter={(val, name) => [`${val}g`, name]}
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #e3e5dc',
                    fontSize: '0.85rem',
                  }}
                />
              )}
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="macro-legend">
          {data.map((item) => {
            const pct = totalGrams > 0 ? Math.round((item.value / totalGrams) * 100) : 0;
            return (
              <div key={item.name} className="macro-legend-item">
                <div className="macro-legend-left">
                  <span
                    className="macro-legend-dot"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="macro-legend-name">{item.name}</span>
                </div>
                <div className="macro-legend-right">
                  <span className="macro-legend-grams">{item.value}g</span>
                  <span className="macro-legend-pct">{pct}%</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

