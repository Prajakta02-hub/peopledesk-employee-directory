const express = require("express");
const { pool } = require("../config/db");

const router = express.Router();

function validateEmployee(body) {
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const role = typeof body.role === "string" ? body.role.trim() : "";

  if (!name || !email || !role) {
    return { error: "Name, email, and role are required." };
  }
  if (name.length > 120 || role.length > 120 || email.length > 190) {
    return { error: "One or more fields exceed the allowed length." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Please enter a valid email address." };
  }
  return { employee: { name, email, role } };
}

// GET /api/employees?page=1&limit=10&search=name
router.get("/", async (req, res, next) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
    const search = String(req.query.search || "").trim();
    const offset = (page - 1) * limit;
    const where = search ? "WHERE name LIKE ?" : "";
    const params = search ? [`%${search}%`] : [];

    const [[{ total }]] = await pool.execute(
      `SELECT COUNT(*) AS total FROM employees ${where}`, params
    );
    const [rows] = await pool.execute(
      `SELECT id, name, email, role, created_at
       FROM employees ${where}
       ORDER BY created_at DESC, id DESC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    res.json({
      data: rows,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) }
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/employees
router.post("/", async (req, res, next) => {
  try {
    const result = validateEmployee(req.body);
    if (result.error) return res.status(400).json({ message: result.error });

    const { name, email, role } = result.employee;
    const [insert] = await pool.execute(
      "INSERT INTO employees (name, email, role) VALUES (?, ?, ?)",
      [name, email, role]
    );
    const [rows] = await pool.execute(
      "SELECT id, name, email, role, created_at FROM employees WHERE id = ?",
      [insert.insertId]
    );
    res.status(201).json(rows[0]);
  } catch (error) {
    next(error);
  }
});

// PUT /api/employees/:id
router.put("/:id", async (req, res, next) => {
  try {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ message: "Invalid employee ID." });
    }
    const result = validateEmployee(req.body);
    if (result.error) return res.status(400).json({ message: result.error });

    const { name, email, role } = result.employee;
    const [update] = await pool.execute(
      "UPDATE employees SET name = ?, email = ?, role = ? WHERE id = ?",
      [name, email, role, id]
    );
    if (!update.affectedRows) {
      return res.status(404).json({ message: "Employee not found." });
    }
    const [rows] = await pool.execute(
      "SELECT id, name, email, role, created_at FROM employees WHERE id = ?",
      [id]
    );
    res.json(rows[0]);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/employees/:id
router.delete("/:id", async (req, res, next) => {
  try {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ message: "Invalid employee ID." });
    }
    const [result] = await pool.execute("DELETE FROM employees WHERE id = ?", [id]);
    if (!result.affectedRows) {
      return res.status(404).json({ message: "Employee not found." });
    }
    res.json({ message: "Employee deleted successfully." });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
