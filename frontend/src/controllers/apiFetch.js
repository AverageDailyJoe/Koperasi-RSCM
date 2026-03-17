export async function apiFetch(url, options = {}, showServerMessage, onLogout) {
  try {
    const res = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
        ...(options.headers || {}),
      },
    });

    const data = await res.json();

    if (!res.ok) {
      // Token expired → auto logout
      if (data.error === "Token expired") {
        if (showServerMessage) {
          showServerMessage("⚠️ Sesi berakhir, silakan login ulang");
        }
        // Bersihkan localStorage
        localStorage.removeItem("token");
        localStorage.removeItem("username");
        localStorage.removeItem("password");

        // Redirect ke login
        if (onLogout) onLogout();
      }

      throw new Error(data.error || "Request gagal");
    }

    return data;
  } catch (err) {
    throw err;
  }
}
