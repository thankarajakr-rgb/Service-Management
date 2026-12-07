import { Pencil, Search, Trash2 } from "lucide-react";

function Empty({ col, text }) {
  return <tr><td colSpan={col} className="empty">{text}</td></tr>;
}

export default function Services({ services, search, setSearch, money, fmtDate, toggleService, openEdit, remove }) {
  return (
    <section className="panel">
      <div className="panel-head">
        <div><h2>All services</h2><p>{services.length} service records</p></div>
        <div className="searchbox"><Search size={16} /><input placeholder="Search services..." value={search} onChange={(event) => setSearch(event.target.value)} /></div>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>SERVICE</th><th>DESCRIPTION</th><th>PRICE</th><th>CREATED</th><th>STATUS</th><th></th></tr></thead>
          <tbody>
            {services.map((item) => (
              <tr key={item.id}>
                <td><b>{item.name}</b><small className="subline">Service #{item.id}</small></td>
                <td className="muted">{item.description || "—"}</td>
                <td><b>{money(item.price)}</b></td>
                <td>{fmtDate(item.created_at)}</td>
                <td><button className={`status ${item.is_active ? "green" : "gray"}`} onClick={() => toggleService(item)}>{item.is_active ? "Active" : "Inactive"}</button></td>
                <td className="actions">
                  <button className="icon-btn" onClick={() => openEdit("Service", item)} aria-label={`Edit ${item.name}`}><Pencil size={16} /></button>
                  <button className="icon-btn danger" onClick={() => remove("Service", item.id)} aria-label={`Delete ${item.name}`}><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
            {!services.length && <Empty col={6} text="No services found. Add your first service." />}
          </tbody>
        </table>
      </div>
    </section>
  );
}
