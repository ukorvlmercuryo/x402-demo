import cors from 'cors';
import { config } from 'dotenv';
import express from 'express';
import { getAddress } from 'viem';
import { paymentMiddleware } from 'x402-express';

config({
  path: '.env.local',
  debug: true,
});

const RECEIVER_ADDRESS = getAddress(process.env.RECEIVER_ADDRESS ?? '');

const app = express();

app.use(
  cors({
    origin: 'http://localhost:5173',
  })
);
app.use(express.json());

app.use(
  paymentMiddleware(
    RECEIVER_ADDRESS,
    {
      'GET /paid-endpoint': {
        price: '$0.01',
        network: 'base-sepolia',
        config: {
          description: 'Demo x402-protected endpoint',
        },
      },
    },
    {
      url: 'https://x402.org/facilitator',
    }
  )
);

app.get('/paid-endpoint', (_, res) => {
  res.json({
    message: 'You successfully paid and accessed /paid-endpoint',
    ts: new Date().toISOString(),
  });
});

const PORT = 4000;
app.listen(PORT, () => {
  console.log(`x402 demo API listening at http://localhost:${PORT}`);
});
