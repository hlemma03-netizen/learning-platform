import type { AxiosResponse } from 'axios'

import { normalizeApiError } from './error'

export async function unwrap<T>(request: Promise<AxiosResponse<T>>): Promise<T> {
  try {
    const response = await request
    return response.data
  } catch (error) {
    throw normalizeApiError(error)
  }
}
