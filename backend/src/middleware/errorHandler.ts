import { Request, Response, NextFunction } from 'express'

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction): void {
  console.error(err.stack)
  res.status(500).json({ success: false, error: 'Ralat pelayan dalaman' })
}

export function notFound(_req: Request, res: Response): void {
  res.status(404).json({ success: false, error: 'Laluan tidak dijumpai' })
}
