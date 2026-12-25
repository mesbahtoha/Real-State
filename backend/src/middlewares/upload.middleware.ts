import multer from 'multer';
import { ALLOWED_IMAGE_MIMES, MAX_IMAGE_SIZE_BYTES } from '../config/constants';
import { AppError } from '../utils/AppError';

const storage = multer.memoryStorage();

function fileFilter(_req: Express.Request, file: Express.Multer.File, cb: multer.FileFilterCallback) {
  if ((ALLOWED_IMAGE_MIMES as readonly string[]).includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new AppError(400, `Invalid file type. Allowed: JPEG, PNG, WEBP`));
  }
}

export const uploadImage = multer({
  storage,
  limits: { fileSize: MAX_IMAGE_SIZE_BYTES, files: 10 },
  fileFilter,
});

export const uploadMedia = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024, files: 5 },
});
