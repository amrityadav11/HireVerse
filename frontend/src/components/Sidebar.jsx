import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  UserCheck,
  Building,
  Briefcase,
  FileCheck,
  Sparkles,
  Map,
  Users,
  CreditCard,
  MessageSquare,
  ShieldCheck,
  Target
} from 'lucide-react';

export default function Sidebar({ role }) {
  const getLinks = () => {
    switch (role) {
      case 'seeker':
        return [
          { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { to: '/profile', label: 'My Profile', icon: UserCheck },
          { to: '/applications', label: 'Applications', icon: FileCheck },
          { to: '/ai-review', label: 'AI Resume Review', icon: Sparkles },
          { to: '/ai-roadmap', label: 'AI Career Roadmap', icon: Map },
          { to: '/ai-mock', label: 'AI Mock Interview', icon: Target },
          { to: '/chat', label: 'Recruiter Chat', icon: MessageSquare },
        ];
      case 'recruiter':
        return [
          { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { to: '/company-profile', label: 'Company Profile', icon: Building },
          { to: '/post-job', label: 'Post a Job', icon: Briefcase },
          { to: '/recruiter-jobs', label: 'Manage Jobs', icon: Briefcase },
          { to: '/chat', label: 'Candidate Chat', icon: MessageSquare },
        ];
      case 'agency':
        return [
          { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { to: '/agency-profile', label: 'Agency Profile', icon: Building },
          { to: '/agency-clients', label: 'Client Companies', icon: Building },
          { to: '/post-job', label: 'Submit Job Placement', icon: Briefcase },
          { to: '/chat', label: 'Candidate Chat', icon: MessageSquare },
        ];
      case 'admin':
        return [
          { to: '/dashboard', label: 'Analytics', icon: LayoutDashboard },
          { to: '/admin/verifications', label: 'Verifications', icon: ShieldCheck },
          { to: '/admin/users', label: 'User Operations', icon: Users },
          { to: '/admin/subscriptions', label: 'Subscription Manager', icon: CreditCard },
        ];
      default:
        return [];
    }
  };

  const links = getLinks();

  return (
    <aside className="w-64 border-r border-slate-900 bg-slate-950/60 min-h-[calc(100vh-73px)] p-6">
      <div className="space-y-1">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-primary-500/10 text-primary-400 border border-primary-500/20'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 border border-transparent'
                }`
              }
            >
              <Icon size={18} />
              {link.label}
            </NavLink>
          );
        })}
      </div>
    </aside>
  );
}
