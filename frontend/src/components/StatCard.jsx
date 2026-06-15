function StatCard({ title, value, icon }) {
  return (
    <div className="stat-card">
      <div className="stat-card-icon">{icon}</div>
      <div>
        <span>{title}</span>
        <strong>{value ?? 0}</strong>
      </div>
    </div>
  );
}

export default StatCard;
