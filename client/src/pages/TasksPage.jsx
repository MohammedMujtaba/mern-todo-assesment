import { useState } from 'react';
import Header from '../components/Header';
import Stats from '../components/Stats';
import TaskForm from '../components/TaskForm';
import Filters from '../components/Filters';
import TaskList from '../components/TaskList';
import useTasks from '../hooks/useTasks';
import useDebounce from '../hooks/useDebounce';
import { getErrorMessage } from '../api/client';

function TasksPage() {
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState('manual');
  const [searchText, setSearchText] = useState('');
  const [notice, setNotice] = useState(null);

  const search = useDebounce(searchText);
  const filters = { category, status, sort, search };

  const {
    tasks,
    stats,
    loading,
    error,
    removing,
    reload,
    addTask,
    editTask,
    toggle,
    remove,
    clearCompleted,
    reorder,
  } = useTasks(filters);

  const showNotice = (type, text) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 3000);
  };

  // wraps an action so any api error shows up in the notice bar.
  // returns true/false so components know if it worked
  const withErrors = (fn) => async (...args) => {
    try {
      await fn(...args);
      return true;
    } catch (err) {
      showNotice('error', getErrorMessage(err));
      return false;
    }
  };

  const handleClearCompleted = async () => {
    if (!stats?.completed) return;
    if (!window.confirm(`Delete ${stats.completed} completed task(s)?`)) return;
    try {
      const count = await clearCompleted();
      showNotice('success', `Cleared ${count} completed task(s)`);
    } catch (err) {
      showNotice('error', getErrorMessage(err));
    }
  };

  const canDrag = sort === 'manual' && !search;

  return (
    <>
      <Header />
      <main className="container">
        <Stats stats={stats} />

        <TaskForm onAdd={withErrors(addTask)} />

        <Filters
          category={category}
          onCategory={setCategory}
          status={status}
          onStatus={setStatus}
          sort={sort}
          onSort={setSort}
          search={searchText}
          onSearch={setSearchText}
        />

        {notice && <div className={`alert alert-${notice.type}`}>{notice.text}</div>}

        {error ? (
          <div className="alert alert-error">
            {error}{' '}
            <button className="link-btn" onClick={reload}>
              Try again
            </button>
          </div>
        ) : (
          <TaskList
            tasks={tasks}
            loading={loading}
            removing={removing}
            draggable={canDrag}
            onToggle={withErrors(toggle)}
            onEdit={withErrors(editTask)}
            onDelete={withErrors(remove)}
            onReorder={withErrors(reorder)}
          />
        )}

        <div className="list-footer">
          <span className="muted">
            {stats ? `${stats.pending} pending, ${stats.completed} completed` : ''}
          </span>
          <button
            className="btn btn-ghost"
            onClick={handleClearCompleted}
            disabled={!stats?.completed}
          >
            Clear completed
          </button>
        </div>
      </main>
    </>
  );
}

export default TasksPage;
