// Temporarily disable rate limiting for testing
// const limiter = rateLimit({
//   windowMs: 15 * 60 * 1000, // 15 minutos
//   max: 100, // Limite de 100 requisições por IP
//   message: 'Muitas requisições de um mesmo IP. Tente novamente mais tarde.',
// });
// app.use(limiter);

// For testing, we'll use a very high limit
const limiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 1000, // 1000 requests per minute
  message: 'Muitas requisições de um mesmo IP. Tente novamente mais tarde.',
});
app.use(limiter);