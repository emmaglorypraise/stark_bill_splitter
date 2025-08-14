# Stark Bill Splitter DApp

A decentralized application (DApp) built on Starknet that allows friends to easily split bills and track contributions. This project showcases how blockchain can make simple everyday tasks transparent, secure, and fun.

---

## Overview

The Bill Splitter DApp enables users to:

- Add participants to a bill.
- Split an entered amount equally among participants.
- View each participant's allocation in ETH.
- Interact with the Starknet blockchain directly through Braavos Wallet.

The app focuses on **privacy, simplicity, and usability**, allowing anyone to manage shared expenses without a centralized service.

---

## Getting Started

### Prerequisites

- Node.js 
- Yarn or npm
- Braavos Wallet extension for Starknet

### Installation

1. Clone the repository:
```
git clone https://github.com/emmaglorypraise/stark_bill_splitter.git
cd stark_bill_splitter
```

2. Set up the Smart Contract (Cairo):
```
cd stark_split_contract

# Declare the contract
sncast --account=sepolia declare \
    --contract-name=BillSplitter \
    --network=sepolia

# Deploy to Starknet Sepolia Testnet
sncast --account=sepolia deploy \
    --class-hash=<class-hash-of-declared-contract> \
    --network=sepolia

# Run tests
cargo test
```

>Note: Make sure you have a Starknet account connected and funded on Sepolia for deployment.

3. Set up the Frontend (React + Vite):
```
cd stark_split_frontend
npm install
npm run dev

```
4. Open the app:

Open your browser at the URL shown in the terminal (usually http://localhost:5173).

Connect your Braavos Wallet to Starknet and start adding participants, splitting bills, and viewing allocations.


## Technologies Used

- Vite + React – Frontend framework

- Cairo – Smart contract programming language

- Starknet React – React hooks for Starknet integration

- Tailwind CSS – Styling and responsive UI

- Braavos Wallet – Starknet wallet for transaction signing

- Starknet Sepolia – Blockchain testnet deployed on