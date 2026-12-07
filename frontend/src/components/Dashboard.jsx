import { Layers, Users, Wallet } from "lucide-react";

export default function Dashboard({ data, engagements, payments, money, setPage }) {
  const stats = [
    ["Total services", data.total_services ?? 0, "All registered services", Layers, "violet"],
    ["Active services", data.active_services ?? 0, "Currently available", Layers, "green"],
    ["Total engagements", data.total_engagements ?? 0, "Customer requests", Users, "blue"],
    ["Pending engagements", data.pending_engagements ?? 0, "Awaiting action", Users, "amber"],
    ["Completed engagements", data.completed_engagements ?? 0, "Successfully delivered", Users, "green"],
    ["Total paid amount", money(data.total_paid_amount), "Payments marked paid", Wallet, "violet"],
  ];

  return (
    <>
      <div className="stats-grid">
        {stats.map(([label, value, sub, Icon, color]) => (
          <div className="stat-card" key={label}>
            <div className={`stat-icon ${color}`}><Icon size={19} /></div>
            <div className="stat-label">{label}</div>
            <div className="stat-value">{value}</div>
            <div className="stat-sub">{sub}</div>
          </div>
        ))}
      </div>

      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-head">
            <div><h2>Recent engagements</h2><p>Latest customer activity</p></div>
            <button className="text-btn" onClick={() => setPage("Engagements")}>View all →</button>
          </div>
          {engagements.slice(0, 5).map((item) => (
            <div className="recent-row" key={item.id}>
              <div className="customer-avatar">{item.customer_name.slice(0, 1).toUpperCase()}</div>
              <div className="recent-info"><b>{item.customer_name}</b><small>{item.service_name}</small></div>
              <span className={`pill ${item.status === "Completed" ? "green" : item.status === "In Progress" ? "blue" : "amber"}`}>{item.status}</span>
            </div>
          ))}
          {!engagements.length && <div className="empty">No engagement activity yet.</div>}
        </section>

        <section className="panel">
          <div className="panel-head">
            <div><h2>Payment summary</h2><p>Latest internal payment records</p></div>
            <button className="text-btn" onClick={() => setPage("Payments")}>View all →</button>
          </div>
          <div className="payment-total">{money(data.total_paid_amount)}<small>Total received</small></div>
          {payments.slice(0, 4).map((item) => (
            <div className="payment-row" key={item.id}>
              <div><b>{item.customer_name}</b><small>{item.payment_method} · {item.payment_date}</small></div>
              <div className="payment-right">
                <b>{money(item.amount)}</b>
                <span className={`pill ${item.status === "Paid" ? "green" : item.status === "Failed" ? "red" : "amber"}`}>{item.status}</span>
              </div>
            </div>
          ))}
          {!payments.length && <div className="empty">No payment records yet.</div>}
        </section>
      </div>
    </>
  );
}
