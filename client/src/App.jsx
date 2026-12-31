import { useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import TasksPage from './pages/TasksPage';

function App() {
  const { user, checking } = useAuth();

  if (checking) {
    return <div className="page-loader">Loading...</div>;
  }

  return user ? <TasksPage /> : <AuthPage />;
}

export default App;
