import React from 'react';
import { motion } from 'framer-motion';
import { HiCheckCircle, HiXCircle, HiExclamation, HiInformationCircle } from 'react-icons/hi';

const icons = {
  success: HiCheckCircle,
  error: HiXCircle,
  warning: HiExclamation,
  info: HiInformationCircle,
};

const colors = {
  success: '#10b981',
  error: '#ef4444',
  warning: '#f59e0b',
  info: '#3b82f6',
};

const Toast = ({ type = 'info', message, onClose }) => {
  const Icon = icons[type];

  return (
    <motion.div
      initial={{ opacity: 0, x: 100 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 100 }}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--space-3)',
        padding: 'var(--space-4)',
        background: 'var(--glass-bg)',
        backdropFilter: 'blur(20px)',
        border: '1px solid var(--glass-border)',
        borderLeft: `4px solid ${colors[type]}`,
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-lg)',
        minWidth: '300px',
      }}
    >
      <Icon style={{ fontSize: '24px', color: colors[type], flexShrink: 0 }} />
      <span style={{ flex: 1, fontSize: 'var(--font-size-sm)' }}>{message}</span>
      <button
        onClick={onClose}
        style={{
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          color: 'var(--text-muted)',
          padding: '4px',
        }}
      >
        ×
      </button>
    </motion.div>
  );
};

export default Toast;