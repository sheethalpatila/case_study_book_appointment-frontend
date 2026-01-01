import { useEffect, useState } from "react";
import MainLayout from "../layout/MainLayout";
import { fetchUsers, createUser, updateUser, deleteUser } from "../api/users.api";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "USER", age: "" });
  const [editId, setEditId] = useState(null);

  const loadUsers = async (signal) => {
    setLoading(true);
    try {
      const data = await fetchUsers();
      if (!signal?.aborted) setUsers(data);
    } catch {
      if (!signal?.aborted) setError("Failed to load users");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    loadUsers(controller.signal);
    return () => controller.abort();
  }, []);

  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.name || !form.email || (!editId && !form.password)) {
      setError("Name, email, and password (for new user) are required");
      return;
    }
    if (!isValidEmail(form.email)) {
      setError("Invalid email format");
      return;
    }

    try {
      if (editId) {
        await updateUser(editId, form);
        setEditId(null);
      } else {
        await createUser(form);
      }

      setForm({ name: "", email: "", password: "", role: "USER", age: "" });
      loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Operation failed");
    }
  };

  const handleEdit = (user) => {
    setEditId(user._id);
    setForm({
      name: user.name,
      email: user.email,
      role: user.role,
      age: user.age || "",
      password: "",
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure?")) return;
    await deleteUser(id);
    loadUsers();
  };

  return (
    <MainLayout>
      <h2 className="text-2xl font-bold mb-6">User Management</h2>

      {/* FORM */}
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow mb-6 grid grid-cols-1 md:grid-cols-6 gap-4">
        <div className="flex flex-col">
          <label className="mb-1 font-medium" htmlFor="name">Name *</label>
          <input id="name" className="border p-2 rounded" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
        </div>

        <div className="flex flex-col">
          <label className="mb-1 font-medium" htmlFor="email">Email *</label>
          <input id="email" type="email" className="border p-2 rounded" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
        </div>

        {!editId && (
          <div className="flex flex-col">
            <label className="mb-1 font-medium" htmlFor="password">Password *</label>
            <input id="password" type="password" className="border p-2 rounded" value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
          </div>
        )}

        <div className="flex flex-col">
          <label className="mb-1 font-medium" htmlFor="role">Role</label>
          <select id="role" className="border p-2 rounded" value={form.role} onChange={e => setForm({...form, role: e.target.value})}>
            <option value="USER">USER</option>
            <option value="PROVIDER">PROVIDER</option>
            <option value="ADMIN">ADMIN</option>
          </select>
        </div>

        <div className="flex flex-col">
          <label className="mb-1 font-medium" htmlFor="age">Age</label>
          <input id="age" type="number" className="border p-2 rounded" value={form.age} onChange={e => setForm({...form, age: e.target.value})} />
        </div>

        <div className="flex flex-col justify-end">
          <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded w-full">{editId ? "Update" : "Add"}</button>
        </div>
      </form>

      {error && <p className="text-red-600 mb-4">{error}</p>}
      {loading && <p className="text-gray-500">Loading users...</p>}

      {/* TABLE */}
      {!loading && !error && (
        <div className="bg-white rounded shadow overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-100 text-sm uppercase">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Age</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-3">{u.name}</td>
                  <td className="px-4 py-3">{u.role}</td>
                  <td className="px-4 py-3">{u.age || "-"}</td>
                  <td className="px-4 py-3">{u.email}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3 flex gap-2">
                    <button className="text-blue-600 text-sm" onClick={() => handleEdit(u)}>Edit</button>
                    <button className="text-red-600 text-sm" onClick={() => handleDelete(u._id)}>Delete</button>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan="6" className="p-6 text-center text-gray-500">
                    No users found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </MainLayout>
  );
}
