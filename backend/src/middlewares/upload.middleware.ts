import multer from 'multer';
import { ALLOWED_IMAGE_MIMES, MAX_IMAGE_SIZE_BYTES } from '../config/constants';
import { AppError } from '../utils/AppError';

function imagesOnly(_req: Express.Request, file: Express.Multer.File, cb: multer.FileFilterCallback) {
  if ((ALLOWED_IMAGE_MIMES as readonly string[]).includes(file.mimetype)) cb(null, true);
  else cb(AppError.badRequest('Invalid file type. Allowed: JPEG, PNG, WEBP'));
}

const imageUpload = (files: number) =>
  multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_IMAGE_SIZE_BYTES, files },
    fileFilter: imagesOnly,
  });

export const uploadImage = imageUpload(10);
export const uploadMedia = imageUpload(5);
