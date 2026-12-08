import { invalidFields } from '../utils/ApiError.js';

/** Returns the parsed data. Unknown keys are dropped, so clients cannot set extra fields. */
export function parseOrThrow(schema, data) {
  const result = schema.safeParse(data ?? {});
  if (result.success) return result.data;
  const fields = {};
  for (const issue of result.error.issues) fields[issue.path.join('.')] ??= issue.message;
  throw invalidFields(fields);
}

export const validateBody = (schema) => (req, res, next) => {
  req.body = parseOrThrow(schema, req.body);
  next();
};
