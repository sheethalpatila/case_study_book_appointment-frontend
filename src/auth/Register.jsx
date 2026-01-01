import { useState } from "react";
import { register } from "../api/auth.api";

export default function Register() {
  const [form, setForm] = useState({ email: "", password: "", role: "USER" });

  const submit = async (e) => {
    e.preventDefault();
    await register(form);
    alert("Registered successfully");
  };

  return (
    <form onSubmit={submit}>
      <h2>Register</h2>

      <input placeholder="Email" onChange={e => setForm({ ...form, email: e.target.value })} />
      <input type="password" placeholder="Password"
        onChange={e => setForm({ ...form, password: e.target.value })} />

      <select onChange={e => setForm({ ...form, role: e.target.value })}>
        <option value="USER">User</option>
        <option value="PROVIDER">Provider</option>
        <option value="ADMIN">Admin</option>
      </select>

      <button>Register</button>
    </form>
  );
}
