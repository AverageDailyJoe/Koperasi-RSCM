export function Progress({ value }) {
  return (
    <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
      <div
        className="h-3 bg-blue-600 transition-all"
        style={{ width: `${value}%` }}
      />
    </div>
  );
}
