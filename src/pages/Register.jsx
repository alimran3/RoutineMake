import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import {
  HiUser,
  HiMail,
  HiLockClosed,
  HiEye,
  HiEyeOff,
  HiOfficeBuilding,
  HiAcademicCap,
} from 'react-icons/hi';
import { register, clearError } from '../redux/slices/authSlice';
import Button from '../components/common/Button';
import toast from 'react-hot-toast';

const Register = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated, loading, error } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    department: '',
    institution: '',
  });
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
  }, [error, dispatch]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    const { confirmPassword, ...submitData } = formData;
    dispatch(register(submitData));
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'var(--space-4)',
        background: 'var(--gradient-dark)',
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="form-container"
        style={{ width: '100%', maxWidth: '480px' }}
      >
        <div className="form-header">
          <div
            style={{
              width: '60px',
              height: '60px',
              background: 'var(--gradient-primary)',
              borderRadius: 'var(--radius-xl)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto var(--space-4)',
              fontSize: '24px',
              color: 'white',
              fontWeight: 700,
            }}
          >
            T
          </div>
          <h1 className="form-title gradient-text">Create Account</h1>
          <p className="form-subtitle">Join TeachSphere and start managing routines</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label required">Full Name</label>
            <div className="input-group">
              <span className="input-icon">
                <HiUser />
              </span>
              <input
                type="text"
                name="name"
                className="form-input"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label required">Email Address</label>
            <div className="input-group">
              <span className="input-icon">
                <HiMail />
              </span>
              <input
                type="email"
                name="email"
                className="form-input"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label required">Department</label>
              <div className="input-group">
                <span className="input-icon">
                  <HiOfficeBuilding />
                </span>
                <input
                  type="text"
                  name="department"
                  className="form-input"
                  placeholder="e.g., Computer Science"
                  value={formData.department}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label required">Institution</label>
              <div className="input-group">
                <span className="input-icon">
                  <HiAcademicCap />
                </span>
                <input
                  type="text"
                  name="institution"
                  className="form-input"
                  placeholder="e.g., ABC University"
                  value={formData.institution}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label required">Password</label>
              <div className="input-group">
                <span className="input-icon">
                  <HiLockClosed />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  className="form-input"
                  placeholder="Min. 6 characters"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  minLength={6}
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label required">Confirm Password</label>
              <div className="input-group">
                <span className="input-icon">
                  <HiLockClosed />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  className="form-input"
                  placeholder="Confirm password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  className="input-action"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <HiEyeOff /> : <HiEye />}
                </button>
              </div>
            </div>
          </div>

          <div className="form-footer" style={{ marginTop: 'var(--space-6)' }}>
            <Button type="submit" variant="primary" fullWidth loading={loading}>
              Create Account
            </Button>

            <p className="form-footer-text">
              Already have an account? <Link to="/login">Sign in</Link>
            </p>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default Register;