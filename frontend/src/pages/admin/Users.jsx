import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Users as UsersIcon, ShieldAlert, CheckCircle, Ban } from 'lucide-react';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await api.getAdminUsers();
      if (res.success) {
        setUsers(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleUpdateStatus = async (id, status) => {
    try {
      const res = await api.updateUserStatus(id, status);
      if (res.success) {
        alert(`User status updated to ${status}`);
        fetchUsers();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) {
    return <div className="text-center py-20 text-slate-500">Loading user registry database...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
          <UsersIcon className="text-primary-400" size={24} />
          User Administration
        </h1>
        <p className="text-sm text-slate-400">Suspend accounts violating platform rules or reactivate audited credentials.</p>
      </div>

      <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/60 text-xs text-slate-400 uppercase font-semibold">
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Role</th>
                <th className="p-4">Account Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850 text-sm text-slate-300">
              {users.map((user) => (
                <tr key={user._id} className="hover:bg-slate-900/20 transition-colors">
                  <td className="p-4 font-bold text-slate-200">{user.name}</td>
                  <td className="p-4 text-xs text-slate-400">{user.email}</td>
                  <td className="p-4 capitalize text-xs text-slate-300">{user.role}</td>
                  <td className="p-4">
                    <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold capitalize ${
                      user.status === 'active'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'bg-red-500/10 text-red-400 border border-red-500/20'
                    }`}>
                      {user.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    {user.status === 'active' ? (
                      <button
                        onClick={() => handleUpdateStatus(user._id, 'suspended')}
                        className="px-2.5 py-1.5 text-xs font-semibold text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 rounded-lg transition-all inline-flex items-center gap-1"
                        title="Suspend Account"
                      >
                        <Ban size={12} />
                        Suspend
                      </button>
                    ) : (
                      <button
                        onClick={() => handleUpdateStatus(user._id, 'active')}
                        className="px-2.5 py-1.5 text-xs font-semibold text-emerald-400 hover:bg-emerald-500/10 border border-transparent hover:border-emerald-500/20 rounded-lg transition-all inline-flex items-center gap-1"
                        title="Reactivate Account"
                      >
                        <CheckCircle size={12} />
                        Activate
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
