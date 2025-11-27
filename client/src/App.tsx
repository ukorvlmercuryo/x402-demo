import { baseSepolia } from '@reown/appkit/networks';
import { useAppKit } from '@reown/appkit/react';
import JsonView from '@uiw/react-json-view';
import { useState } from 'react';
import { useConnection, useWalletClient } from 'wagmi';
import {
  decodeXPaymentResponse,
  wrapFetchWithPayment,
  type Signer,
} from 'x402-fetch';

function App() {
  const { open } = useAppKit();
  const { address, chainId, isConnected } = useConnection();
  const { data: walletClient } = useWalletClient();
  const [log, setLog] = useState<unknown | null>(null);

  const callWithoutPayment = async () => {
    setLog({
      type: 'plain_fetch_start',
      endpoint: '/paid-endpoint',
      payment: false,
    });
    try {
      const res = await fetch('http://localhost:4000/paid-endpoint');
      const text = await res.text();
      setLog({
        type: 'plain_fetch_result',
        endpoint: '/paid-endpoint',
        status: res.status,
        body: text,
      });
    } catch (e) {
      setLog({
        type: 'plain_fetch_error',
        endpoint: '/paid-endpoint',
        message: (e as Error).message,
      });
    }
  };

  const callWithPayment = async () => {
    if (!isConnected || !walletClient) {
      setLog({
        type: 'wallet_not_connected',
        message: 'No wallet connected. Opening AppKit connect modal…',
      });
      open();
      return;
    }

    if (chainId !== baseSepolia.id) {
      setLog({
        type: 'wrong_chain',
        message: 'Please switch your wallet to Base Sepolia.',
        requiredChainId: baseSepolia.id,
        currentChainId: chainId,
      });
      return;
    }

    setLog({
      type: 'x402_fetch_start',
      endpoint: '/paid-endpoint',
      payment: true,
    });

    try {
      const fetchWithPay = wrapFetchWithPayment(
        fetch,
        walletClient as unknown as Signer
      );

      const response = await fetchWithPay(
        'http://localhost:4000/paid-endpoint',
        {
          method: 'GET',
        }
      );

      const body = await response.json().catch(() => null);

      const paymentHeader = response.headers.get('x-payment-response');
      const paymentInfo = paymentHeader
        ? decodeXPaymentResponse(paymentHeader)
        : null;

      setLog({
        type: 'x402_fetch_result',
        endpoint: '/paid-endpoint',
        status: response.status,
        body,
        paymentInfo,
      });
    } catch (e) {
      setLog({
        type: 'x402_fetch_error',
        endpoint: '/paid-endpoint',
        message: (e as Error).message,
      });
    }
  };

  return (
    <>
      <h1>x402 Demo</h1>

      <div className="card">
        <button onClick={() => open()}>Connect wallet</button>

        <div style={{ marginTop: 8 }}>
          <div>Connected: {isConnected ? 'yes' : 'no'}</div>
          <div>Address: {address ?? '-'}</div>
          <div>ChainId: {chainId ?? '-'}</div>
        </div>

        <hr style={{ margin: '16px 0' }} />

        <button onClick={callWithoutPayment}>
          1. Call /paid-endpoint WITHOUT x402 (expect 402)
        </button>

        <button onClick={callWithPayment} style={{ marginTop: 8 }}>
          2. Call /paid-endpoint WITH x402 (browser wallet signs)
        </button>
      </div>

      <pre
        style={{
          marginTop: 16,
          padding: 12,
          background: '#eee',
          color: '#0ff',
          fontSize: 12,
          whiteSpace: 'pre-wrap',
          borderRadius: 8,
          textAlign: 'left',
        }}
      >
        {log !== null ? (
          <JsonView
            enableClipboard={false}
            displayObjectSize={false}
            displayDataTypes={false}
            value={log}
            stringEllipsis={200}
          />
        ) : null}
      </pre>
    </>
  );
}

export default App;
