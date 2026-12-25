interface ProgressBarProps {
  percent: number;
  color?: string;
  heightClass?: string;
  label?: string;
}

export function ProgressBar({
  percent,
  color = "#9ED2B2",
  heightClass = "h-3.5",
  label = "Progresso",
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));

  return (
    <div
      className={`w-full ${heightClass} rounded-full bg-[#F2E9DD] border-[1.5px] border-[#2D232E] overflow-hidden p-[2px]`}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div
        className="h-full rounded-full transition-all duration-500 ease-out"
        style={{
          width: `${clamped > 0 ? Math.max(clamped, 4) : 0}%`,
          backgroundColor: color,
        }}
      />
    </div>
  );
}
