const INTERNSHIP_API_URL = process.env.REACT_APP_INTERNSHIP_API_URL || "http://localhost:8083/api/internships";

export async function fetchLiveInternships() {
  try {
    const response = await fetch(`${INTERNSHIP_API_URL}/live`);
    const payload = await response.json();

    if (!response.ok || !payload?.success) {
      throw new Error(payload?.message || "Failed to load internships");
    }

    return payload.data || { internships: [], lastUpdated: null, cacheAgeSeconds: -1, sources: [] };
  } catch (error) {
    if (error?.name === "TypeError") {
      throw new Error("Cannot connect to internship API. Please start backend on port 8083.");
    }
    throw error;
  }
}
