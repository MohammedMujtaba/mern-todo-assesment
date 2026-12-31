function Stats({ stats }) {
  if (!stats) return null;

  const percent = stats.total ? Math.round((stats.completed / stats.total) * 100) : 0;

  const items = [
    { label: 'Total', value: stats.total },
    { label: 'Pending', value: stats.pending },
    { label: 'Completed', value: stats.completed },
    { label: 'Overdue', value: stats.overdue, danger: stats.overdue > 0 },
  ];

  return (
    <section className="stats">
      <div className="stats-grid">
        {items.map((item) => (
          <div key={item.label} className={`stat ${item.danger ? 'stat-danger' : ''}`}>
            <span className="stat-value">{item.value}</span>
            <span className="stat-label">{item.label}</span>
          </div>
        ))}
      </div>

      <div className="progress-row">
        <div className="progress">
          <div className="progress-bar" style={{ width: `${percent}%` }} />
        </div>
        <span className="muted">{percent}% done</span>
      </div>

      <div className="muted small">
        Personal: {stats.personal} · Professional: {stats.professional}
      </div>
    </section>
  );
}

export default Stats;
