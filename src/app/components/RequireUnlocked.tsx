import { Navigate, Outlet } from 'react-router-dom';
import { useStore } from '../store';

export function RequireUnlocked() {
  const { unlocked } = useStore();
  return unlocked ? <Outlet /> : <Navigate to="/" replace />;
}
