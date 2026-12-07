import { Pencil, Search, Trash2 } from "lucide-react";
import api from "../api";

function Empty({ col, text }) {
  return <tr><td colSpan={col} className="empty">{text}</td></tr>;
}

export default function Engagements({ engagements, search, setSearch, fmtDate, openEdit, remove, loadAll }) {
  async function updateStatus(id, status) {
    try {
      await api.patch(`engagements/${id}/`, { status });
      await loadAll();
    } catch {
      window.alert("Unable to update engagement status.");
    }
  }

  return (
    <section className="panel">
      <div className="panel-head">
        <div><h2>Customer engagements</h2><p>{engagements.length} engagement records</p></div>
        <div className="searchbox"><Search size={16} /><input placeholder="Search customer..." value={search} onChange={(event) => setSearch(event.target.value)} /></div>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>CUSTOMER</th><th>SERVICE</th><th>PHONE</th><th>CREATED</th><th>STATUS</th><th></th></tr></thead>
          <tbody>
            {engagements.map((item) => (
              <tr key={item.id}>
                <td><b>{item.customer_name}</b><small className="subline">{item.email}</small></td>
                <td>{item.service_name}</td>
                <td>{item.phone}</td>
                <td>{fmtDate(item.created_at)}</td>
                <td>
                  <select className={`status-select ${item.status === "Completed" ? "green" : item.status === "In Progress" ? "blue" : "amber"}`} value={item.status} onChange={(event) => updateStatus(item.id, event.target.value)}>
                    <option>Pending</option><option>In Progress</option><option>Completed</option>
                  </select>
                </td>
                <td className="actions">
                  <button className="icon-btn" onClick={() => openEdit("Engagement", item)} aria-label={`Edit ${item.customer_name}`}><Pencil size={16} /></button>
                  <button className="icon-btn danger" onClick={() => remove("Engagement", item.id)} aria-label={`Delete ${item.customer_name}`}><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
            {!engagements.length && <Empty col={6} text="No engagements found. Add a customer engagement." />}
          </tbody>
        </table>
      </div>
    </section>
  );
}
