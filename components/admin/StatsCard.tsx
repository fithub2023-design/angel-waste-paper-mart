type StatsCardProps = {
  label: string;
  value: string | number;
  accent?: string;
};

export default function StatsCard({ label, value, accent }: StatsCardProps) {
  const colorClass = accent || 'text-gray-900';
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5">
      <p className="text-sm text-gray-500 mb-1">{label}</p>
      <p className={'text-2xl font-bold ' + colorClass}>{value}</p>
    </div>
  );
}