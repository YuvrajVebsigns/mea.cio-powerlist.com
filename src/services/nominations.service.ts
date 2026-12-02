import { API_ENDPOINTS } from '@/constants/api';
import {
  buildWebsiteAuthHeaders,
  clearWebsiteAuth,
  ensureWebsiteAuth,
  getApiErrorStatus,
} from '@/lib/website-auth';
import { apiFetch, ApiError } from '@/services/apiFetch';
import type {
  NominationLookupOption,
  NominationLookupResponse,
  NominationResponse,
  NominationStatusResponse,
  NominationSubmissionInput,
  SubmitNominationApiBody,
} from '@/types/nominations.types';

async function fetchWithWebsiteAuth<T>(endpoint: string): Promise<T> {
  const request = async () => {
    const auth = await ensureWebsiteAuth();
    return apiFetch<T>(endpoint, {
      method: 'GET',
      requireAuth: false,
      headers: buildWebsiteAuthHeaders(auth),
    });
  };

  try {
    return await request();
  } catch (error: unknown) {
    if (getApiErrorStatus(error) !== 401) {
      throw error;
    }

    clearWebsiteAuth();
    return request();
  }
}

function parseNominationLookupOptions(
  response: NominationLookupResponse,
  collectionName: string,
): NominationLookupOption[] {
  if (typeof response !== 'object' || response === null) {
    throw new Error(`The nomination ${collectionName} response was invalid.`);
  }

  if (response.success !== true) {
    throw new Error(response.message || `Unable to load nomination ${collectionName}.`);
  }

  if (!Array.isArray(response.data)) {
    throw new Error(`The nomination ${collectionName} response was invalid.`);
  }

  return response.data
    .map((option) => {
      if (
        typeof option !== 'object' ||
        option === null ||
        typeof option.id !== 'string' ||
        typeof option.name !== 'string' ||
        (option.isActive !== undefined && typeof option.isActive !== 'boolean') ||
        (option.sortOrder !== undefined && typeof option.sortOrder !== 'number')
      ) {
        throw new Error(`A nomination ${collectionName} option was invalid.`);
      }

      return option;
    })
    .filter((option) => option.isActive !== false)
    .sort(
      (left, right) =>
        (left.sortOrder ?? 0) - (right.sortOrder ?? 0) || left.name.localeCompare(right.name),
    );
}

function isNominationActive(response: NominationStatusResponse): boolean {
  if (typeof response !== 'object' || response === null) {
    throw new Error('The nomination status response was invalid.');
  }

  if (response.success !== true) {
    throw new Error(response.message || 'Unable to verify nomination availability.');
  }

  const { isActive, nominationActive } = response.data ?? {};
  if (typeof isActive !== 'boolean' || typeof nominationActive !== 'boolean') {
    throw new Error('The nomination status response was incomplete.');
  }

  return isActive && nominationActive;
}

export async function getNominationCategories(): Promise<NominationLookupOption[]> {
  const response = await fetchWithWebsiteAuth<NominationLookupResponse>(
    API_ENDPOINTS.WEBSITE.NOMINATION_CATEGORIES,
  );
  return parseNominationLookupOptions(response, 'categories');
}

export async function getNominationSubCategories(
  categoryId: string,
): Promise<NominationLookupOption[]> {
  if (!categoryId.trim()) {
    throw new Error('Select a category before loading subcategories.');
  }

  const endpoint = `${API_ENDPOINTS.WEBSITE.NOMINATION_SUB_CATEGORIES}?categoryId=${encodeURIComponent(categoryId)}`;
  const response = await fetchWithWebsiteAuth<NominationLookupResponse>(endpoint);
  return parseNominationLookupOptions(response, 'subcategories');
}

export async function getNominationStatus(): Promise<boolean> {
  const response = await fetchWithWebsiteAuth<NominationStatusResponse>(
    API_ENDPOINTS.WEBSITE.NOMINATION_STATUS,
  );
  return isNominationActive(response);
}

function buildSubmitNominationBody(input: NominationSubmissionInput): SubmitNominationApiBody {
  const body: SubmitNominationApiBody = {
    nominatorName: input.nominatorName.trim(),
    nominatorCompany: input.nominatorCompany.trim(),
    nominatorCity: input.nominatorCity.trim(),
    nominatorCountryCode: input.nominatorCountryCode.trim(),
    nominatorEmail: input.nominatorEmail.trim(),
    nominees: input.nominees.map((nominee) => ({
      categoryId: nominee.categoryId.trim(),
      subCategoryId: nominee.subCategoryId.trim(),
      contactName: nominee.contactName.trim(),
      companyName: nominee.companyName.trim(),
      contactEmail: nominee.contactEmail.trim(),
      countryCode: nominee.countryCode.trim(),
      ...(nominee.mobileNo?.trim() ? { mobileNo: nominee.mobileNo.trim() } : {}),
    })),
  };

  const phone = input.nominatorContact?.trim();
  if (phone) {
    body.nominatorPhone = phone;
  }

  return body;
}

function assertNominationSaved(response: NominationResponse) {
  if (response.success === false) {
    throw new Error(response.message || 'Nomination was not saved.');
  }
}

export function formatNominationErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    const data = error.data;

    if (typeof data === 'object' && data !== null && 'message' in data) {
      const message = (data as { message?: unknown }).message;

      if (Array.isArray(message)) {
        return message.map(String).join(', ');
      }

      if (typeof message === 'string' && message.trim()) {
        return message;
      }
    }

    if (error.message) {
      return error.message;
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Failed to submit nomination. Please try again.';
}

async function postNomination(body: SubmitNominationApiBody) {
  const auth = await ensureWebsiteAuth();

  return apiFetch<NominationResponse>(API_ENDPOINTS.WEBSITE.NOMINATIONS, {
    method: 'POST',
    requireAuth: false,
    headers: buildWebsiteAuthHeaders(auth),
    body: JSON.stringify(body),
  });
}

export async function submitWebsiteNomination(input: NominationSubmissionInput) {
  const body = buildSubmitNominationBody(input);

  try {
    const response = await postNomination(body);
    assertNominationSaved(response);
    return response;
  } catch (error: unknown) {
    const statusCode = getApiErrorStatus(error);

    if (statusCode === 401) {
      clearWebsiteAuth();
      const response = await postNomination(body);
      assertNominationSaved(response);
      return response;
    }

    throw new Error(formatNominationErrorMessage(error));
  }
}
