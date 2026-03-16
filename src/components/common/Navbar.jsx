import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  HiMenuAlt2, 
  HiSun, 
  HiMoon, 
  HiBell, 
  HiUser, 
  HiCog, 
  HiLogout 
} from 'react-icons/hi';
import { toggleSidebar, toggleDarkMode } from '../../redux/slices/uiSlice';
import { logout } from '../../redux/slices/authSlice';

const Navbar = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { darkMode } = useSelector((state) => state.ui);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    setDropdownOpen(false);
  };

  const getInitials = (name) => {
    return name
      ?.split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || 'U';
  };

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <div className="navbar-brand">
          <button 
            className="navbar-btn menu-toggle"
            onClick={() => dispatch(toggleSidebar())}
          >
            <HiMenuAlt2 />
          </button>
          <Link to="/" className="navbar-brand">
            <div className="navbar-logo">T</div>
            <span className="navbar-title">TeachSphere</span>
          </Link>
        </div>

        <div className="navbar-actions">
          <motion.button
            className="navbar-btn"
            onClick={() => dispatch(toggleDarkMode())}
            whileTap={{ scale: 0.95 }}
          >
            {darkMode ? <HiSun /> : <HiMoon />}
          </motion.button>

          <motion.button 
            className="navbar-btn"
            whileTap={{ scale: 0.95 }}
          >
            <HiBell />
          </motion.button>

          <div className="user-menu">
            <motion.div
              className="user-avatar"
              onClick={() => setDropdownOpen(!dropdownOpen)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {getInitials(user?.name)}
            </motion.div>

            <AnimatePresence>
              {dropdownOpen && (
                <motion.div
                  className="user-dropdown active"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--glass-border)' }}>
                    <div style={{ fontWeight: 600 }}>{user?.name}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{user?.email}</div>
                  </div>
                  <Link to="/profile" className="dropdown-item" onClick={() => setDropdownOpen(false)}>
                    <HiUser /> Profile
                  </Link>
                  <Link to="/settings" className="dropdown-item" onClick={() => setDropdownOpen(false)}>
                    <HiCog /> Settings
                  </Link>
                  <div className="dropdown-divider" />
                  <button className="dropdown-item danger" onClick={handleLogout}>
                    <HiLogout /> Logout
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;