import React, { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { logout } from '../redux/slices/authSlice';
import { Briefcase, MessageSquare, ShieldAlert, Sparkles, LogOut, User as UserIcon, Bell } from 'lucide-react';
import { api } from '../services/api';

export default function Navbar({ onOpenPremium }) {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const dropdownRef = useRef(null);

  const fetchNotifications = async () => {
    try {
      const res = await api.getNotifications();
      if (res.success) {
        setNotifications(res.data);
      }
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchNotifications();
      // Poll notifications every 15 seconds
      const interval = setInterval(fetchNotifications, 15000);
      return () => clearInterval(interval);
    } else {
      setNotifications([]);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkRead = async (id, link) => {
    try {
      await api.markNotificationRead(id);
      fetchNotifications();
      if (link) {
        navigate(link);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.markAllNotificationsRead();
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-slate-800 bg-slate-950/85 backdrop-blur-md px-6 py-4 flex items-center justify-between">
      {/* Brand logo */}
      <Link to="/" className="flex items-center gap-2 group">
        <div className="bg-primary-500 p-2 rounded-xl text-white shadow-lg shadow-primary-500/20 group-hover:scale-105 transition-transform duration-300">
          <Briefcase size={22} className="stroke-[2.5]" />
        </div>
        <span className="text-xl font-bold bg-gradient-to-r from-white via-slate-200 to-primary-400 bg-clip-text text-transparent tracking-tight">
          Hire<span className="text-primary-500">Verse</span>
        </span>
      </Link>

      {/* Navigation links */}
      <div className="flex items-center gap-6">
        <Link to="/jobs" className="text-sm font-medium text-slate-300 hover:text-white transition-colors">
          Browse Jobs
        </Link>
        {isAuthenticated && (
          <>
            <Link to="/chat" className="relative p-2 text-slate-400 hover:text-white transition-colors">
              <MessageSquare size={20} />
            </Link>

            {/* Notification Bell */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 text-slate-400 hover:text-white transition-colors focus:outline-none flex items-center justify-center"
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4.5 h-4.5 bg-red-500 text-white rounded-full flex items-center justify-center text-[9px] font-bold shadow-md shadow-red-500/25">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-3 w-80 max-h-96 overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900/95 p-4 shadow-2xl z-50 space-y-3 backdrop-blur-md">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                    <span className="text-xs font-bold text-slate-200">Notifications</span>
                    {unreadCount > 0 && (
                      <button
                        onClick={handleMarkAllRead}
                        className="text-[10px] font-semibold text-primary-400 hover:text-primary-300 transition-colors"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="space-y-2">
                    {notifications.length === 0 ? (
                      <p className="text-center text-[11px] text-slate-500 py-6">No notifications yet</p>
                    ) : (
                      notifications.map(n => (
                        <div
                          key={n._id}
                          onClick={() => handleMarkRead(n._id, n.link)}
                          className={`p-2.5 rounded-xl border text-xs cursor-pointer transition-all ${
                            n.isRead
                              ? 'bg-slate-950/20 border-slate-900 text-slate-400 hover:bg-slate-950/30'
                              : 'bg-primary-500/10 border-primary-500/20 text-slate-200 hover:bg-primary-500/20'
                          }`}
                        >
                          <div className="flex justify-between items-start gap-1">
                            <span className="font-semibold text-slate-200">{n.title}</span>
                            <span className="text-[9px] text-slate-500">{new Date(n.createdAt).toLocaleDateString()}</span>
                          </div>
                          <p className="text-[10px] mt-1 leading-normal text-slate-400">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Premium action link for seeker */}
            {user?.role === 'seeker' && (
              <button
                onClick={onOpenPremium}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-gradient-to-r from-amber-500 via-orange-500 to-yellow-500 text-slate-950 hover:brightness-110 transition-all duration-300 shadow-md shadow-orange-500/10"
              >
                <Sparkles size={14} className="fill-current" />
                Go Premium
              </button>
            )}

            {/* Recruiter subscription tag */}
            {user?.role === 'recruiter' && (
              <span className="px-2.5 py-1 text-xs font-semibold rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                Recruiter Portal
              </span>
            )}

            {/* Agency Portal tag */}
            {user?.role === 'agency' && (
              <span className="px-2.5 py-1 text-xs font-semibold rounded bg-teal-500/10 text-teal-400 border border-teal-500/20">
                Agency Account
              </span>
            )}

            {/* Admin Tag */}
            {user?.role === 'admin' && (
              <Link to="/admin" className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded bg-red-500/10 text-red-400 border border-red-500/20">
                <ShieldAlert size={12} />
                Admin Dashboard
              </Link>
            )}

            {/* User details and profile link */}
            {user && (
              <div className="flex items-center gap-4 pl-4 border-l border-slate-800">
                <Link to="/dashboard" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                  <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-primary-400 font-semibold border border-slate-700">
                    {user.name?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <div className="hidden md:block text-left">
                    <p className="text-xs font-semibold text-slate-200">{user.name}</p>
                    <p className="text-[10px] text-slate-400 capitalize">{user.role}</p>
                  </div>
                </Link>

                <button
                  onClick={handleLogout}
                  className="p-2 text-slate-400 hover:text-red-400 transition-colors rounded-lg hover:bg-slate-900"
                  title="Logout"
                >
                  <LogOut size={18} />
                </button>
              </div>
            )}
          </>
        )}

        {!isAuthenticated && (
          <div className="flex items-center gap-4">
            <Link to="/login" className="text-sm font-medium text-slate-400 hover:text-white transition-colors">
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-4 py-2 text-sm font-semibold text-white bg-primary-600 hover:bg-primary-500 rounded-xl transition-all duration-300 shadow-lg shadow-primary-600/10"
            >
              Get Started
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}
