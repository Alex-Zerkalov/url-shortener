import { logger } from '../config/logger.js';
import { AppError } from '../utils/AppError.js';

export function notFound(req, _res, next) {
  next(AppError.notFound(`No route for ${req.method} ${req.path}`));
}

// Помилки body-parser мають власні типи. Переводимо їх у спільний формат відповіді.
function normalize(error) {
  if (error instanceof AppError) return error;
  if (error.type === 'entity.too.large') {
    return new AppError(413, 'PAYLOAD_TOO_LARGE', 'Request body is too large');
  }
  if (error.type === 'entity.parse.failed') return AppError.badRequest('Request body is not JSON');
  if (error instanceof URIError) return AppError.badRequest('Malformed URL');
  return null;
}

// Express розпізнає обробник помилок за чотирма аргументами.
export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  const known = normalize(error);
  if (!known) (req.log ?? logger).error(error);

  const { status, code, message, details } =
    known ?? new AppError(500, 'INTERNAL_ERROR', 'Something went wrong on our side');

  return res.status(status).json({ error: { code, message, ...(details && { details }) } });
}
