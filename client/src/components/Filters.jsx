const CATEGORIES = ['All', 'Personal', 'Professional'];

function Filters({ category, onCategory, status, onStatus, sort, onSort, search, onSearch }) {
  return (
    <div className="filters">
      <div className="tabs">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            className={`tab ${category === c ? 'active' : ''}`}
            onClick={() => onCategory(c)}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="filter-controls">
        <input
          type="search"
          placeholder="Search tasks..."
          value={search}
          onChange={(e) => onSearch(e.target.value)}
        />
        <select value={status} onChange={(e) => onStatus(e.target.value)}>
          <option value="all">All status</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
        </select>
        <select value={sort} onChange={(e) => onSort(e.target.value)}>
          <option value="manual">My order</option>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="dueDate">Due date</option>
          <option value="title">A - Z</option>
        </select>
      </div>
    </div>
  );
}

export default Filters;
