import type { NextFunction, Request, RequestHandler, Response } from "express";
import type { z } from "zod";
import { sendError } from "../lib/response.js";

/**
 * Zod request validation (architecture phase 2 — gateway middleware stack).
 *
 * Usage:
 *   router.put("/:namespace", validate({ params: nsSchema, body: putSchema }), handler)
 *
 * On success the parsed (coerced/stripped) values replace `req.body` /
 * `req.params` and are exposed on `res.locals.query` (Express 5 makes
 * `req.query` a getter). On failure: 400 with the standard error envelope and
 * zod issues under `details` (no stack, no input echo).
 */
export interface RequestSchemas {
  body?: z.ZodType;
  query?: z.ZodType;
  params?: z.ZodType;
}

export function validate(schemas: RequestSchemas): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    const issues: Array<{ in: string; path: string; message: string }> = [];

    const run = (where: "body" | "query" | "params", schema: z.ZodType | undefined, value: unknown) => {
      if (!schema) return undefined;
      const parsed = schema.safeParse(value);
      if (!parsed.success) {
        for (const issue of parsed.error.issues) {
          issues.push({ in: where, path: issue.path.join("."), message: issue.message });
        }
        return undefined;
      }
      return parsed.data;
    };

    const body = run("body", schemas.body, req.body);
    const query = run("query", schemas.query, req.query);
    const params = run("params", schemas.params, req.params);

    if (issues.length) {
      sendError(res, "Invalid request", 400, "VALIDATION_ERROR", issues);
      return;
    }
    if (schemas.body) req.body = body;
    if (schemas.params) req.params = params as Request["params"];
    if (schemas.query) res.locals.query = query;
    next();
  };
}
