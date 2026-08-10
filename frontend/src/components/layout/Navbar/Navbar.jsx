import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { Button } from '../../ui/Button/Button';
import styles from './Navbar.module.css';
import { LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className={styles.navbar}>
      {/* Brand */}
      <div className={styles.brand}>
        <img src="/logo-footer.svg" alt="Pakka Logo" style={{ height: '34px' }} />
        <span className={styles.brandSub}>Exit Management</span>
      </div>

      {user && (
        <>
          {/* Nav Links */}
          <nav className={styles.navLinks}>
            <NavLink
              to="/dashboard"
              className={({ isActive }) => isActive ? styles.activeLink : styles.link}
            >
              Dashboard
            </NavLink>

            {(user.role === 'HR' || user.role === 'Leader') && (
              <NavLink
                to="/exits"
                className={({ isActive }) => isActive ? styles.activeLink : styles.link}
              >
                All Exits
              </NavLink>
            )}

            {['IT', 'HR'].includes(user.role) && (
              <NavLink
                to="/assets"
                className={({ isActive }) => isActive ? styles.activeLink : styles.link}
              >
                Assets
              </NavLink>
            )}

            {['IT', 'HR'].includes(user.role) && (
              <NavLink
                to="/clearances"
                className={({ isActive }) => isActive ? styles.activeLink : styles.link}
              >
                Clearances
              </NavLink>
            )}
          </nav>

          {/* User Info & Logout */}
          <div className={styles.userInfo}>
            <div className={styles.userMeta}>
              <span className={styles.userName}>{user.name}</span>
              <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                <span className={styles.roleBadge}>{user.role === 'Employee' ? 'Member' : user.role}</span>
                {user.sanghCode && (
                  <span style={{ fontSize: '0.75rem', background: '#e0e7ff', color: '#3730a3', padding: '0.1rem 0.4rem', borderRadius: '4px', fontWeight: '500' }}>
                    Sangh: {user.sanghCode}
                  </span>
                )}
              </div>
            </div>
            <Button
              variant="secondary"
              onClick={handleLogout}
              title="Logout"
              className={styles.logoutBtn}
              style={{ padding: '0.45rem 0.65rem' }}
            >
              <LogOut size={17} />
            </Button>
          </div>
          {/* Mobile Menu Toggle */}
          <button className={styles.mobileMenuBtn} onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? <X size={24} color="#FFF" /> : <Menu size={24} color="#FFF" />}
          </button>
        </>
      )}

      {/* Mobile Drawer */}
      {user && isMobileMenuOpen && (
        <div className={styles.mobileDrawer}>
          <nav className={styles.mobileNavLinks}>
            <NavLink to="/dashboard" onClick={() => setIsMobileMenuOpen(false)} className={({ isActive }) => isActive ? styles.activeLink : styles.link}>
              Dashboard
            </NavLink>
            {(user.role === 'HR' || user.role === 'Leader') && (
              <NavLink to="/exits" onClick={() => setIsMobileMenuOpen(false)} className={({ isActive }) => isActive ? styles.activeLink : styles.link}>
                All Exits
              </NavLink>
            )}
            {['IT', 'HR'].includes(user.role) && (
              <NavLink to="/assets" onClick={() => setIsMobileMenuOpen(false)} className={({ isActive }) => isActive ? styles.activeLink : styles.link}>
                Assets
              </NavLink>
            )}
            {['IT', 'HR'].includes(user.role) && (
              <NavLink to="/clearances" onClick={() => setIsMobileMenuOpen(false)} className={({ isActive }) => isActive ? styles.activeLink : styles.link}>
                Clearances
              </NavLink>
            )}
          </nav>
          <div className={styles.mobileUserInfo}>
            <div className={styles.userMeta}>
              <span className={styles.userName}>{user.name}</span>
              <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                <span className={styles.roleBadge}>{user.role === 'Employee' ? 'Member' : user.role}</span>
                {user.sanghCode && (
                  <span style={{ fontSize: '0.75rem', background: '#e0e7ff', color: '#3730a3', padding: '0.1rem 0.4rem', borderRadius: '4px', fontWeight: '500' }}>
                    Sangh: {user.sanghCode}
                  </span>
                )}
              </div>
            </div>
            <Button variant="secondary" onClick={handleLogout} title="Logout" className={styles.logoutBtn} style={{ padding: '0.45rem 0.65rem' }}>
              <LogOut size={17} /> Logout
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
