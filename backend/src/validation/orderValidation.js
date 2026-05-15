const uuidRegex =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const makeResult = (errors) => ({
  error: errors.length
    ? { details: errors.map((message) => ({ message })) }
    : null,
});

const validateOrderBasics = (body, errors) => {
  if (!Array.isArray(body.products) || body.products.length === 0) {
    errors.push("At least one product is required for an order");
  } else {
    body.products.forEach((item, index) => {
      if (!item.product || !uuidRegex.test(String(item.product))) {
        errors.push(`Product ID at item ${index + 1} must be a valid UUID`);
      }

      if (!Number.isInteger(Number(item.quantity)) || Number(item.quantity) < 1) {
        errors.push(`Quantity at item ${index + 1} must be at least 1`);
      }
    });
  }
};

export const paypalOrderSchema = {
  validate(body) {
    const errors = [];

    validateOrderBasics(body, errors);

    return makeResult(errors);
  },
};

export const createOrderSchema = {
  validate(body) {
    const errors = [];

    validateOrderBasics(body, errors);

    if (!body.shippingAddress) {
      errors.push("Shipping address is required");
    } else {
      const { street, city, country, zipCode } = body.shippingAddress;

      if (!street || String(street).trim().length < 3) {
        errors.push("Street address is required");
      }

      if (!city || String(city).trim().length < 2) {
        errors.push("City is required");
      }

      if (!country || String(country).trim().length < 2) {
        errors.push("Country is required");
      }

      if (
        zipCode &&
        !/^[a-z0-9][a-z0-9\s-]{2,15}$/i.test(String(zipCode).trim())
      ) {
        errors.push("Postal code is invalid");
      }
    }

    if (!body.paypalOrderId) {
      errors.push("PayPal order ID is required");
    } else if (!/^[A-Z0-9-]{8,30}$/i.test(String(body.paypalOrderId))) {
      errors.push("PayPal order ID is invalid");
    }

    return makeResult(errors);
  },
};
