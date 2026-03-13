const colorClasses = {
  primary: 'bg-primary-500',
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-500',
  red: 'bg-red-500',
  purple: 'bg-purple-500',
  blue: 'bg-blue-500',
};

export default function BarChart({ data, labelKey, valueKey, color = 'primary', showValues = true }) {
  if (!data || data.length === 0) return null;
  const max = Math.max(...data.map(d => d[valueKey]), 1);
  const barColor = colorClasses[color] || colorClasses.primary;

  return (
    <div className="space-y-3">
      {data.map((item, i) => (
        <div key={i}>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-gray-600 capitalize">{item[labelKey] || 'Unknown'}</span>
            {showValues && <span className="font-medium text-gray-900">{item[valueKey]}</span>}
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2.5">
            <div
              className={`${barColor} h-2.5 rounded-full transition-all duration-700`}
              style={{ width: `${Math.max((item[valueKey] / max) * 100, 2)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
