/**
 * Generic validation middleware. Schemas expose a validate(body) method that
 * returns { error: { details: [{ message }] } } when invalid.
 */
export const validate = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body);

  if (error) {
    const errors = error.details.map((err) => err.message);
    return res.status(400).json({ message: "Validation error", errors });
  }
  next();
};
