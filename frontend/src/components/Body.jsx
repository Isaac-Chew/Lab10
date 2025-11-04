import { useEffect, useState } from "react";
import axios from "axios";

const API = import.meta.env.VITE_API_BASE_URL;
const emptyForm = { name: "", breed: "", weight_lbs: "", vaccinated: false, arrival_date: "" };

export default function Body() {
  const [puppies, setPuppies] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  // READ all
  async function load() {
    try {
      setLoading(true);
      const { data } = await axios.get(`${API}/puppies`);
      setPuppies(data);
    } catch (e) {
      setErr(e.message || "Failed to load");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  // CREATE
  async function handleCreate(e) {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        weight_lbs: form.weight_lbs ? Number(form.weight_lbs) : null,
        arrival_date: form.arrival_date || undefined,
      };
      const { data } = await axios.post(`${API}/puppies`, payload);
      setPuppies(prev => [...prev, data]);
      setForm(emptyForm);
    } catch (e) {
      alert("Create failed: " + (e.response?.data?.error || e.message));
    }
  }

  // PREP EDIT
  function startEdit(p) {
    setEditingId(p.id);
    setForm({
      name: p.name ?? "",
      breed: p.breed ?? "",
      weight_lbs: p.weight_lbs ?? "",
      vaccinated: !!p.vaccinated,
      arrival_date: p.arrival_date ? String(p.arrival_date).slice(0,10) : ""
    });
  }

  // UPDATE
  async function handleUpdate(e) {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        weight_lbs: form.weight_lbs ? Number(form.weight_lbs) : null,
        arrival_date: form.arrival_date || undefined,
      };
      const { data } = await axios.put(`${API}/puppies/${editingId}`, payload);
      setPuppies(prev => prev.map(p => (p.id === editingId ? data : p)));
      setEditingId(null);
      setForm(emptyForm);
    } catch (e) {
      alert("Update failed: " + (e.response?.data?.error || e.message));
    }
  }

  // DELETE
  async function handleDelete(id) {
    if (!confirm("Delete this puppy?")) return;
    try {
      await axios.delete(`${API}/puppies/${id}`);
      setPuppies(prev => prev.filter(p => p.id !== id));
    } catch (e) {
      alert("Delete failed: " + (e.response?.data?.error || e.message));
    }
  }

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(f => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  };

  return (
    <main className="body">
      <section className="card">
        <div className="card-head">
          <h2>Puppies</h2>
          <button className="btn" onClick={load} disabled={loading}>
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>

        {err && <div className="error">{err}</div>}

        <table className="table">
          <thead>
            <tr>
              <th>ID</th><th>Name</th><th>Breed</th><th>Weight (lbs)</th><th>Vaccinated</th><th>Arrival</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {puppies.map(p => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.name}</td>
                <td>{p.breed ?? "-"}</td>
                <td>{p.weight_lbs ?? "-"}</td>
                <td>{p.vaccinated ? "✅" : "—"}</td>
                <td>{p.arrival_date ? String(p.arrival_date).slice(0,10) : "-"}</td>
                <td className="actions">
                  <button className="btn btn-ghost" onClick={() => startEdit(p)}>Edit</button>
                  <button className="btn btn-danger" onClick={() => handleDelete(p.id)}>Delete</button>
                </td>
              </tr>
            ))}
            {puppies.length === 0 && (
              <tr><td colSpan="7" style={{ textAlign: "center", opacity: 0.7 }}>No puppies yet.</td></tr>
            )}
          </tbody>
        </table>
      </section>

      <section className="card">
        <h2>{editingId ? "Edit Puppy" : "Add Puppy"}</h2>
        <form className="form" onSubmit={editingId ? handleUpdate : handleCreate}>
          <div className="grid">
            <label><span>Name</span>
              <input name="name" value={form.name} onChange={onChange} required />
            </label>
            <label><span>Breed</span>
              <input name="breed" value={form.breed} onChange={onChange} />
            </label>
            <label><span>Weight (lbs)</span>
              <input name="weight_lbs" type="number" step="0.01" value={form.weight_lbs} onChange={onChange} />
            </label>
            <label><span>Arrival Date</span>
              <input name="arrival_date" type="date" value={form.arrival_date} onChange={onChange} />
            </label>
            <label className="checkbox">
              <input name="vaccinated" type="checkbox" checked={form.vaccinated} onChange={onChange} />
              <span>Vaccinated</span>
            </label>
          </div>

          <div className="row">
            <button className="btn">{editingId ? "Save Changes" : "Add Puppy"}</button>
            {editingId && (
              <button type="button" className="btn btn-ghost"
                onClick={() => { setEditingId(null); setForm(emptyForm); }}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>
    </main>
  );
}
