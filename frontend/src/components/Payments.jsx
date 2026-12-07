import { Pencil, Trash2 } from "lucide-react";
import api from "../api";

function Empty({ col, text }) {
  return <tr><td colSpan={col} className="empty">{text}</td></tr>;
}

export default function Payments({ payments, paymentFilter, setPaymentFilter, money, fmtDate, openEdit, remove, loadAll }) {
  async function updateStatus(id, status) {
    try {
      await api.patch(`payments/${id}/`, { status });
      await loadAll();
    } catch {
      window.alert("Unable to update payment status.");
    }
  }

  return (
    <section className="panel">
      <div className="panel-head">
        <div><h2>Payment records</h2><p>{payments.length} payment records · Internal demo only</p></div>
        <select className="filter-select" value={paymentFilter} onChange={(event) => setPaymentFilter(event.target.value)}>
          <option value="">All statuses</option><option>Pending</option><option>Paid</option><option>Failed</option>
        </select>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>CUSTOMER</th><th>SERVICE</th><th>AMOUNT</th><th>DATE</th><th>METHOD</th><th>STATUS</th><th></th></tr></thead>
          <tbody>
            {payments.map((item) => (
              <tr key={item.id}>
                <td><b>{item.customer_name}</b></td>
                <td>{item.service_name}</td>
                <td><b>{money(item.amount)}</b></td>
                <td>{fmtDate(item.payment_date)}</td>
                <td>{item.payment_method}</td>
                <td>
                  <select className={`status-select ${item.status === "Paid" ? "green" : item.status === "Failed" ? "red" : "amber"}`} value={item.status} onChange={(event) => updateStatus(item.id, event.target.value)}>
                    <option>Pending</option><option>Paid</option><option>Failed</option>
                  </select>
                </td>
                <td className="actions">
                  <button className="icon-btn" onClick={() => openEdit("Payment", item)} aria-label={`Edit payment ${item.id}`}><Pencil size={16} /></button>
                  <button className="icon-btn danger" onClick={() => remove("Payment", item.id)} aria-label={`Delete payment ${item.id}`}><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
            {!payments.length && <Empty col={7} text="No payments found. Create an internal payment record." />}
          </tbody>
        </table>
      </div>
    </section>
  );
}
