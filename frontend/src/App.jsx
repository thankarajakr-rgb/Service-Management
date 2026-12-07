import { useEffect, useState } from "react";
import { LayoutDashboard, Layers, Users, Wallet, Plus, X, Menu } from "lucide-react";
import api from "./api";
import Dashboard from "./components/Dashboard";
import Services from "./components/Services";
import Engagements from "./components/Engagements";
import Payments from "./components/Payments";

const money = (n) => `₹${Number(n || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const emptyService = { name: "", description: "", price: "", is_active: true };
const emptyEngagement = { customer_name: "", email: "", phone: "", service: "", description: "", status: "Pending" };
const emptyPayment = { engagement: "", amount: "", payment_date: new Date().toISOString().slice(0, 10), payment_method: "UPI", status: "Pending" };

function App() {
  const [page, setPage] = useState("Dashboard");
  const [services, setServices] = useState([]);
  const [engagements, setEngagements] = useState([]);
  const [payments, setPayments] = useState([]);
  const [dashboard, setDashboard] = useState({});
  const [search, setSearch] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("");
  const [modal, setModal] = useState("");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);

  async function loadAll() {
    try {
      const [servicesResponse, engagementsResponse, paymentsResponse, dashboardResponse] = await Promise.all([
        api.get("services/"),
        api.get("engagements/"),
        api.get("payments/"),
        api.get("dashboard/"),
      ]);
      setServices(servicesResponse.data);
      setEngagements(engagementsResponse.data);
      setPayments(paymentsResponse.data);
      setDashboard(dashboardResponse.data);
    } catch {
      setError("Unable to connect to the API. Start the Django server on port 8000.");
    }
  }

  useEffect(() => { loadAll(); }, []);

  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        if (page === "Services") setServices((await api.get(`services/?search=${encodeURIComponent(search)}`)).data);
        if (page === "Engagements") setEngagements((await api.get(`engagements/?search=${encodeURIComponent(search)}`)).data);
      } catch {
        // Keep the current list visible if a search request fails.
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [search, page]);

  useEffect(() => {
    if (page === "Payments") {
      api.get(`payments/${paymentFilter ? `?status=${encodeURIComponent(paymentFilter)}` : ""}`)
        .then((response) => setPayments(response.data))
        .catch(() => {});
    }
  }, [paymentFilter, page]);

  function openCreate(type) {
    setEditing(null);
    setError("");
    setForm(type === "Service" ? { ...emptyService } : type === "Engagement" ? { ...emptyEngagement } : { ...emptyPayment });
    setModal(type);
  }

  function openEdit(type, item) {
    setEditing(item.id);
    setError("");
    if (type === "Service") setForm({ name: item.name, description: item.description, price: item.price, is_active: item.is_active });
    if (type === "Engagement") setForm({ customer_name: item.customer_name, email: item.email, phone: item.phone, service: item.service, description: item.description, status: item.status });
    if (type === "Payment") setForm({ engagement: item.engagement, amount: item.amount, payment_date: item.payment_date, payment_method: item.payment_method, status: item.status });
    setModal(type);
  }

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const endpoint = `${modal.toLowerCase()}s/`;
    try {
      if (editing) await api.patch(`${endpoint}${editing}/`, form);
      else await api.post(endpoint, form);
      setModal("");
      setEditing(null);
      await loadAll();
    } catch (err) {
      const data = err.response?.data;
      setError(data ? Object.entries(data).map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(", ") : value}`).join(" | ") : "Could not save. Check the backend server.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(type, id) {
    if (!window.confirm("Are you sure you want to delete this record?")) return;
    try {
      await api.delete(`${type.toLowerCase()}s/${id}/`);
      await loadAll();
    } catch (err) {
      window.alert(err.response?.data?.detail || "Delete failed. This service may be linked to an engagement.");
    }
  }

  async function toggleService(item) {
    try {
      await api.patch(`services/${item.id}/`, { is_active: !item.is_active });
      await loadAll();
    } catch {
      window.alert("Unable to update service status.");
    }
  }

  const nav = [["Dashboard", LayoutDashboard], ["Services", Layers], ["Engagements", Users], ["Payments", Wallet]];
  const title = page === "Dashboard" ? "Overview" : page;
  const fmtDate = (value) => value ? new Date(value).toLocaleDateString("en-IN") : "—";

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? "show" : ""}`}>
        <div className="brand"><div className="brand-mark">S</div><div><b>ServiceDesk</b><small>MANAGEMENT PORTAL</small></div></div>
        <div className="nav-label">WORKSPACE</div>
        {nav.map(([name, Icon]) => (
          <button key={name} className={`nav-item ${page === name ? "active" : ""}`} onClick={() => { setPage(name); setSearch(""); setMobileNav(false); }}>
            <Icon size={18} /><span>{name}</span>{name === "Engagements" && <span className="nav-count">{engagements.length}</span>}
          </button>
        ))}
        <div className="sidebar-bottom"><div className="avatar">AD</div><div><b>Administrator</b><small>Local demo account</small></div></div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="mobile-menu icon-btn" onClick={() => setMobileNav(!mobileNav)} aria-label="Toggle navigation"><Menu /></button>
          <div className="crumb">Workspace <span>/</span> <b>{title}</b></div>
          <div className="top-right"><span className="live-dot"></span> Local environment</div>
        </header>

        <div className="content">
          <div className="page-heading">
            <div>
              <div className="eyebrow">SERVICE &amp; ENGAGEMENT MANAGEMENT</div>
              <h1>{title}</h1>
              <p>{page === "Dashboard" ? "Track your services, customer engagements and payments." : `Manage your ${page.toLowerCase()} records.`}</p>
            </div>
            {page !== "Dashboard" && <button className="primary-btn" onClick={() => openCreate(page.slice(0, -1))}><Plus size={17} /> Add {page.slice(0, -1)}</button>}
          </div>

          {error && !modal && <div className="alert">{error}</div>}

          {page === "Dashboard" && <Dashboard data={dashboard} engagements={engagements} payments={payments} money={money} setPage={setPage} />}
          {page === "Services" && <Services services={services} search={search} setSearch={setSearch} money={money} fmtDate={fmtDate} toggleService={toggleService} openEdit={openEdit} remove={remove} />}
          {page === "Engagements" && <Engagements engagements={engagements} search={search} setSearch={setSearch} fmtDate={fmtDate} openEdit={openEdit} remove={remove} loadAll={loadAll} />}
          {page === "Payments" && <Payments payments={payments} paymentFilter={paymentFilter} setPaymentFilter={setPaymentFilter} money={money} fmtDate={fmtDate} openEdit={openEdit} remove={remove} loadAll={loadAll} />}
        </div>
      </main>

      {modal && (
        <div className="overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setModal(""); }}>
          <form className="modal" onSubmit={save}>
            <div className="modal-head">
              <div><h2>{editing ? "Edit" : "Add"} {modal}</h2><p>Enter the details below to {editing ? "update" : "create"} this record.</p></div>
              <button type="button" className="icon-btn" onClick={() => setModal("")} aria-label="Close dialog"><X /></button>
            </div>
            {error && <div className="alert">{error}</div>}

            {modal === "Service" && <>
              <Field label="Service name" required><input required maxLength="150" value={form.name || ""} onChange={(event) => setForm({ ...form, name: event.target.value })} /></Field>
              <Field label="Description"><textarea rows="3" value={form.description || ""} onChange={(event) => setForm({ ...form, description: event.target.value })} /></Field>
              <Field label="Price (₹)" required><input required type="number" min="0" step="0.01" value={form.price || ""} onChange={(event) => setForm({ ...form, price: event.target.value })} /></Field>
              <label className="checkline"><input type="checkbox" checked={!!form.is_active} onChange={(event) => setForm({ ...form, is_active: event.target.checked })} /> Service is active</label>
            </>}

            {modal === "Engagement" && <>
              <div className="form-grid">
                <Field label="Customer name" required><input required value={form.customer_name || ""} onChange={(event) => setForm({ ...form, customer_name: event.target.value })} /></Field>
                <Field label="Email" required><input required type="email" value={form.email || ""} onChange={(event) => setForm({ ...form, email: event.target.value })} /></Field>
                <Field label="Phone" required><input required value={form.phone || ""} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></Field>
                <Field label="Service" required><select required value={form.service || ""} onChange={(event) => setForm({ ...form, service: event.target.value })}><option value="">Select service</option>{services.filter((service) => service.is_active || String(service.id) === String(form.service)).map((service) => <option value={service.id} key={service.id}>{service.name}</option>)}</select></Field>
              </div>
              <Field label="Description"><textarea rows="3" value={form.description || ""} onChange={(event) => setForm({ ...form, description: event.target.value })} /></Field>
              <Field label="Status"><select value={form.status || "Pending"} onChange={(event) => setForm({ ...form, status: event.target.value })}><option>Pending</option><option>In Progress</option><option>Completed</option></select></Field>
            </>}

            {modal === "Payment" && <>
              <Field label="Engagement" required><select required value={form.engagement || ""} onChange={(event) => setForm({ ...form, engagement: event.target.value })}><option value="">Select customer engagement</option>{engagements.map((item) => <option value={item.id} key={item.id}>{item.customer_name} — {item.service_name}</option>)}</select></Field>
              <div className="form-grid">
                <Field label="Amount (₹)" required><input required type="number" min="0.01" step="0.01" value={form.amount || ""} onChange={(event) => setForm({ ...form, amount: event.target.value })} /></Field>
                <Field label="Payment date" required><input required type="date" value={form.payment_date || ""} onChange={(event) => setForm({ ...form, payment_date: event.target.value })} /></Field>
                <Field label="Payment method"><select value={form.payment_method || "UPI"} onChange={(event) => setForm({ ...form, payment_method: event.target.value })}><option>UPI</option><option>Cash</option><option>Bank Transfer</option><option>Card</option></select></Field>
                <Field label="Payment status"><select value={form.status || "Pending"} onChange={(event) => setForm({ ...form, status: event.target.value })}><option>Pending</option><option>Paid</option><option>Failed</option></select></Field>
              </div>
            </>}

            <div className="modal-actions"><button type="button" className="secondary-btn" onClick={() => setModal("")}>Cancel</button><button className="primary-btn" disabled={busy}>{busy ? "Saving..." : editing ? "Save changes" : `Create ${modal}`}</button></div>
          </form>
        </div>
      )}
    </div>
  );
}

function Field({ label, required, children }) {
  return <label className="field"><span>{label}{required && <i> *</i>}</span>{children}</label>;
}

export default App;
