import { baseSepolia } from '@reown/appkit/networks';
import { useAppKit } from '@reown/appkit/react';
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
  const [log, setLog] = useState<string>('');

  const callWithoutPayment = async () => {
    setLog('Calling /paid-endpoint WITHOUT payment…');
    try {
      const res = await fetch('http://localhost:4000/paid-endpoint');
      const text = await res.text();
      setLog(`Plain fetch result:\n\nstatus = ${res.status}\n\nbody:\n${text}`);
    } catch (e) {
      setLog(`Plain fetch error: ${(e as Error).message}`);
    }
  };

  const callWithPayment = async () => {
    if (!isConnected || !walletClient) {
      setLog('No wallet connected. Opening AppKit connect modal…');
      open();
      return;
    }

    if (chainId !== baseSepolia.id) {
      setLog(
        `Please switch your wallet to Base Sepolia (chainId ${baseSepolia.id}).`
      );
      return;
    }

    setLog('Calling /paid-endpoint WITH x402 using connected wallet…');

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

      setLog(
        [
          `x402-fetch result:`,
          `status = ${response.status}`,
          '',
          'Response body:',
          JSON.stringify(body, null, 2),
          '',
          paymentInfo
            ? 'Payment info (decoded from x-payment-response):\n' +
              JSON.stringify(paymentInfo, null, 2)
            : 'No x-payment-response header found',
        ].join('\n')
      );
    } catch (e) {
      setLog(`x402 fetch error: ${(e as Error).message}`);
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
          background: '#444',
          color: '#0ff',
          fontSize: 12,
          whiteSpace: 'pre-wrap',
          borderRadius: 8,
          textAlign: 'left',
        }}
      >
        {log}
      </pre>
    </>
  );
}

export default App;
