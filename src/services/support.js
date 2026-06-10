import api from "./api";

export async function submitSupport({ subject, message }) {
  const res = await api.apiFetch("/support", {
    method: "POST",
    body: JSON.stringify({ subject, message }),
  });
  if (!res.ok) throw new Error(res.data?.message || "Failed to submit support");
  return res.data;
}

export default { submitSupport };