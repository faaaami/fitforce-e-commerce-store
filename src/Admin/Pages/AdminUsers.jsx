import React, { useEffect, useState } from "react";
import api from "../../Services/api";
import { RiSearchLine, RiShieldUserLine, RiUserLine, RiLock2Line, RiLockUnlockLine, RiUserSettingsLine } from "react-icons/ri";

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 6;

  const role = JSON.parse(localStorage.getItem("user") || "{}")?.role;
  const isSuperAdmin = (role || "").toLowerCase().trim() === "superadmin";

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const res = await api.get("/admin/users");
        setUsers(res.data.data || []);
      } catch (err) { console.log(err); } finally { setLoading(false); }
    };
    fetchUsers();
  }, []);

  const changeRole = async (user) => {
    if (user.role === "SuperAdmin") return alert("Cannot change SuperAdmin role");
    const newRole = user.role === "Admin" ? "User" : "Admin";
    try {
      await api.put(`/admin/users/${user.id}/role?role=${newRole}`);
      setUsers(prev => prev.map(u => u.id === user.id ? { ...u, role: newRole } : u));
    } catch (err) { alert("Failed to change role"); }
  };

  const toggleBlock = async (user) => {
    if (user.role === "SuperAdmin") return alert("Cannot block SuperAdmin");
    try {
      user.isBlocked ? await api.put(`/admin/users/${user.id}/unblock`) : await api.put(`/admin/users/${user.id}/block`);
      setUsers(prev => prev.map(u => u.id === user.id ? { ...u, isBlocked: !u.isBlocked } : u));
    } catch (err) { alert("Failed to update user"); }
  };

  const filteredUsers = users.filter(u => 
    `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().includes(search.toLowerCase())
  );

  const currentUsers = filteredUsers.slice((currentPage - 1) * usersPerPage, currentPage * usersPerPage);

  return (
    <div className="p-6 bg-[#F9FAFB] min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-black text-black">System Users</h1>
          <p className="text-gray-500 text-sm">Manage user access and permissions</p>
        </div>
        <div className="relative w-full md:w-80">
          <RiSearchLine className="absolute left-3 top-3.5 text-gray-400" />
          <input 
            placeholder="Search by name or email..." 
            value={search} 
            onChange={(e) => {setSearch(e.target.value); setCurrentPage(1);}}
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-yellow-400"
          />
        </div>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total Users", val: users.length, color: "text-black" },
          { label: "Admins", val: users.filter(u => u.role === "Admin").length, color: "text-blue-600" },
          { label: "Standard Users", val: users.filter(u => u.role === "User").length, color: "text-gray-600" },
          { label: "Blocked", val: users.filter(u => u.isBlocked).length, color: "text-red-600" },
        ].map((s, i) => (
          <div key={i} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
            <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">{s.label}</p>
            <h2 className={`text-2xl font-black ${s.color} mt-1`}>{s.val}</h2>
          </div>
        ))}
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
        <table className="w-full text-left min-w-[500px]">
          <thead className="bg-gray-100 text-gray-500 text-[10px] uppercase tracking-widest">
            <tr>
              <th className="p-4">User</th>
              <th className="p-4">Role</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {currentUsers.map(user => (
              <tr key={user.id} className="hover:bg-yellow-50/50 transition">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-black text-yellow-400 rounded-full flex items-center justify-center font-bold text-sm">
                      {user.firstName?.charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-gray-900">{user.firstName} {user.lastName}</p>
                      <p className="text-[11px] text-gray-400">{user.email}</p>
                    </div>
                  </div>
                </td>
                <td className="p-4">
                  <span className={`px-3 py-1 rounded-lg text-[10px] font-bold ${user.role === 'SuperAdmin' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'}`}>
                    {user.role}
                  </span>
                </td>
                <td className="p-4">
                  <span className={`px-3 py-1 rounded-lg text-[10px] font-bold ${user.isBlocked ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                    {user.isBlocked ? 'BLOCKED' : 'ACTIVE'}
                  </span>
                </td>
                <td className="p-4 text-right flex justify-end gap-2">
                  {isSuperAdmin && (
                    <>
                      <button onClick={() => changeRole(user)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"><RiUserSettingsLine size={18}/></button>
                      <button onClick={() => toggleBlock(user)} className={`p-2 rounded-lg ${user.isBlocked ? 'text-green-600 hover:bg-green-50' : 'text-red-500 hover:bg-red-50'}`}>
                        {user.isBlocked ? <RiLockUnlockLine size={18}/> : <RiLock2Line size={18}/>}
                      </button>
                    </>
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
};

export default AdminUsers;