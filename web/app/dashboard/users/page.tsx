"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { useAuthStore } from "@/lib/auth-store";
import { Plus, Edit, Trash2, AlertCircle, Lock, Users as UsersIcon, X } from "lucide-react";

interface User {
  id: number;
  name: string;
  email: string;
  role: "admin" | "cashier" | "warehouse";
  is_active: boolean;
  last_login_at: string | null;
}

export default function UsersPage() {
  const { user: currentUser } = useAuthStore();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [passwordUser, setPasswordUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({ name: "", email: "", password: "", role: "cashier", is_active: true });
  const [passwordData, setPasswordData] = useState({ new_password: "", confirm_password: "" });
  const [error, setError] = useState("");

  useEffect(() => {
    if (currentUser?.role !== "admin") { setError("You do not have permission to access this page"); return; }
    fetchUsers();
  }, [currentUser]);

  const fetchUsers = async () => {
    try { setLoading(true); const response = await api.get("/users"); setUsers(response.data.data.data || response.data.data); } catch (error) { console.error("Error fetching users:", error); setError("Failed to fetch users"); } finally { setLoading(false); }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingUser) { await api.put(`/users/${editingUser.id}`, { name: formData.name, email: formData.email, role: formData.role, is_active: formData.is_active }); }
      else { if (!formData.password) { setError("Password is required for new users"); return; } await api.post("/users", formData); }
      setFormData({ name: "", email: "", password: "", role: "cashier", is_active: true }); setEditingUser(null); setShowModal(false); await fetchUsers();
    } catch (error: unknown) { const err = error as { response?: { data?: { message?: string } } }; setError(err.response?.data?.message || "Failed to save user"); }
  };

  const handleDelete = async (id: number) => {
    if (id === currentUser?.id) { setError("You cannot delete your own account"); return; }
    if (confirm("Are you sure you want to delete this user?")) { try { await api.delete(`/users/${id}`); await fetchUsers(); } catch { setError("Failed to delete user"); } }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordData.new_password) { setError("New password is required"); return; }
    if (passwordData.new_password !== passwordData.confirm_password) { setError("Passwords do not match"); return; }
    if (passwordData.new_password.length < 6) { setError("Password must be at least 6 characters"); return; }
    try { await api.post(`/users/${passwordUser?.id}/change-password`, { new_password: passwordData.new_password }); setError(""); setShowPasswordModal(false); setPasswordData({ new_password: "", confirm_password: "" }); setPasswordUser(null); await fetchUsers(); }
    catch (error: unknown) { const err = error as { response?: { data?: { message?: string } } }; setError(err.response?.data?.message || "Failed to change password"); }
  };

  const handleEdit = (user: User) => { setEditingUser(user); setFormData({ name: user.name, email: user.email, password: "", role: user.role, is_active: user.is_active }); setShowModal(true); };

  const getRoleColor = (role: string) => {
    switch (role) { case "admin": return "bg-indigo-50 text-indigo-700 border border-indigo-200"; case "cashier": return "bg-emerald-50 text-emerald-700 border border-emerald-200"; case "warehouse": return "bg-amber-50 text-amber-700 border border-amber-200"; default: return "bg-slate-50 text-slate-700 border border-slate-200"; }
  };

  const getLoginStatus = (user: User) => user.last_login_at ? { label: "Login", color: "bg-emerald-50 text-emerald-700 border border-emerald-200" } : { label: "Tidak Login", color: "bg-slate-50 text-slate-500 border border-slate-200" };
  const getAccountStatus = (user: User) => user.is_active ? { label: "Active", color: "bg-indigo-50 text-indigo-700 border border-indigo-200" } : { label: "Inactive", color: "bg-rose-50 text-rose-700 border border-rose-200" };

  if (currentUser?.role !== "admin") { return (<div className="p-8 bg-rose-50 border border-rose-200 rounded-2xl"><p className="text-rose-700 text-sm font-medium">You do not have permission to access this page.</p></div>); }

  const inputClass = "w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none text-sm text-slate-900 placeholder:text-slate-400 bg-white transition-all";

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold text-slate-900">Users</h1><p className="text-sm text-slate-500 mt-0.5">Manage user accounts and roles</p></div>
        <button onClick={() => { setEditingUser(null); setFormData({ name: "", email: "", password: "", role: "cashier", is_active: true }); setShowModal(true); }} className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-xl transition-all shadow-lg shadow-indigo-600/20"><Plus size={16} /><span>Add User</span></button>
      </div>

      {error && (<div className="mb-4 p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2.5 text-rose-700 text-sm font-medium animate-fade-in"><AlertCircle size={16} className="flex-shrink-0" /><span>{error}</span></div>)}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center"><div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div><p className="text-sm text-slate-500">Loading users...</p></div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center"><div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-3"><UsersIcon size={20} className="text-slate-400" /></div><p className="text-sm text-slate-500">No users found</p></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr className="bg-slate-50/50 border-b border-slate-100">
                {["Name","Email","Role","Login Status","Account Status","Actions"].map(h => (<th key={h} className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">{h}</th>))}
              </tr></thead>
              <tbody className="divide-y divide-slate-50">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-5 py-3.5 text-sm font-medium text-slate-900">{user.name}</td>
                    <td className="px-5 py-3.5 text-sm text-slate-500">{user.email}</td>
                    <td className="px-5 py-3.5"><span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold capitalize ${getRoleColor(user.role)}`}>{user.role}</span></td>
                    <td className="px-5 py-3.5"><span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold ${getLoginStatus(user).color}`}>{getLoginStatus(user).label}</span></td>
                    <td className="px-5 py-3.5"><span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold ${getAccountStatus(user).color}`}>{getAccountStatus(user).label}</span></td>
                    <td className="px-5 py-3.5"><div className="flex items-center gap-1">
                      <button onClick={() => handleEdit(user)} className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all" title="Edit User"><Edit size={15} /></button>
                      <button onClick={() => { setPasswordUser(user); setPasswordData({ new_password: "", confirm_password: "" }); setError(""); setShowPasswordModal(true); }} className="p-2 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all" title="Change Password"><Lock size={15} /></button>
                      {user.id !== currentUser?.id && (<button onClick={() => handleDelete(user.id)} className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all" title="Delete User"><Trash2 size={15} /></button>)}
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 modal-overlay flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-100">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <div><h2 className="text-lg font-bold text-slate-900">{editingUser ? "Edit User" : "Add User"}</h2><p className="text-xs text-slate-500 mt-0.5">{editingUser ? "Update user details" : "Create a new user account"}</p></div>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400 hover:text-slate-600"><X size={20} /></button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div><label className="block text-xs font-semibold text-slate-700 mb-1.5">Name *</label><input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className={inputClass} required /></div>
              <div><label className="block text-xs font-semibold text-slate-700 mb-1.5">Email *</label><input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className={inputClass} required /></div>
              {!editingUser && (<div><label className="block text-xs font-semibold text-slate-700 mb-1.5">Password *</label><input type="password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} className={inputClass} required /></div>)}
              <div><label className="block text-xs font-semibold text-slate-700 mb-1.5">Role *</label><select value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })} className={inputClass}><option value="cashier">Cashier</option><option value="warehouse">Warehouse</option><option value="admin">Admin</option></select></div>
              <div><label className="flex items-center gap-2.5 cursor-pointer"><input type="checkbox" checked={formData.is_active} onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })} className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" /><span className="text-sm font-medium text-slate-700">Active</span></label></div>
              <div className="flex gap-3 justify-end pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setShowModal(false)} className="px-5 py-2.5 text-sm font-medium rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 transition-all">Cancel</button>
                <button type="submit" className="px-5 py-2.5 text-sm font-medium bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-all shadow-lg shadow-indigo-600/20">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showPasswordModal && (
        <div className="fixed inset-0 modal-overlay flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-100">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <div><h2 className="text-lg font-bold text-slate-900">Change Password</h2><p className="text-xs text-slate-500 mt-0.5">for {passwordUser?.name}</p></div>
              <button onClick={() => { setShowPasswordModal(false); setPasswordData({ new_password: "", confirm_password: "" }); setPasswordUser(null); setError(""); }} className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400 hover:text-slate-600"><X size={20} /></button>
            </div>
            {error && (<div className="p-3.5 m-4 mb-0 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2 text-rose-700 text-sm"><AlertCircle size={14} /><span>{error}</span></div>)}
            <form onSubmit={handleChangePassword} className="p-6 space-y-4">
              <div><label className="block text-xs font-semibold text-slate-700 mb-1.5">New Password *</label><input type="password" value={passwordData.new_password} onChange={(e) => setPasswordData({ ...passwordData, new_password: e.target.value })} className={inputClass} placeholder="Enter new password" required /><p className="text-[10px] text-slate-400 mt-1">Minimum 6 characters</p></div>
              <div><label className="block text-xs font-semibold text-slate-700 mb-1.5">Confirm Password *</label><input type="password" value={passwordData.confirm_password} onChange={(e) => setPasswordData({ ...passwordData, confirm_password: e.target.value })} className={inputClass} placeholder="Confirm new password" required /></div>
              <div className="flex gap-3 justify-end pt-4 border-t border-slate-100">
                <button type="button" onClick={() => { setShowPasswordModal(false); setPasswordData({ new_password: "", confirm_password: "" }); setPasswordUser(null); setError(""); }} className="px-5 py-2.5 text-sm font-medium rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 transition-all">Cancel</button>
                <button type="submit" className="px-5 py-2.5 text-sm font-medium bg-amber-500 hover:bg-amber-600 text-white rounded-xl transition-all shadow-lg shadow-amber-500/20">Change Password</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
