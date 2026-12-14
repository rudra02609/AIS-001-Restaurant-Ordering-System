import type { RequestHandler, Response } from "express";
import type { ZodType } from "zod";

export type ValidationSchemas = {
  body?: ZodType;
  params?: ZodType;
  query?: ZodType;
};

export function validate(schemas: ValidationSchemas): RequestHandler {
  return (req, res, next) => {
    try {
      const input: Record<string, unknown> = {};
      if (schemas.body) input.body = schemas.body.parse(req.body);
      if (schemas.params) input.params = schemas.params.parse(req.params);
      if (schemas.query) input.query = schemas.query.parse(req.query);
      res.locals.input = input;
      next();
    } catch (error) {
      next(error);
    }
  };
}

export function getInput<T>(res: Response): T {
  return res.locals.input as T;
}
