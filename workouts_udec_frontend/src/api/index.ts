import { config } from "@/config";
import { AxiosError } from "axios";
import { client } from "./client.gen";
import * as sdk from "./sdk.gen";
import * as utils from "./utils";

export * from "./types.gen";
export { ExerciseType } from "./enums";

export const api = {
  ...sdk,
  ...utils,
};

export type Result<T> = {
  ok: true;
  data: T;
} | {
  ok: false;
  error?: string;
};

client.setConfig({
  baseURL: config.apiBaseUrl,
  withCredentials: true,
  auth: () => localStorage.getItem(config.tokenStorageKey) ?? "",
});

client.instance.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(config.tokenStorageKey);
      localStorage.removeItem(config.userStorageKey);
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);
