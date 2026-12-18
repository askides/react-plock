type Option<V> = { value: V; label: string };

export function Segmented<V extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: V;
  options: Option<V>[];
  onChange: (value: V) => void;
}) {
  return (
    <div className="control" role="radiogroup" aria-label={label}>
      <span className="control-label">{label}</span>
      <div className="segmented">
        {options.map((option) => {
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={option.value === value}
              onClick={() => {
                onChange(option.value);
              }}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
