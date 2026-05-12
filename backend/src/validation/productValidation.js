const makeResult = (errors) => ({
  error: errors.length
    ? { details: errors.map((message) => ({ message })) }
    : null,
});

const isValidUrlOrEmpty = (value) => {
  if (!value) return true;

  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol);
  } catch {
    return false;
  }
};

export const createProductSchema = {
  validate(body) {
    const errors = [];
    const price = Number(body.price);
    const stock = Number(body.stock);

    if (!body.name || String(body.name).trim().length < 3) {
      errors.push("Product name must be at least 3 characters long");
    }

    if (!body.description || String(body.description).trim().length < 10) {
      errors.push("Description must be at least 10 characters long");
    }

    if (!Number.isFinite(price) || price <= 0) {
      errors.push("Price must be a positive number");
    }

    if (!Number.isInteger(stock) || stock < 0) {
      errors.push("Stock must be a non-negative integer");
    }

    if (!body.category || String(body.category).trim().length < 2) {
      errors.push("Category is required");
    }

    if (!isValidUrlOrEmpty(body.image)) {
      errors.push("Image must be a valid http or https URL");
    }

    return makeResult(errors);
  },
};
