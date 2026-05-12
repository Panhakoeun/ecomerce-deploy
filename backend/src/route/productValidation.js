import Joi from "joi";

export const createProductSchema = Joi.object({
  name: Joi.string().trim().min(3).max(255).required().messages({
    "string.empty": "Product name cannot be empty",
    "string.min": "Product name must be at least 3 characters long",
    "string.max": "Product name cannot exceed 255 characters",
    "any.required": "Product name is required",
  }),
  description: Joi.string().trim().min(10).required().messages({
    "string.empty": "Description cannot be empty",
    "string.min": "Description must be at least 10 characters long",
    "any.required": "Description is required",
  }),
  price: Joi.number()
    .positive()
    .precision(2)
    .required()
    .messages({
      "number.base": "Price must be a number",
      "number.positive": "Price must be positive",
      "any.required": "Price is required",
    }),
  stock: Joi.number()
    .integer()
    .min(0)
    .required()
    .messages({
      "number.base": "Stock must be a number",
      "number.integer": "Stock must be an integer",
      "number.min": "Stock cannot be negative",
      "any.required": "Stock is required",
    }),
  category: Joi.string()
    .trim()
    .min(2)
    .max(100)
    .required()
    .messages({
      "string.empty": "Category cannot be empty",
      "any.required": "Category is required",
    }),
  image: Joi.string()
    .uri()
    .allow("")
    .optional()
    .messages({ "string.uri": "Image must be a valid URL" }),
});
