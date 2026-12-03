import axios from "axios";
import type { Employee, EmployeeInput, EmployeeResponse } from "../types/employee";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  headers: { "Content-Type": "application/json" },
});

export async function getEmployees(page: number, search: string) {
  const response = await api.get<EmployeeResponse>("/employees", {
    params: { page, limit: 10, search },
  });
  return response.data;
}

export async function createEmployee(payload: EmployeeInput) {
  const response = await api.post<Employee>("/employees", payload);
  return response.data;
}

export async function updateEmployee(id: number, payload: EmployeeInput) {
  const response = await api.put<Employee>(`/employees/${id}`, payload);
  return response.data;
}

export async function deleteEmployee(id: number) {
  const response = await api.delete(`/employees/${id}`);
  return response.data;
}

export function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message || "Could not reach the server. Check that the backend is running.";
  }
  return "Something went wrong. Please try again.";
}
