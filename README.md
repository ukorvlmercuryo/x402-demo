# x402 service example

## Structure

`client` - a simple React app that can send requests
`server` - a x402-compatible server that can serve paid content on `/api/some-data`

To start the app just run in the root repo

```bash
npm run start
```

It will start server and client simultaneously.

Also you need a EVM wallet with Sepolia chain access to test the full flow.

## Useful links

https://x402.gitbook.io/x402
https://docs.cdp.coinbase.com/x402/core-concepts/how-it-works

## Notice

A full x402 flow requires also a usage of a facilitator service.
*The facilitator is an optional but recommended service that simplifies the process of verifying and settling payments between clients (buyers) and servers (sellers). It abstracts all the complexity of direct blockchain connectivity and payment verification logic.


