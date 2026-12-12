export class ServiceError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = "ServiceError";
    this.statusCode = statusCode;
  }
}

export function toSafeErrorMessage(error: unknown): { message: string; statusCode: number } {
  if (error instanceof ServiceError) {
    return { message: error.message, statusCode: error.statusCode };
  }
  return {
    message: "An unexpected server error occurred. Please try again.",
    statusCode: 500,
  };
}
