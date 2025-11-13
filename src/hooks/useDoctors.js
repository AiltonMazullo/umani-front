"use client";
import { useEffect, useState, useCallback } from "react";
import { getMyProfileService, listDoctorsService } from "@/services/doctorsService";

export function useMyProfile() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getMyProfileService();
      setData(res);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  return { data, loading, error, refetch: loadProfile };
}

export function useDoctorsList() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadList = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await listDoctorsService();
      setData(res);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadList();
  }, [loadList]);

  return { data, loading, error, refetch: loadList };
}
