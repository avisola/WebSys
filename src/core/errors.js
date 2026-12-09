/** Domain errors. `status` is the HTTP status the API layer maps them to. */
export class BantayError extends Error {
  constructor(message, { code = "ERROR", status = 500 } = {}) {
    super(message);
    this.name = new.target.name;
    this.code = code;
    this.status = status;
  }
}
export class ValidationError extends BantayError {
  constructor(message) { super(message, { code: "BAD_REQUEST", status: 400 }); }
}
export class NotFoundError extends BantayError {
  constructor(message) { super(message, { code: "NOT_FOUND", status: 404 }); }
}
export class OutsideCityError extends BantayError {
  constructor(message = "That location is outside Batangas City.") { super(message, { code: "OUTSIDE_CITY", status: 422 }); }
}
