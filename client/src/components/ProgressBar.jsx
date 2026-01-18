function ProgressBar({ progress, paused, done }) {
  const percentage = Math.min(progress * 100, 100);

  let barColor = 'bg-blue-500';
  if (done) {
    barColor = 'bg-green-500';
  } else if (paused) {
    barColor = 'bg-yellow-500';
  }

  return (
    <div className="w-full bg-gray-700 rounded-full h-2.5 overflow-hidden">
      <div
        className={`h-full rounded-full transition-all duration-300 ${barColor}`}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}

export default ProgressBar;
