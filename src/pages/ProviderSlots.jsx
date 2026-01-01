import { useEffect, useState } from "react";
import api from "../api/axios";

/* ================= SLOT ROW ================= */
function SlotRow({ slot, refresh }) {
  const [editing, setEditing] = useState(false);
  const [start, setStart] = useState(slot.startTime.slice(0, 16));
  const [end, setEnd] = useState(slot.endTime.slice(0, 16));

  const save = async () => {
    if (new Date(start) >= new Date(end)) {
      alert("End time must be after start time");
      return;
    }

    await api.put(`/slots/${slot._id}`, {
      startTime: start,
      endTime: end,
    });

    setEditing(false);
    refresh();
  };

  return (
    <tr className="border-t hover:bg-gray-50">
      <td className="px-4 py-2">
        {editing ? (
          <input
            type="datetime-local"
            value={start}
            onChange={(e) => setStart(e.target.value)}
            className="border rounded px-2 py-1"
          />
        ) : (
          new Date(slot.startTime).toLocaleString()
        )}
      </td>

      <td className="px-4 py-2">
        {editing ? (
          <input
            type="datetime-local"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
            className="border rounded px-2 py-1"
          />
        ) : (
          new Date(slot.endTime).toLocaleString()
        )}
      </td>

      <td className="px-4 py-2 text-center">
        <span
          className={`px-2 py-1 rounded text-xs font-semibold
          ${slot.status === "AVAILABLE" && "bg-green-100 text-green-700"}
          ${slot.status === "BLOCKED" && "bg-yellow-100 text-yellow-700"}
          ${slot.status === "BOOKED" && "bg-red-100 text-red-700"}
        `}
        >
          {slot.status}
        </span>
      </td>

      <td className="px-4 py-2 space-x-2 text-center">
        {slot.status !== "BOOKED" && (
          <>
            {editing ? (
              <button
                onClick={save}
                className="bg-green-600 text-white px-3 py-1 rounded text-sm"
              >
                Save
              </button>
            ) : (
              <button
                onClick={() => setEditing(true)}
                className="bg-blue-600 text-white px-3 py-1 rounded text-sm"
              >
                Edit
              </button>
            )}

            <button
              onClick={() =>
                api.put(`/slots/${slot._id}/toggle`).then(refresh)
              }
              className="bg-yellow-500 text-white px-3 py-1 rounded text-sm"
            >
              {slot.status === "BLOCKED" ? "Unblock" : "Block"}
            </button>

            <button
              onClick={() =>
                api.delete(`/slots/${slot._id}`).then(refresh)
              }
              className="bg-red-600 text-white px-3 py-1 rounded text-sm"
            >
              Delete
            </button>
          </>
        )}
      </td>
    </tr>
  );
}

/* ================= PROVIDER SLOTS ================= */
export default function ProviderSlots() {
  const [slots, setSlots] = useState([]);
  const [form, setForm] = useState({
    date: "",
    startTime: "",
    endTime: "",
    duration: 30,
  });

  const fetchSlots = async () => {
    const res = await api.get("/slots/my");
    setSlots(res.data);
  };

  useEffect(() => {
    fetchSlots();
  }, []);

  const calculateSlots = () => {
    const { startTime, endTime, duration } = form;
    if (!startTime || !endTime || duration <= 0) return 0;

    const start = new Date(`1970-01-01T${startTime}`);
    const end = new Date(`1970-01-01T${endTime}`);
    if (start >= end) return 0;

    return Math.floor((end - start) / (duration * 60000));
  };

  const submit = async () => {
    const { date, startTime, endTime, duration } = form;

    if (!date || !startTime || !endTime) {
      alert("All fields are required");
      return;
    }

    if (calculateSlots() <= 0) {
      alert("Invalid slot configuration");
      return;
    }

    await api.post("/slots", {
      startTime: `${date}T${startTime}`,
      endTime: `${date}T${endTime}`,
      duration,
    });

    alert("Slots created successfully");
    fetchSlots();
  };

  return (
    <>
      <h2 className="text-2xl font-bold mb-6">Manage Slots</h2>

      {/* ================= CREATE SLOTS ROW ================= */}
      <div className="bg-white p-6 rounded shadow mb-8">
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end">

          <div>
            <label className="block text-sm font-medium">Date</label>
            <input
              type="date"
              className="border rounded px-3 py-2 w-full"
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Start Time</label>
            <input
              type="time"
              className="border rounded px-3 py-2 w-full"
              onChange={(e) =>
                setForm({ ...form, startTime: e.target.value })
              }
            />
          </div>

          <div>
            <label className="block text-sm font-medium">End Time</label>
            <input
              type="time"
              className="border rounded px-3 py-2 w-full"
              onChange={(e) =>
                setForm({ ...form, endTime: e.target.value })
              }
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Duration (min)</label>
            <input
              type="number"
              min="5"
              step="5"
              value={form.duration}
              className="border rounded px-3 py-2 w-full"
              onChange={(e) =>
                setForm({ ...form, duration: Number(e.target.value) })
              }
            />
          </div>

          <div className="text-sm text-gray-600">
            Slots:{" "}
            <span className="font-semibold">{calculateSlots()}</span>
          </div>

          <button
            onClick={submit}
            className="bg-blue-600 text-white px-4 py-2 rounded w-full"
          >
            Create Slots
          </button>
        </div>
      </div>

      {/* ================= SLOTS TABLE ================= */}
      <table className="w-full bg-white rounded shadow">
        <thead className="bg-gray-100">
          <tr>
            <th className="px-4 py-2 text-left">Start</th>
            <th className="px-4 py-2 text-left">End</th>
            <th className="px-4 py-2 text-center">Status</th>
            <th className="px-4 py-2 text-center">Actions</th>
          </tr>
        </thead>
        <tbody>
          {slots.length === 0 ? (
            <tr>
              <td colSpan="4" className="p-6 text-center text-gray-500">
                No slots found
              </td>
            </tr>
          ) : (
            slots.map((s) => (
              <SlotRow key={s._id} slot={s} refresh={fetchSlots} />
            ))
          )}
        </tbody>
      </table>
    </>
  );
}
