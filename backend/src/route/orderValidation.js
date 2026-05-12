import Joi from "joi";

const orderItemSchema = Joi.object({
  product: Joi.string().uuid().required().messages({
    "string.guid": "Product ID must be a valid UUID",
    "any.required": "Product ID is required",
  }),
  quantity: Joi.number().integer().min(1).required().messages({
    "number.base": "Quantity must be a number",
    "number.integer": "Quantity must be an integer",
    "number.min": "Quantity must be at least 1",
    "any.required": "Quantity is required",
  }),
});

const shippingAddressSchema = Joi.object({
  street: Joi.string().trim().min(3).max(255).required(),
  city: Joi.string().trim().min(2).max(100).required(),
  state: Joi.string().trim().min(2).max(100).required(),
  zipCode: Joi.string()
    .trim()
    .pattern(/^\d{5}(-\d{4})?$/)
    .required()
    .messages({ "string.pattern.base": "Zip code must be 5 or 9 digits" }),
  country: Joi.string().trim().min(2).max(100).required(),
}).required();

export const createOrderSchema = Joi.object({
  products: Joi.array()
    .items(orderItemSchema)
    .min(1)
    .required()
    .messages({ "array.min": "At least one product is required for an order" }),
  shippingAddress: shippingAddressSchema.required(),
});
