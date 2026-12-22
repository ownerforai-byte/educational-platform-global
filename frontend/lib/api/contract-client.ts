import { createApiClient, type ApiClient } from "@rn/shared/client";
import { apiFetch } from "../api-client";

/**
 * Generated, contract-typed API client bound to the platform transport
 * (`apiFetch`: cookie session, silent refresh, envelope unwrap).
 *
 * Methods and types come from `packages/shared/src/api/registry.ts` via
 * `npm run contracts:generate`; add endpoints there, never by hand here.
 */
export const contractClient: ApiClient = createApiClient(apiFetch);
