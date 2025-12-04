"use client";
import { createContext, useContext, useState, useCallback } from "react";
import {
  createPatientService,
  listPatientsService,
  updatePatientService,
  deletePatientService,
} from "@/services/patientsService";

const PatientsContext = createContext(null);

export function PatientsProvider({ children }) {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({ status: "", nome: "" });

  const loadList = useCallback(
    async (override = {}) => {
      try {
        setLoading(true);
        setError(null);
        const res = await listPatientsService({ ...filters, ...override });
        setPatients(res);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    },
    [filters]
  );

  const createPatient = useCallback(
    async (payload) => {
      try {
        setLoading(true);
        setError(null);
        const res = await createPatientService(payload);
        await loadList();
        return res;
      } catch (err) {
        setError(err);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [loadList]
  );

  const updatePatient = useCallback(
    async (id, payload, ownerMedicaId) => {
      try {
        setLoading(true);
        setError(null);
        const res = await updatePatientService(id, payload, ownerMedicaId);
        await loadList();
        return res;
      } catch (err) {
        setError(err);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [loadList]
  );

  const deletePatient = useCallback(
    async (id) => {
      try {
        setLoading(true);
        setError(null);
        const res = await deletePatientService(id);
        await loadList();
        return res;
      } catch (err) {
        setError(err);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [loadList]
  );

  const value = {
    patients,
    loading,
    error,
    filters,
    setFilters,
    loadList,
    createPatient,
    updatePatient,
    deletePatient,
  };

  return (
    <PatientsContext.Provider value={value}>
      {children}
    </PatientsContext.Provider>
  );
}

export function usePatientsContext() {
  const ctx = useContext(PatientsContext);
  if (!ctx) {
    throw new Error("usePatientsContext must be used within PatientsProvider");
  }
  return ctx;
}
