import { useEffect, useState } from "react";
import MainLayout from "../layout/MainLayout";
import { fetchProviders, updateProvider, deleteProvider } from "../api/providers.api";

export default function Providers() {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedProviderId, setSelectedProviderId] = useState("");
  const [form, setForm] = useState({
    specialization: "",
    experienceYears: "",
    consultationFee: "",
  });

  const loadProviders = async (signal) => {
    setLoading(true);
    try {
      const data = await fetchProviders();
      if (!signal?.aborted) setProviders(data);
    } catch {
      if (!signal?.aborted) setError("Failed to load providers");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    loadProviders(controller.signal);
    return () => controller.abort();
  }, []);

  const handleAddDetails = async (e) => {
    e.preventDefault();
    setError("");

    if (!selectedProviderId) {
      setError("Please select a provider");
      return;
    }

    try {
      await updateProvider(selectedProviderId, {
        specialization: form.specialization,
        experienceYears: Number(form.experienceYears),
        consultationFee: Number(form.consultationFee),
      });
      setSelectedProviderId("");
      setForm({ specialization: "", experienceYears: "", consultationFee: "" });
      loadProviders();
    } catch (err) {
      setError(err.response?.data?.error || "Update failed");
    }
  };

  const toggleStatus = async (p) => {
    try {
      await updateProvider(p._id, { isActive: !p.isActive });
      loadProviders();
    } catch {
      alert("Failed to update status");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure?")) return;
    await deleteProvider(id);
    loadProviders();
  };

  return (
    <MainLayout>
      <h2 className="text-2xl font-bold mb-6">Manage Providers</h2>

      {/* ADD DETAILS FORM */}
      {/* ADD DETAILS FORM */}
<form
  onSubmit={handleAddDetails}
  className="bg-white p-6 rounded shadow mb-6 grid grid-cols-1 md:grid-cols-4 gap-4"
>
  <div className="flex flex-col">
    <label className="text-sm font-medium mb-1">Provider</label>
    <select
      className="border p-2 rounded"
      value={selectedProviderId}
      onChange={(e) => setSelectedProviderId(e.target.value)}
    >
      <option value="">Select Provider</option>
      {providers.map((p) => (
        <option key={p._id} value={p._id}>
          {p.name} ({p.email})
        </option>
      ))}
    </select>
  </div>

  <div className="flex flex-col">
    <label className="text-sm font-medium mb-1">Specialization</label>
    <input
      type="text"
      className="border p-2 rounded"
      placeholder="e.g. Cardiologist"
      value={form.specialization}
      onChange={(e) =>
        setForm({ ...form, specialization: e.target.value })
      }
    />
  </div>

  <div className="flex flex-col">
    <label className="text-sm font-medium mb-1">Experience (Years)</label>
    <input
      type="number"
      className="border p-2 rounded"
      placeholder="e.g. 10"
      value={form.experienceYears}
      onChange={(e) =>
        setForm({ ...form, experienceYears: e.target.value })
      }
    />
  </div>

  <div className="flex flex-col">
    <label className="text-sm font-medium mb-1">Consultation Fee</label>
    <input
      type="number"
      className="border p-2 rounded"
      placeholder="e.g. 500"
      value={form.consultationFee}
      onChange={(e) =>
        setForm({ ...form, consultationFee: e.target.value })
      }
    />
  </div>

  <div className="md:col-span-4 flex justify-end">
    <button
      type="submit"
      className="bg-blue-600 text-white px-6 py-2 rounded"
    >
      Add / Update Details
    </button>
  </div>
</form>


      {error && <p className="text-red-600 mb-4">{error}</p>}
      {loading && <p className="text-gray-500">Loading providers...</p>}

      {/* PROVIDERS TABLE */}
      {!loading && !error && (
        <div className="bg-white rounded shadow overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-100 text-sm uppercase">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Specialization</th>
                <th className="px-4 py-3">Experience Years</th>
                <th className="px-4 py-3">Consultation Fee</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {providers.map((p) => (
                <tr key={p._id} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-3">{p.name}</td>
                  <td className="px-4 py-3">{p.email}</td>
                  <td className="px-4 py-3">{p.specialization || "-"}</td>
                  <td className="px-4 py-3">{p.experienceYears || "-"}</td>
                  <td className="px-4 py-3">{p.consultationFee || "-"}</td>
                  <td className="px-4 py-3">
                    <button
                      className={`px-3 py-1 rounded text-white ${
                        p.isActive ? "bg-green-600" : "bg-red-600"
                      }`}
                      onClick={() => toggleStatus(p)}
                    >
                      {p.isActive ? "Active" : "Inactive"}
                    </button>
                  </td>
                  <td className="px-4 py-3 flex gap-2">
                    <button
                      className="text-red-600 text-sm"
                      onClick={() => handleDelete(p._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {providers.length === 0 && (
                <tr>
                  <td colSpan="7" className="p-6 text-center text-gray-500">
                    No providers found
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
