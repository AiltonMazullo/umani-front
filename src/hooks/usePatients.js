"use client";
import { useEffect, useState, useCallback, useRef } from "react";
import {
  createPatientService,
  listPatientsService,
  getPatientByIdService,
  updatePatientService,
  deletePatientService,
} from "@/services/patientsService";

export function usePatientsList(filters) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  // Cria um objeto vazio estável quando nenhum filtro é passado
  const defaultFiltersRef = useRef({});
  const stableFilters = filters ?? defaultFiltersRef.current;

  const loadList = useCallback(
    async (override = {}) => {
      try {
        setLoading(true);
        setError(null);
        const res = await listPatientsService({
          ...stableFilters,
          ...override,
        });
        setData(res);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    },
    [stableFilters]
  );

  useEffect(() => {
    loadList();
  }, [loadList]);

  return { data, loading, error, refetch: loadList };
}

export function usePatient(id) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadById = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      const res = await getPatientByIdService(id);
      setData(res);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadById();
  }, [loadById]);

  return { data, loading, error, refetch: loadById };
}

export function usePatientActions() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const create = useCallback(async (payload) => {
    try {
      setLoading(true);
      setError(null);
      const res = await createPatientService(payload);
      return res;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const update = useCallback(async (id, payload) => {
    try {
      setLoading(true);
      setError(null);
      const res = await updatePatientService(id, payload);
      return res;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const remove = useCallback(async (id) => {
    try {
      setLoading(true);
      setError(null);
      const res = await deletePatientService(id);
      return res;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { create, update, remove, loading, error };
}
