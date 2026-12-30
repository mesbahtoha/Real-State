import type { NextFunction, Request, Response } from 'express';

/** Shorter than any browser, proxy or Vercel (30 s) waits, so the visitor always gets our answer and not theirs. */
const LIMIT_MS = 15_000;
/** Photos have to travel to the API and on to storage first. */
const UPLOAD_LIMIT_MS = 28_000;

/** Answers with 503 when a request has not been answered in time, whatever it is stuck on. */
export function deadline(limit = LIMIT_MS, uploadLimit = UPLOAD_LIMIT_MS) {
  return (req: Request, res: Response, next: NextFunction) => {
    const timer = setTimeout(() => {
      if (res.headersSent) return;
      console.error(`No answer in time: ${req.method} ${req.originalUrl.split('?')[0]}`);
      const read = req.method === 'GET' || req.method === 'HEAD';
      res.status(503).json({
        success: false,
        message: read
          ? 'The server is busy. Try again in a moment.'
          : 'The server is busy. Your change may have been saved, so check before you try again.',
      });
    }, req.is('multipart/form-data') ? uploadLimit : limit);
    res.once('close', () => clearTimeout(timer));
    next();
  };
}
