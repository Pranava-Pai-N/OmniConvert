interface TypeFilterProps {
  types: string[];
  /** Empty string means every type. */
  value: string;
  onChange: (type: string) => void;
}

export function TypeFilter({ types, value, onChange }: TypeFilterProps) {
  return (
    <div className="filters types" role="group" aria-label="File type">
      {["", ...types].map((t) => (
        <button key={t} className="filter" aria-pressed={value === t} onClick={() => onChange(t)}>
          {t ? t.toUpperCase() : "All types"}
        </button>
      ))}
    </div>
  );
}
