const RESUME_API_URL = process.env.REACT_APP_RESUME_API_URL || "http://localhost:8083/api/resumes";

export async function uploadResumeForAnalysis(file) {
  try {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(`${RESUME_API_URL}/upload-analyze`, {
      method: "POST",
      body: formData,
    });

    const payload = await response.json();
    if (!response.ok || !payload?.success) {
      throw new Error(payload?.message || "Resume upload failed");
    }

    return payload.data;
  } catch (error) {
    if (error?.name === "TypeError") {
      throw new Error("Cannot connect to backend upload API. Please start backend on port 8083.");
    }
    throw error;
  }
}
