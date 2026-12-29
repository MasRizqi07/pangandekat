import { setTimeout as delay } from "node:timers/promises";

export async function localDemo() {
  const baseURL = "http://127.0.0.1:3410";
  for (let attempt = 0; attempt < 30; attempt++) {
    const response = await fetch(baseURL + "/api/v1/config", {
      redirect: "error",
      signal: AbortSignal.timeout(3000),
    }).catch(() => null);
    if (response?.ok) {
      const config = await response.json();
      if (config.data?.demo !== true) throw Error("Synthetic demo required");
      return baseURL;
    }
    await response?.body?.cancel();
    await delay(1000);
  }
  throw Error("Local demo did not become ready");
}
