import React, { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";

import api from "../../Services/api";
import { apiError } from "../../utils/format";
import { isSuperAdmin } from "../Context/AdminAuth";
import { AdminHeader, EmptyRow, Pager, Panel, SearchInput, Table } from "../AdminUI";

const PAGE_SIZE = 10;
const isSuper = (u) => String(u.role).toLowerCase() === "superadmin";
const isAdmin = (u) => String(u.role).toLowerCase() === "admin";

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const canManage = isSuperAdmin(); // role & block endpoints are SuperAdmin-only

  useEffect(() => {
    api
      .get("/admin/users")
      .then((res) => setUsers(res.data.data || []))
      .catch((err) => toast.error(apiError(err, "Couldn't load users")))
      .finally(() => setLoading(false));
  }, []);

  const changeRole = async (user) => {
    if (isSuper(user)) return;
    const newRole = isAdmin(user) ? "User" : "Admin";
    if (!window.confirm(`Make ${user.firstName} ${newRole === "Admin" ? "an admin" : "a regular customer"}?`)) return;
    try {
      await api.put(`/admin/users/${user.id}/role?role=${newRole}`);
      setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, role: newRole } : u)));
      toast.success("Role updated");
    } catch (err) {
      toast.error(apiError(err, "Failed to change role"));
    }
  };

  const toggleBlock = async (user) => {
    if (isSuper(user)) return;
    try {
      await api.put(`/admin/users/${user.id}/${user.isBlocked ? "unblock" : "block"}`);
      setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, isBlocked: !u.isBlocked } : u)));
      toast.success(user.isBlocked ? "User unblocked" : "User blocked");
    } catch (err) {
      toast.error(apiError(err, "Failed to update user"));
    }
  };

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().includes(q));
  }, [users, search]);
  const rows = visible.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <>
      <AdminHeader
        title="Customers"
        subtitle={canManage ? "Manage roles and account access" : "Only a SuperAdmin can change roles or block accounts"}
      />
      <Panel>
        <div className="border-b border-neutral-200 p-4">
          <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search by name or email" />
        </div>
        <Table head={["Name", "Email", "Role", "Status", ...(canManage ? [{ label: "Actions", align: "right" }] : [])]}>
          {loading ? (
            <EmptyRow colSpan={5}>Loading…</EmptyRow>
          ) : rows.length === 0 ? (
            <EmptyRow colSpan={5}>No users found.</EmptyRow>
          ) : (
            rows.map((u) => (
              <tr key={u.id} className="hover:bg-neutral-50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-100 text-xs font-bold uppercase">
                      {u.firstName?.[0]}
                      {u.lastName?.[0]}
                    </span>
                    <span className="font-medium">{u.firstName} {u.lastName}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-neutral-600">{u.email}</td>
                <td className="px-4 py-3">
                  <span className={`badge ${isSuper(u) ? "bg-ink text-brand" : isAdmin(u) ? "bg-brand text-ink" : "bg-neutral-100 text-neutral-700"}`}>{u.role}</span>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-xs font-semibold ${u.isBlocked ? "text-red-600" : "text-emerald-700"}`}>{u.isBlocked ? "Blocked" : "Active"}</span>
                </td>
                {canManage && (
                  <td className="px-4 py-3">
                    {!isSuper(u) && (
                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => changeRole(u)} className="btn btn-outline btn-sm">
                          {isAdmin(u) ? "Remove admin" : "Make admin"}
                        </button>
                        <button type="button" onClick={() => toggleBlock(u)} className={`btn btn-sm ${u.isBlocked ? "btn-outline" : "btn-danger"}`}>
                          {u.isBlocked ? "Unblock" : "Block"}
                        </button>
                      </div>
                    )}
                  </td>
                )}
              </tr>
            ))
          )}
        </Table>
        <Pager page={page} total={visible.length} pageSize={PAGE_SIZE} onPage={setPage} />
      </Panel>
    </>
  );
};

export default AdminUsers;
