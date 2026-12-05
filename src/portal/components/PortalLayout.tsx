import { NavLink, Outlet } from 'react-router-dom';
import { useReferrals } from '../../shared/api/live';
import { serviceLabel } from '../../shared/catalog';
import { Login } from '../pages/Login';
import { useSession } from '../session';
import { STAFF } from '../staff';

export function PortalLayout() {
  const { mode, staff, ready, switchStaff, signOut } = useSession();
  const { data: referrals } = useReferrals(staff);

  return (
    <div className="portal">
      <header className="portal-header">
        <div className="brand">
          <strong>Tell It Once</strong>
          <span>Service portal{mode === 'supabase' ? ' · live' : ' · local demo'}</span>
        </div>
        {staff && (
          <nav>
            <NavLink to="/" end>
              Open a shared story
            </NavLink>
            <NavLink to="/inbox">
              Referrals <span className="count">{referrals.length}</span>
            </NavLink>
          </nav>
        )}
        {mode === 'mock' && staff && (
          <label className="staff-switch">
            <span className="sr-only">Signed in as</span>
            <select value={staff.id} onChange={(e) => switchStaff(e.target.value)}>
              {STAFF.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} · {serviceLabel(s.service, 'en')}
                </option>
              ))}
            </select>
          </label>
        )}
        {mode === 'supabase' && staff && (
          <div className="row staff-switch">
            <span>
              {staff.name} · {serviceLabel(staff.service, 'en')}
            </span>
            <button type="button" className="btn ghost small light" onClick={() => void signOut()}>
              Sign out
            </button>
          </div>
        )}
      </header>
      <main className="portal-main">{!ready ? <p className="muted">Loading…</p> : staff ? <Outlet /> : <Login />}</main>
      <footer className="portal-footer">
        Demo with synthetic data. Every opening is logged and shown to the survivor.
      </footer>
    </div>
  );
}
