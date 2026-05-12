const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const makeResult = (errors) => ({
  error: errors.length
    ? { details: errors.map((message) => ({ message })) }
    : null,
});

export const registerSchema = {
  validate(body) {
    const errors = [];

    if (!body.name || String(body.name).trim().length < 3) {
      errors.push("Name must be at least 3 characters long");
    }

    if (!body.email || !emailRegex.test(String(body.email).trim())) {
      errors.push("Email must be a valid email address");
    }

    if (!body.password || String(body.password).length < 6) {
      errors.push("Password must be at least 6 characters long");
    }

    return makeResult(errors);
  },
};

export const loginSchema = {
  validate(body) {
    const errors = [];

    if (!body.email || !emailRegex.test(String(body.email).trim())) {
      errors.push("Email must be a valid email address");
    }

    if (!body.password) {
      errors.push("Password is required");
    }

    return makeResult(errors);
  },
};
