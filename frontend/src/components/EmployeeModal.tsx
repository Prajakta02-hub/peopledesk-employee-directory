import { useEffect, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import type { Employee, EmployeeInput } from "../types/employee";

interface Props {
  employee: Employee | null;
  saving: boolean;
  onClose: () => void;
  onSave: (values: EmployeeInput) => Promise<void>;
}

export default function EmployeeModal({ employee, saving, onClose, onSave }: Props) {
  const [values, setValues] = useState<EmployeeInput>({ name: "", email: "", role: "" });

  useEffect(() => {
    setValues(employee
      ? { name: employee.name, email: employee.email, role: employee.role }
      : { name: "", email: "", role: "" });
  }, [employee]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void onSave({
      name: values.name.trim(),
      email: values.email.trim(),
      role: values.role.trim(),
    });
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-heading">
          <div>
            <span className="eyebrow">{employee ? "UPDATE RECORD" : "NEW TEAM MEMBER"}</span>
            <h2 id="modal-title">{employee ? "Edit employee" : "Add employee"}</h2>
            <p>Enter the employee details below.</p>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Close dialog"><X size={19} /></button>
        </div>
        <form onSubmit={handleSubmit} className="employee-form">
          <label>Full name
            <input autoFocus required maxLength={120} placeholder="e.g. Aisha Mehta"
              value={values.name} onChange={(e) => setValues({ ...values, name: e.target.value })} />
          </label>
          <label>Email address
            <input required type="email" maxLength={190} placeholder="name@company.com"
              value={values.email} onChange={(e) => setValues({ ...values, email: e.target.value })} />
          </label>
          <label>Job title / role
            <input required maxLength={120} placeholder="e.g. Product Designer"
              value={values.role} onChange={(e) => setValues({ ...values, role: e.target.value })} />
          </label>
          <div className="modal-actions">
            <button type="button" className="button button-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="button button-primary" disabled={saving}>
              {saving ? "Saving..." : employee ? "Save changes" : "Add employee"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
