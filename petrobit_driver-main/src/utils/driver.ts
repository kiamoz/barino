export const endpoint = "https://barino.avis.host/driver/api.php?route=v1/users/";
export type Session = { token: string; fullname: string; username: string; plate?: string; has_waybill?: boolean };
export async function driverApi(action: string, body: object = {}, token = "") {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(endpoint + action, {
      method: "POST", redirect: "error", signal: controller.signal,
      headers: { "Content-Type": "application/json", "X-Driver-Token": token },
      body: JSON.stringify(body),
    });
    const data = await response.json();
    if (!response.ok || !data.success) {
      const error = new Error(data.message || "خطای سرویس");
      throw Object.assign(error, {status: response.status});
    }
    return data.data;
  } catch (error: any) {
    if (error.status) throw error;
    throw new Error("ارتباط با سرور برقرار نشد. اینترنت را بررسی کنید.");
  } finally { clearTimeout(timeout); }
}

