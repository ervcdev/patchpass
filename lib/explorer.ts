// lib/explorer.ts
// Builds links to the Concordium block explorer. Used wherever a hash or an address
// is shown. The URL patterns are the only thing to fix if the explorer changes.
// TODO(verify): open one real testnet transaction before the demo and confirm both patterns.

import type { Network } from "./contracts"

export const NETWORK: Network = "testnet"

const BASE: Record<Network, string> = {
  testnet: "https://testnet.ccdscan.io",
  mainnet: "https://ccdscan.io",
}

export function txUrl(hash: string, network: Network = NETWORK): string {
  return `${BASE[network]}/?dcount=1&dentity=transaction&dhash=${hash}`
}

export function accountUrl(address: string, network: Network = NETWORK): string {
  return `${BASE[network]}/?dcount=1&dentity=account&daddress=${address}`
}
