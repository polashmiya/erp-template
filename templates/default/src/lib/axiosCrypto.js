import api from "./axios";
import shouldSkipEncryption from "@/utils/shouldSkipEncryption";
import {
  withoutDecryptionApiList,
  withoutEncryptionApiList,
} from "@/utils/withoutEncryptionApiList";
import { _zx123_Zx001_45___45_9999_xcdffgggggg_fffff_458955 } from "@/utils/scz";
import { _Ad_xcvbn_df_458_dfg_568_dfghfff_ioo_er_ } from "@/utils/sc";

// HMR guard: eject stale crypto interceptors to avoid duplicates on hot reload.
if (import.meta && import.meta.hot) {
  if (api.__encReqId !== undefined) {
    try {
      api.interceptors.request.eject(api.__encReqId);
    } catch {
      //
    }
  }
  if (api.__encResId !== undefined) {
    try {
      api.interceptors.response.eject(api.__encResId);
    } catch {
      //
    }
  }
}

// Encryption interceptor — encrypts query strings and request bodies.
api.__encReqId = api.interceptors.request.use(
  async function (config) {
    let url = config.url;
    if (shouldSkipEncryption(url, withoutEncryptionApiList)) return config;

    let newConfig = { ...config };

    // Encrypt query string when present.
    const hasQuery = url?.includes("?");
    if (hasQuery) {
      const [base, query] = url.split("?");
      const encryptedQuery = await _zx123_Zx001_45___45_9999_xcdffgggggg_fffff_458955(query);
      url = `${base}?${encryptedQuery}`;
      newConfig = { ...config, url };
    }

    // Encrypt request body when present.
    let payload = null;
    if (config.data) {
      payload = await _zx123_Zx001_45___45_9999_xcdffgggggg_fffff_458955(
        JSON.stringify(config.data)
      );
    }

    const storedToken = localStorage.getItem("ibos_token");

    newConfig = {
      ...newConfig,
      data: payload,
      headers: {
        ...newConfig.headers,
        "Content-Type": "application/json",
        ...(storedToken && { Authorization: `Bearer ${storedToken}` }),
      },
      // Prevent axios defaultTransformRequest from re-JSON-encoding the already-encrypted string.
      // Without this, a string payload becomes `"\"encryptedString\""` on the wire.
      transformRequest: [(data) => data],
    };

    return newConfig;
  },
  function (error) {
    if (import.meta.env.DEV) {
      console.error("[crypto] Request interceptor error:", error);
    }
    return Promise.reject(error);
  }
);

// Decryption interceptor — decrypts successful and error responses.
api.__encResId = api.interceptors.response.use(
  async function (response) {
    if (shouldSkipEncryption(response?.config?.url, withoutDecryptionApiList)) {
      return response;
    }
    const decryptedData = _Ad_xcvbn_df_458_dfg_568_dfghfff_ioo_er_(response?.data);
    return { ...response, data: decryptedData };
  },
  async function (error) {
    if (shouldSkipEncryption(error?.config?.url, withoutDecryptionApiList)) {
      return Promise.reject(error);
    }
    try {
      const decryptedData = _Ad_xcvbn_df_458_dfg_568_dfghfff_ioo_er_(error?.response?.data);
      return Promise.reject({ ...error, response: { ...error.response, data: decryptedData } });
    } catch {
      return Promise.reject(error);
    }
  }
);
