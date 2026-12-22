// Server-only (reads the session cookie), and deliberately not 'use server': that would let any visitor call these
// helpers with a URL of their choosing. The modules that wrap them are the server actions.
import axios, { type AxiosError, type Method } from 'axios';
import { cookies } from 'next/headers';

import { TOKEN_COOKIE } from 'constants/authentication';
import { brainerdApiBaseUrl } from '@/utils/brainerdApiUrl';
import type { ApiResult } from '@/types/api';

export interface RequestParams {
  [key: string]: string | undefined;
}

const client = axios.create({
  baseURL: brainerdApiBaseUrl(),
  allowAbsoluteUrls: false,
  timeout: 15000
});

const getAuthHeaders = async (): Promise<Record<string, string>> => {
  const cookieJar = await cookies();
  const token = cookieJar.get(TOKEN_COOKIE)?.value;

  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };
};

const handleError = (method: Method, url: string, err: AxiosError): void => {
  console.error(`${method} ${url}: ${err.message}`);
};

export const postRequest = async <T, R>(url: string, data?: T, timeoutMs?: number): Promise<R> => {
  const headers = await getAuthHeaders();
  // timeoutMs overrides the client default (15s) for slower endpoints; omit to keep the default.
  return client.post(url, data || {}, { headers, timeout: timeoutMs }).then(response => response?.data);
};

export const patchRequest = async <T, R>(url: string, data: T): Promise<R> => {
  const headers = await getAuthHeaders();
  return client
    .patch(url, data, { headers })
    .then(response => response?.data)
    .catch((err: AxiosError) => {
      handleError('PATCH', url, err);
      throw err;
    });
};

export const putRequest = async <T, R>(url: string, data: T): Promise<R> => {
  const headers = await getAuthHeaders();
  return client.put(url, data, { headers }).then(response => response?.data);
};

export const getRequest = async <T>(url: string, params?: RequestParams): Promise<T | undefined> => {
  const headers = await getAuthHeaders();
  return client
    .get(url, { params, headers })
    .then(response => response?.data)
    .catch((err: AxiosError) => handleError('GET', url, err));
};

export const deleteRequest = async (url: string): Promise<void> => {
  const headers = await getAuthHeaders();
  return client
    .delete(url, { headers })
    .then(response => response?.data)
    .catch((err: AxiosError) => {
      handleError('DELETE', url, err);
      throw err;
    });
};

const errorMessage = (err: AxiosError) => {
  const body = err.response?.data as { message?: unknown } | undefined;
  return typeof body?.message === 'string' ? body.message : 'Something went wrong. Try again in a moment.';
};

/**
 * A request that never throws: the data, or the API's error message for the UI. Server-action errors are replaced
 * with a generic message in production, so a thrown error would lose it.
 */
export const apiRequest = async <R>(
  method: 'get' | 'post' | 'put' | 'patch' | 'delete',
  url: string,
  data?: unknown,
  timeoutMs?: number
): Promise<ApiResult<R>> => {
  const headers = await getAuthHeaders();
  try {
    const response = await client.request<R>({
      method,
      url,
      data: method === 'delete' || method === 'get' ? undefined : (data ?? {}),
      headers,
      ...(timeoutMs !== undefined && { timeout: timeoutMs })
    });
    return { ok: true, data: response.data };
  } catch (err) {
    handleError(method.toUpperCase() as Method, url, err as AxiosError);
    return { ok: false, message: errorMessage(err as AxiosError), status: (err as AxiosError).response?.status };
  }
};
