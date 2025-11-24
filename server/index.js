import express from 'express';
import { paymentMiddleware } from 'x402-express';

const app = express();

app.use(
  paymentMiddleware('0xa5d35ea47b4d3f8d3976fe46d63626ce8afd61b8', {
    '/protected-route': {
      price: '$0.10',
      network: 'base-sepolia',
      config: {
        description: 'Access to premium content',
      },
    },
  })
);

app.get('/protected-route', (req, res) => {
  res.json({ message: 'This content is behind a paywall' });
});

app.listen(3000);
