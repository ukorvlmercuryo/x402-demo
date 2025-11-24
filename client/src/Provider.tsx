import { baseSepolia } from '@reown/appkit/networks';
import { createAppKit } from '@reown/appkit/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { type ReactNode } from 'react';
import { WagmiProvider, type Config } from 'wagmi';
import { projectId, wagmiAdapter } from './config';

const queryClient = new QueryClient();

const metadata = {
  name: 'x402-example',
  description: 'A§ppKit Example',
  url: 'https://x402.org',
  icons: ['https://x402.org/favicon.ico'],
};

export const appKit = createAppKit({
  adapters: [wagmiAdapter],
  projectId,
  networks: [baseSepolia],
  defaultNetwork: baseSepolia,
  metadata,
  features: {
    analytics: false,
  },
});

function ContextProvider({ children }: { children: ReactNode }) {
  return (
    <WagmiProvider config={wagmiAdapter.wagmiConfig as Config}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </WagmiProvider>
  );
}

export default ContextProvider;
