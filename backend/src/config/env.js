const requiredEnv = ['MONGODB_URI', 'JWT_SECRET'];

export const validateEnv = () => {
  const missing = requiredEnv.filter((key) => !process.env[key]);

  if (missing.length) {
    throw new Error('Missing required environment variable(s): ' + missing.join(', '));
  }
};

