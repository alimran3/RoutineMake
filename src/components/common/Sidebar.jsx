import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import {
  HiHome,
  HiOfficeBuilding,
  HiUserGroup,
  HiCalendar,
  HiDocumentText,
  HiChartBar,
  HiCog,
} from 'react-icons/hi';
import { setSidebarOpen } from '../../redux/slices/uiSlice';

const menuItems = [
  {
    title: 'Main',
    items: [
      { name: 'Dashboard', icon: HiHome, path: '/' },
      { name: 'Routine Maker', icon: HiCalendar, path: '/routine', badge: 'New' },
    ],
  },
  {
    title: 'Management',
    items: [
      { name: 'Rooms & Labs', icon: HiOfficeBuilding, path: '/rooms' },
      { name: 'Sections', icon: HiUserGroup, path: '/sections' },
    ],
  },
  {
    title: 'Reports',
    items: [
      { name: 'Export PDF', icon: HiDocumentText, path: '/export' },
      { name: 'Analytics', icon: HiChartBar, path: '/analytics' },
    ],
  },
];

const Sidebar = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const { sidebarOpen } = useSelector((state) => state.ui);
  const { user } = useSelector((state) => state.auth);

  const closeSidebarOnMobile = () => {
    if (window.innerWidth < 992) {
      dispatch(setSidebarOpen(false));
    }
  };

  return (
    <>
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        {menuItems.map((section, sectionIndex) => (
          <div key={sectionIndex} className="sidebar-section">
            <div className="sidebar-section-title">{section.title}</div>
            <nav className="sidebar-nav">
              {section.items.map((item, itemIndex) => (
                <NavLink
                  key={itemIndex}
                  to={item.path}
                  className={({ isActive }) =>
                    `sidebar-link ${isActive ? 'active' : ''}`
                  }
                  onClick={closeSidebarOnMobile}
                >
                  <span className="sidebar-link-icon">
                    <item.icon />
                  </span>
                  <span>{item.name}</span>
                  {item.badge && (
                    <span className="sidebar-link-badge">{item.badge}</span>
                  )}
                </NavLink>
              ))}
            </nav>
          </div>
        ))}

        <div className="sidebar-footer">
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''}`
            }
            onClick={closeSidebarOnMobile}
          >
            <span className="sidebar-link-icon">
              <HiCog />
            </span>
            <span>Settings</span>
          </NavLink>
          
          <div className="sidebar-user">
            <div className="sidebar-user-avatar">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.name}</div>
              <div className="sidebar-user-role">{user?.department}</div>
            </div>
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="sidebar-overlay active"
          onClick={() => dispatch(setSidebarOpen(false))}
        />
      )}
    </>
  );
};

export default Sidebar;