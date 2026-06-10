import api from "./api";

export async function updateProfile(profile) {
  const res = await api.apiFetch("/users/me", {
    method: "PUT",
    body: JSON.stringify(profile),
  });
  if (!res.ok) throw new Error(res.data?.message || "Failed to update profile");
  return res.data.user;
}

export default { updateProfile };
