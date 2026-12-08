/** An error that is safe to show to the user. Anything else becomes a generic 500. */
export class ApiError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

/** 422 with messages per field: { 'path.to.field': message } */
export const invalidFields = (fields) => new ApiError(422, 'Please check the highlighted fields', fields);
