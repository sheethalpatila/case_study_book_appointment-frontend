import { useEffect, useState } from "react";
import api from "../api/axios";

export default function AppointmentsPage() {
  const [providers, setProviders] = useState([]);
  const [selectedProvider, setSelectedProvider] = useState("");
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState("");

  const [appointments, setAppointments] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [loadingAppointments, setLoadingAppointments] = useState(true);
  const [message, setMessage] = useState("");

  // Reschedule states
  const [showReschedule, setShowReschedule] = useState(false);
  const [rescheduleAppointmentId, setRescheduleAppointmentId] = useState(null);
  const [rescheduleProviderId, setRescheduleProviderId] = useState("");
  const [rescheduleSlots, setRescheduleSlots] = useState([]);
  const [newSlotId, setNewSlotId] = useState("");

  /* ---------------- PROVIDERS ---------------- */
useEffect(() => {
  api.get("/providers/withslots")
    .then(res => setProviders(res.data))
    .catch(() => setMessage("Failed to load providers"));
}, []);

  /* ---------------- SLOTS (BOOKING) ---------------- */
// Fetch providers with slots
useEffect(() => {
  api.get("/providers/withslots")
    .then(res => setProviders(res.data))
    .catch(() => setMessage("Failed to load providers"));
}, []);

// Fetch slots for selected provider
useEffect(() => {
  if (!selectedProvider) return;

  setLoadingSlots(true);
  setSelectedSlot("");

  api.get(`/slots/provider/${selectedProvider}`)
    .then(res => setSlots(res.data))
    .catch(() => setMessage("Failed to load slots"))
    .finally(() => setLoadingSlots(false));
}, [selectedProvider]);


  /* ---------------- APPOINTMENTS ---------------- */
  const fetchAppointments = async () => {
    try {
      const res = await api.get("/appointments/history");
      setAppointments(res.data);
    } catch {
      alert("Failed to load appointments");
    } finally {
      setLoadingAppointments(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  /* ---------------- BOOK ---------------- */
  const bookAppointment = async () => {
    if (!selectedSlot) return;

    try {
      await api.post("/appointments", { slotId: selectedSlot });
      setMessage("✅ Appointment booked successfully");
      fetchAppointments();

      const res = await api.get(`/slots/${selectedProvider}`);
      setSlots(res.data);
      setSelectedSlot("");
    } catch (err) {
      setMessage(err.response?.data?.message || "❌ Slot already booked");
    }
  };

  /* ---------------- CANCEL ---------------- */
  const cancelAppointment = async (id) => {
    if (!window.confirm("Cancel this appointment?")) return;

    try {
      await api.delete(`/appointments/${id}`);
      fetchAppointments();
    } catch (err) {
      alert(err.response?.data?.message || "Cancellation failed");
    }
  };

  /* ---------------- RESCHEDULE ---------------- */
  const openReschedule = (appointment) => {
    setRescheduleAppointmentId(appointment._id);
    setRescheduleProviderId(appointment.providerId);
    setNewSlotId("");
    setShowReschedule(true);
  };

  useEffect(() => {
    if (!rescheduleProviderId) return;

    api.get(`/slots/${rescheduleProviderId}`)
      .then(res => setRescheduleSlots(res.data))
      .catch(() => alert("Failed to load slots"));
  }, [rescheduleProviderId]);

  const confirmReschedule = async () => {
    if (!newSlotId) return;

    try {
      await api.put(
        `/appointments/${rescheduleAppointmentId}/reschedule`,
        { newSlotId }
      );

      setShowReschedule(false);
      fetchAppointments();
    } catch (err) {
      alert(err.response?.data?.message || "Reschedule failed");
    }
  };

  /* ---------------- UI ---------------- */
  return (
    <div className="space-y-8">

      {/* ================= BOOK APPOINTMENT ================= */}
      <div className="bg-white p-6 rounded shadow">
        <h2 className="text-xl font-bold mb-4">Book Appointment</h2>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block mb-1 font-medium">Provider</label>
            <select
              value={selectedProvider}
              onChange={(e) => setSelectedProvider(e.target.value)}
              className="border p-2 rounded w-full"
            >
              <option value="">-- Select Provider --</option>
              {providers.map(p => (
                <option key={p._id} value={p._id}>{p.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block mb-1 font-medium">Slots</label>
<select
  value={selectedSlot}
  onChange={(e) => setSelectedSlot(e.target.value)}
  disabled={!selectedProvider || loadingSlots}
  className="border p-2 rounded w-full disabled:bg-gray-100"
>
  <option value="">
    {loadingSlots ? "Loading..." : "-- Select Slot --"}
  </option>

  {slots.length === 0 && !loadingSlots && (
    <option disabled>No slots available</option>
  )}

  {slots.map(slot => (
    <option key={slot._id} value={slot._id}>
      {slot.time}
    </option>
  ))}
</select>

          </div>

          <button
            onClick={bookAppointment}
            disabled={!selectedSlot}
            className="bg-green-600 disabled:bg-gray-400 text-white px-4 py-2 rounded w-full"
          >
            Book
          </button>
        </div>

        {message && (
          <p className="mt-3 text-center text-sm font-medium">{message}</p>
        )}
      </div>

      {/* ================= APPOINTMENTS TABLE ================= */}
      <div className="bg-white p-6 rounded shadow">
        <h2 className="text-xl font-bold mb-4">My Appointments</h2>

        {loadingAppointments ? (
          <p>Loading...</p>
        ) : appointments.length === 0 ? (
          <p className="text-gray-600">No appointments</p>
        ) : (
          <table className="w-full border-collapse">
            <thead className="bg-gray-100">
              <tr>
                <th className="border px-4 py-2 text-start">Status</th>
                <th className="border px-4 py-2 text-start">Created</th>
                <th className="border px-4 py-2 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map(a => (
                <tr key={a._id} className="hover:bg-gray-50">
                  <td className="border px-4 py-2 font-medium">{a.status}</td>
                  <td className="border px-4 py-2 text-sm">
                    {new Date(a.createdAt).toLocaleString()}
                  </td>
                  <td className="border px-4 py-2 text-center space-x-2">
                    {a.status === "BOOKED" && (
                      <>
                        <button
                          onClick={() => openReschedule(a)}
                          className="bg-blue-600 text-white px-3 py-1 rounded text-sm"
                        >
                          Reschedule
                        </button>
                        <button
                          onClick={() => cancelAppointment(a._id)}
                          className="bg-red-600 text-white px-3 py-1 rounded text-sm"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ================= RESCHEDULE MODAL ================= */}
      {showReschedule && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center">
          <div className="bg-white p-6 rounded shadow w-full max-w-md">
            <h3 className="text-lg font-bold mb-4">Reschedule Appointment</h3>

            <select
              value={newSlotId}
              onChange={(e) => setNewSlotId(e.target.value)}
              className="border p-2 rounded w-full mb-4"
            >
              <option value="">-- Select New Slot --</option>
              {rescheduleSlots.map(slot => (
                <option key={slot._id} value={slot._id}>
                  {new Date(slot.startTime).toLocaleString()}
                </option>
              ))}
            </select>

            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setShowReschedule(false)}
                className="px-4 py-2 border rounded"
              >
                Cancel
              </button>
              <button
                onClick={confirmReschedule}
                className="bg-green-600 text-white px-4 py-2 rounded"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
