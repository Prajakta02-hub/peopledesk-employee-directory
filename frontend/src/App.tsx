import { useCallback, useEffect, useState } from "react";
import { Building2, ChevronLeft, ChevronRight, CirclePlus, Search, Users, UserRound, Pencil, Trash2, BriefcaseBusiness, Mail, RefreshCw, X } from "lucide-react";
import EmployeeModal from "./components/EmployeeModal";
import { createEmployee, deleteEmployee, getEmployees, getErrorMessage, updateEmployee } from "./services/api";
import type { Employee, EmployeeInput } from "./types/employee";

export default function App() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadEmployees = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await getEmployees(page, search);
      setEmployees(result.data);
      setTotal(result.pagination.total);
      setTotalPages(Math.max(1, result.pagination.totalPages));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => { void loadEmployees(); }, [loadEmployees]);

  async function handleSave(values: EmployeeInput) {
    setSaving(true);
    setError("");
    try {
      if (editing) {
        await updateEmployee(editing.id, values);
        setNotice("Employee details updated successfully.");
      } else {
        await createEmployee(values);
        setNotice("New employee added successfully.");
        setPage(1);
      }
      setModalOpen(false);
      setEditing(null);
      if (page === 1 || editing) await loadEmployees();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(employee: Employee) {
    if (!window.confirm(`Delete ${employee.name} from the directory? This cannot be undone.`)) return;
    setError("");
    try {
      await deleteEmployee(employee.id);
      setNotice(`${employee.name} was removed from the directory.`);
      if (employees.length === 1 && page > 1) setPage(page - 1);
      else await loadEmployees();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  function openAdd() {
    setEditing(null);
    setModalOpen(true);
  }

  function openEdit(employee: Employee) {
    setEditing(employee);
    setModalOpen(true);
  }

  const firstRecord = total === 0 ? 0 : (page - 1) * 10 + 1;
  const lastRecord = Math.min(page * 10, total);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark"><Building2 size={21} /></span><span>People<span className="brand-light">Desk</span></span></div>
        <div className="workspace-label">WORKSPACE</div>
        <div className="nav-item active"><Users size={18} /><span>Employee directory</span></div>
        <div className="sidebar-bottom">
          <div className="profile-avatar">PD</div>
          <div><strong>People Operations</strong><span>Workspace admin</span></div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> <strong>Employees</strong></div>
          <div className="topbar-right"><span className="status-dot" /> All changes saved</div>
        </header>

        <div className="content">
          <section className="page-heading">
            <div>
              <div className="eyebrow">PEOPLE & ORGANIZATION</div>
              <h1>Employee directory</h1>
              <p>Manage your people, their roles, and contact information.</p>
            </div>
            <button className="button button-primary add-button" onClick={openAdd}><CirclePlus size={17} /> Add employee</button>
          </section>

          <section className="stats-grid">
            <div className="stat-card"><div className="stat-icon blue"><Users size={19} /></div><div><span>Total employees</span><strong>{total}</strong><small>People in your directory</small></div></div>
            <div className="stat-card"><div className="stat-icon violet"><BriefcaseBusiness size={19} /></div><div><span>Current view</span><strong>{employees.length}</strong><small>Records on this page</small></div></div>
            <div className="stat-card"><div className="stat-icon green"><Building2 size={19} /></div><div><span>Directory status</span><strong className="status-text">Active</strong><small>Connected to your database</small></div></div>
          </section>

          <section className="directory-card">
            <div className="directory-header">
              <div><h2>All employees</h2><p>A central view of everyone in your organization.</p></div>
              <div className="search-box"><Search size={17} /><input aria-label="Search by employee name" placeholder="Search by name..." value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); setNotice(""); }} />
                {search && <button aria-label="Clear search" onClick={() => setSearch("")}><X size={15} /></button>}
              </div>
            </div>

            {notice && <div className="notice">{notice}<button onClick={() => setNotice("")} aria-label="Dismiss"><X size={15} /></button></div>}
            {error && <div className="error-banner">{error}<button onClick={() => setError("")} aria-label="Dismiss"><X size={15} /></button></div>}

            <div className="table-wrap">
              <table>
                <thead><tr><th>EMPLOYEE</th><th>EMAIL ADDRESS</th><th>ROLE</th><th>DATE ADDED</th><th className="actions-heading">ACTIONS</th></tr></thead>
                <tbody>
                  {loading ? <tr><td colSpan={5}><div className="loading-state"><RefreshCw className="spin" size={20} /> Loading employees...</div></td></tr>
                    : employees.length === 0 ? <tr><td colSpan={5}><div className="empty-state"><div className="empty-icon"><UserRound size={24} /></div><strong>{search ? "No matching employees" : "Your directory is empty"}</strong><span>{search ? "Try another name or clear your search." : "Add your first team member to get started."}</span>{!search && <button className="button button-primary" onClick={openAdd}><CirclePlus size={16} /> Add employee</button>}</div></td></tr>
                    : employees.map((employee, index) => <tr key={employee.id}>
                      <td><div className="employee-cell"><div className={`avatar avatar-${index % 5}`}>{employee.name.split(" ").map(part => part[0]).slice(0, 2).join("").toUpperCase()}</div><strong>{employee.name}</strong></div></td>
                      <td><span className="email-cell"><Mail size={14} />{employee.email}</span></td>
                      <td><span className="role-pill">{employee.role}</span></td>
                      <td className="date-cell">{new Date(employee.created_at).toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" })}</td>
                      <td><div className="row-actions"><button className="icon-button edit" title="Edit employee" aria-label={`Edit ${employee.name}`} onClick={() => openEdit(employee)}><Pencil size={16} /></button><button className="icon-button delete" title="Delete employee" aria-label={`Delete ${employee.name}`} onClick={() => void handleDelete(employee)}><Trash2 size={16} /></button></div></td>
                    </tr>)}
                </tbody>
              </table>
            </div>

            <div className="table-footer">
              <span>Showing <strong>{firstRecord}–{lastRecord}</strong> of <strong>{total}</strong> employees</span>
              <div className="pagination"><button aria-label="Previous page" disabled={page <= 1 || loading} onClick={() => setPage(page - 1)}><ChevronLeft size={17} /></button><span>Page <strong>{page}</strong> of <strong>{totalPages}</strong></span><button aria-label="Next page" disabled={page >= totalPages || loading} onClick={() => setPage(page + 1)}><ChevronRight size={17} /></button></div>
            </div>
          </section>
          <footer className="footer-note">PeopleDesk <span>·</span> Employee management workspace</footer>
        </div>
      </main>

      {modalOpen && <EmployeeModal employee={editing} saving={saving} onClose={() => { setModalOpen(false); setEditing(null); }} onSave={handleSave} />}
    </div>
  );
}
