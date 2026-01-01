import api from "./axios";

export const fetchProviders = async () => {
  const res = await api.get("/providers");
  return res.data;
};

export const createProvider = async (data) => {
  const res = await api.post("/providers", data);
  return res.data;
};

export const updateProvider = async (id, data) => {
  const res = await api.put(`/providers/${id}`, data);
  return res.data;
};

export const deleteProvider = async (id) => {
  const res = await api.delete(`/providers/${id}`);
  return res.data;
};
