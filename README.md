Blockchain Certificate Verification System

A production-ready proof-of-concept system for tamper-proof digital certificate issuance and verification using Hyperledger Besu blockchain, Solidity smart contracts, and a Next.js frontend with
QR-based verification.

---
  Table of Contents

  1. #overview
  2. #architecture
  3. #technology-stack
  4. #core-features
  5. #project-structure
  6. #smart-contract
  7. #prerequisites
  8. #environment-setup
  9. #installation
  10. #smart-contract-deployment
  11. #frontend-configuration
  12. #running-the-application
  13. #metamask-wallet-setup
  14. #usage-guide
  - #certificate-issuance-flow
  - #certificate-verification-flow
  15. #deployment
    - #deploy-to-vercel
    - #environment-variables-in-production
  16. #security-considerations
  17. #api-reference
    - #smart-contract-functions
    - #frontend-api
  18. #troubleshooting
  19. #runbook
  20. #future-improvements
  21. #contributing
  22. #license
  23. #support

  ---
  Overview

  This proof-of-concept demonstrates a complete digital certificate lifecycle management system built on enterprise blockchain infrastructure. The system enables organizations to issue tamper-proof
  certificates that can be instantly verified through QR code scanning, providing immutable proof of authenticity.

  Key Benefits

  ┌────────────────┬───────────────────────────────────────────────────────────────────┐
  │    Feature     │                            Description                            │
  ├────────────────┼───────────────────────────────────────────────────────────────────┤
  │ Immutability   │ Certificates registered on blockchain cannot be altered or forged │
  ├────────────────┼───────────────────────────────────────────────────────────────────┤
  │ Transparency   │ Publicly verifiable without requiring centralized authority       │
  ├────────────────┼───────────────────────────────────────────────────────────────────┤
  │ Efficiency     │ Instant verification compared to manual processes                 │
  ├────────────────┼───────────────────────────────────────────────────────────────────┤
  │ Cost-Effective │ Eliminates expensive verification infrastructure                  │
  ├────────────────┼───────────────────────────────────────────────────────────────────┤
  │ Audit Trail    │ Complete history of certificate issuance and status changes       │
  └────────────────┴───────────────────────────────────────────────────────────────────┘

  ---
  Architecture

  ┌─────────────────────────────────────────────────────────────────────────────┐
  │                              USER LAYER                                      │
  │  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐   │
  │  │   Browser   │───▶│  MetaMask   │───▶│ ethers.js   │───▶│  RPC Node   │   │
  │  │  (Next.js)  │    │   Wallet    │    │   Library   │    │  (Kaleido)  │   │
  │  └─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘   │
  └─────────────────────────────────────────────────────────────────────────────┘
                                        │
                                        ▼
  ┌─────────────────────────────────────────────────────────────────────────────┐
  │                           BLOCKCHAIN LAYER                                   │
  │  ┌─────────────────────────────────────────────────────────────────────┐   │
  │  │              Hyperledger Besu Network (Kaleido)                     │   │
  │  │  ┌─────────────────────────────────────────────────────────────┐   │   │
  │  │  │            CertificateRegistry Smart Contract               │   │   │
  │  │  │  • registerCertificate()  • getCertificate()  • revokeCertificate│   │   │
  │  │  └─────────────────────────────────────────────────────────────┘   │   │
  │  └─────────────────────────────────────────────────────────────────────┘   │
  └─────────────────────────────────────────────────────────────────────────────┘
                                        │
                                        ▼
  ┌─────────────────────────────────────────────────────────────────────────────┐
  │                          APPLICATION LAYER                                    │
  │  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐   │
  │  │  PDF Upload │───▶│ QR Generator│───▶│ SHA-256     │───▶│ Blockchain  │   │
  │  │  (pdf-lib)  │    │ (qrcode)    │    │  Hashing    │    │  Registry   │   │
  │  └─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘   │
  └─────────────────────────────────────────────────────────────────────────────┘

  System Components

  1. Frontend Application - Next.js web interface for certificate management
  2. Blockchain Network - Hyperledger Besu for immutable record-keeping
  3. Smart Contract - Solidity contract for certificate operations
  4. Wallet Integration - MetaMask for cryptographic signing
  5. Document Processing - PDF manipulation and QR code generation

  ---
  Technology Stack

  Frontend

  ┌──────────────────────────────────────┬─────────┬─────────────────────────────────┐
  │              Technology              │ Version │             Purpose             │
  ├──────────────────────────────────────┼─────────┼─────────────────────────────────┤
  │ https://nextjs.org/                  │ 14.x    │ React framework with App Router │
  ├──────────────────────────────────────┼─────────┼─────────────────────────────────┤
  │ https://react.dev/                   │ 18.x    │ UI component library            │
  ├──────────────────────────────────────┼─────────┼─────────────────────────────────┤
  │ https://www.typescriptlang.org/      │ 5.x     │ Type-safe JavaScript            │
  ├──────────────────────────────────────┼─────────┼─────────────────────────────────┤
  │ https://tailwindcss.com/             │ 3.x     │ Utility-first CSS framework     │
  ├──────────────────────────────────────┼─────────┼─────────────────────────────────┤
  │ https://docs.ethers.org/             │ 6.x     │ Ethereum blockchain interaction │
  ├──────────────────────────────────────┼─────────┼─────────────────────────────────┤
  │ https://pdf-lib.js.org/              │ 1.17.x  │ PDF document manipulation       │
  ├──────────────────────────────────────┼─────────┼─────────────────────────────────┤
  │ https://www.npmjs.com/package/qrcode │ 1.5.x   │ QR code generation              │
  └──────────────────────────────────────┴─────────┴─────────────────────────────────┘

  Blockchain

  ┌───────────────────────────────┬─────────┬────────────────────────────┐
  │          Technology           │ Version │          Purpose           │
  ├───────────────────────────────┼─────────┼────────────────────────────┤
  │ https://besu.hyperledger.org/ │ 24.x    │ Enterprise Ethereum client │
  ├───────────────────────────────┼─────────┼────────────────────────────┤
  │ https://soliditylang.org/     │ 0.8.x   │ Smart contract language    │
  ├───────────────────────────────┼─────────┼────────────────────────────┤
  │ https://hardhat.org/          │ 2.x     │ Development environment    │
  ├───────────────────────────────┼─────────┼────────────────────────────┤
  │ https://docs.ethers.org/      │ 6.x     │ Contract interaction       │
  └───────────────────────────────┴─────────┴────────────────────────────┘

  Development & Deployment

  ┌────────────────────────┬──────────────────────────────┐
  │       Technology       │           Purpose            │
  ├────────────────────────┼──────────────────────────────┤
  │ https://vercel.com/    │ Frontend deployment platform │
  ├────────────────────────┼──────────────────────────────┤
  │ https://nodejs.org/    │ JavaScript runtime (v18+)    │
  ├────────────────────────┼──────────────────────────────┤
  │ https://www.npmjs.com/ │ Package management           │
  └────────────────────────┴──────────────────────────────┘

  ---
  Core Features

  1. Certificate Upload

  - Support for PDF format certificates
  - File size validation
  - Format verification

  2. Certificate Preview

  - In-browser PDF preview before processing
  - Original document verification

  3. QR-Embedded Certificate Generation

  - Automatic QR code generation with verification URL
  - SHA-256 hash embedded in QR code
  - Multi-position QR placement support

  4. Blockchain Registration

  - Document hash stored immutably on Hyperledger Besu
  - Timestamp recording for audit purposes
  - Issuer wallet address tracking

  5. Certificate Download

  - Final PDF with embedded QR code
  - Branded output formatting

  6. Certificate Verification

  - QR code scanning capability
  - Hash comparison with blockchain record
  - Real-time status checking (valid/tampered/revoked)

  7. Certificate Revocation

  - Issuer can revoke certificates
  - Revocation status reflected in verification

  ---
  Project Structure

  cur-besu-frontend/
  ├── contracts/
  │   ├── CertificateRegistry.sol       # Main smart contract
  │   └── README.md                      # Contract documentation
  │
  ├── scripts/
  │   ├── deploy.js                      # Contract deployment script
  │   ├── interact.js                    # Interactive contract testing
  │   └── debug-call.js                  # Debug utilities
  │
  ├── frontend/
  │   ├── app/
  │   │   ├── page.tsx                   # Main application page
  │   │   ├── layout.tsx                 # Root layout
  │   │   ├── globals.css                # Global styles
  │   │   └── verify/
  │   │       └── page.tsx               # Verification page
  │   │
  │   ├── components/
  │   │   ├── CertificateUpload.tsx      # File upload component
  │   │   ├── CertificatePreview.tsx     # PDF preview
  │   │   ├── QRGenerator.tsx            # QR code generator
  │   │   ├── WalletConnect.tsx          # MetaMask connection
  │   │   ├── BlockchainRegister.tsx     # Blockchain interaction
  │   │   └── VerificationResult.tsx     # Verification display
  │   │
  │   ├── lib/
  │   │   ├── contract.ts                 # Contract configuration
  │   │   ├── ethers.ts                  # Ethers.js setup
  │   │   ├── pdf-utils.ts               # PDF manipulation
  │   │   └── hash.ts                    # SHA-256 hashing utilities
  │   │
  │   ├── public/
  │   │   ├── certificates/              # Generated certificates
  │   │   └── images/                    # Static assets
  │   │
  │   ├── .env.local                     # Environment variables
  │   ├── package.json                   # Dependencies
  │   ├── tsconfig.json                  # TypeScript config
  │   ├── tailwind.config.ts             # Tailwind configuration
  │   ├── next.config.js                 # Next.js configuration
  │   └── postcss.config.js              # PostCSS configuration
  │
  ├── hardhat.config.ts                  # Hardhat configuration
  ├── package.json                       # Root dependencies
  ├── tsconfig.json                      # TypeScript config
  ├── .env.example                       # Environment template
  ├── .gitignore                         # Git ignore rules
  ├── LICENSE                            # MIT License
  └── README.md                          # This file

  ---
  Smart Contract

  Contract: CertificateRegistry

  The smart contract is deployed on the Hyperledger Besu network and handles all certificate registration operations.

  Data Structure

  struct Certificate {
      string certificateId;      // Unique identifier
      bytes32 documentHash;      // SHA-256 hash of document
      uint256 issuedAt;           // Unix timestamp
      address issuer;             // Issuer wallet address
      bool revoked;               // Revocation status
      string metadata;            // Additional metadata (JSON)
  }

  Stored Information

  ┌───────────────┬─────────┬────────────────────────────────────┐
  │     Field     │  Type   │            Description             │
  ├───────────────┼─────────┼────────────────────────────────────┤
  │ certificateId │ string  │ Unique certificate identifier      │
  ├───────────────┼─────────┼────────────────────────────────────┤
  │ documentHash  │ bytes32 │ SHA-256 fingerprint of certificate │
  ├───────────────┼─────────┼────────────────────────────────────┤
  │ issuedAt      │ uint256 │ Unix timestamp of registration     │
  ├───────────────┼─────────┼────────────────────────────────────┤
  │ issuer        │ address │ Ethereum address of issuer         │
  ├───────────────┼─────────┼────────────────────────────────────┤
  │ revoked       │ bool    │ Current revocation status          │
  └───────────────┴─────────┴────────────────────────────────────┘

  Contract Functions

  // Register a new certificate on the blockchain
  function registerCertificate(
      string memory certificateId,
      bytes32 documentHash,
      string memory metadata
  ) public;

  // Retrieve certificate details
  function getCertificate(
      string memory certificateId
  ) public view returns (
      bytes32,
      uint256,
      address,
      bool,
      string memory
  );

  // Revoke a certificate
  function revokeCertificate(
      string memory certificateId
  ) public;

  // Check if certificate exists
  function certificateExists(
      string memory certificateId
  ) public view returns (bool);

  ---
  Prerequisites

  Before setting up the project, ensure you have the following installed:

  Required Software

  ┌────────────────────────────┬────────────────┬──────────────────────┐
  │          Software          │    Version     │     Installation     │
  ├────────────────────────────┼────────────────┼──────────────────────┤
  │ Node.js                    │ 18.x or higher │ https://nodejs.org/  │
  ├────────────────────────────┼────────────────┼──────────────────────┤
  │ npm                        │ 9.x or higher  │ Comes with Node.js   │
  ├────────────────────────────┼────────────────┼──────────────────────┤
  │ Git                        │ 2.x            │ https://git-scm.com/ │
  ├────────────────────────────┼────────────────┼──────────────────────┤
  │ MetaMask Browser Extension │ Latest         │ https://metamask.io/ │
  └────────────────────────────┴────────────────┴──────────────────────┘

  Required Accounts

  1. Kaleido Account - For Hyperledger Besu network access
    - Sign up at https://kaleido.io
    - Create a new environment with Besu blockchain
  2. Vercel Account (for production deployment)
    - Sign up at https://vercel.com
    - Connect GitHub repository

  ---
  Environment Setup

  1. Kaleido Configuration

  After creating your Kaleido environment:

  1. Navigate to your environment dashboard
  2. Note the following credentials:
    - RPC URL: Found in "Node Details" or "AppCreds"
    - Chain ID: Network chain identifier
    - Administrator Wallet: Create or import a wallet

  2. Environment Variables

  Create a .env.local file in the frontend directory:

  # Frontend Environment Variables
  # Copy this to frontend/.env.local and fill in your values

  # Chain Configuration
  NEXT_PUBLIC_KALEIDO_CHAIN_ID=1337
  NEXT_PUBLIC_KALEIDO_CHAIN_ID_HEX=0x539
  NEXT_PUBLIC_KALEIDO_NETWORK_NAME=Kaleido Besu

  # RPC Configuration (replace with your Kaleido credentials)
  NEXT_PUBLIC_KALEIDO_RPC_URL=https://USERNAME:PASSWORD@YOUR_RPC_URL.kaleido.io

  # Contract Address (update after deployment)
  NEXT_PUBLIC_CONTRACT_ADDRESS=0xYourDeployedContractAddressHere

  3. Hardhat Configuration

  Update hardhat.config.ts with your Kaleido network settings:

  import { HardhatUserConfig } from "hardhat/config";
  import "@nomicfoundation/hardhat-toolbox";

  const config: HardhatUserConfig = {
    solidity: {
      version: "0.8.24",
      settings: {
        optimizer: {
          enabled: true,
          runs: 200
        }
      }
    },
    networks: {
      kaleido: {
        url: process.env.KALEIDO_RPC_URL,
        chainId: parseInt(process.env.KALEIDO_CHAIN_ID || "1337"),
        accounts: [process.env.PRIVATE_KEY || ""],
      }
    }
  };

  export default config;

  Create a .env file in the root directory:

  # Root Environment Variables
  # Copy this to .env and fill in your values

  # Kaleido RPC URL
  KALEIDO_RPC_URL=https://USERNAME:PASSWORD@YOUR_RPC_URL.kaleido.io

  # Chain ID
  KALEIDO_CHAIN_ID=1337

  # Deployer Private Key (WARNING: Keep secret!)
  PRIVATE_KEY=your_private_key_here

  ---
  Installation

  1. Clone the Repository

  git clone <repository-url>
  cd cur-besu-frontend

  2. Install Root Dependencies

  npm install

  3. Install Frontend Dependencies

  cd frontend
  npm install

  4. Install Smart Contract Dependencies

  cd ..
  npm install

  5. Verify Installation

  # Check Node.js version
  node --version  # Should be v18+

  # Check npm version
  npm --version   # Should be 9+

  # Verify Hardhat installation
  npx hardhat --version

  ---
  Smart Contract Deployment

  1. Compile Smart Contracts

  npx hardhat compile

  Expected output:
  Compiling 1 file with 0.8.24...
  Compilation finished successfully

  2. Deploy to Kaleido

  npx hardhat run scripts/deploy.js --network kaleido

  Expected output:
  Deploying contracts with account: 0x...
  Account balance: ...

  CertificateRegistry deployed to: 0x...

  3. Update Frontend Configuration

  Copy the deployed contract address and update frontend/lib/contract.ts:

  import { ethers } from 'ethers';

  export const CONTRACT_ADDRESS = "0xYOUR_DEPLOYED_CONTRACT_ADDRESS";

  // ABI excerpt - include full ABI from compilation output
  export const CONTRACT_ABI = [
    "function registerCertificate(string certificateId, bytes32 documentHash, string metadata) public",
    "function getCertificate(string certificateId) public view returns (bytes32, uint256, address, bool, string memory)",
    "function revokeCertificate(string certificateId) public",
    "function certificateExists(string certificateId) public view returns (bool)"
  ];

  ---
  Frontend Configuration

  Contract Configuration

  Edit frontend/lib/contract.ts:

  import { ethers } from 'ethers';

  // Replace with your deployed contract address
  export const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || "";

  // Full ABI from artifacts/contracts/CertificateRegistry.sol/CertificateRegistry.json
  export const CONTRACT_ABI = [
    {
      "inputs": [
        { "internalType": "string", "name": "certificateId", "type": "string" },
        { "internalType": "bytes32", "name": "documentHash", "type": "bytes32" },
        { "internalType": "string", "name": "metadata", "type": "string" }
      ],
      "name": "registerCertificate",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    // ... additional functions
  ];

  Network Configuration

  The frontend automatically uses the network configured in .env.local. Ensure the chain ID matches your Kaleido configuration.

  ---
  Running the Application

  Development Mode

  cd frontend
  npm run dev

  The application will start at: http://localhost:3000

  Production Build

  cd frontend
  npm run build
  npm start

  Available Scripts

  ┌──────────────────┬──────────────────────────┐
  │     Command      │       Description        │
  ├──────────────────┼──────────────────────────┤
  │ npm run dev      │ Start development server │
  ├──────────────────┼──────────────────────────┤
  │ npm run build    │ Create production build  │
  ├──────────────────┼──────────────────────────┤
  │ npm start        │ Start production server  │
  ├──────────────────┼──────────────────────────┤
  │ npm run lint     │ Run ESLint               │
  ├──────────────────┼──────────────────────────┤
  │ npm run lint:fix │ Fix ESLint issues        │
  └──────────────────┴──────────────────────────┘

  ---
  MetaMask Wallet Setup

  1. Install MetaMask

  Download and install the MetaMask browser extension from https://metamask.io/

  2. Create or Import Wallet

  - Create a new wallet OR
  - Import existing wallet using seed phrase

  3. Add Custom Network

  Click "Add Network" and enter:

  ┌────────────────────┬──────────────────────────────────────┐
  │       Field        │                Value                 │
  ├────────────────────┼──────────────────────────────────────┤
  │ Network Name       │ Kaleido Besu                         │
  ├────────────────────┼──────────────────────────────────────┤
  │ New RPC URL        │ YOUR_KALEIDO_RPC_URL                 │
  ├────────────────────┼──────────────────────────────────────┤
  │ Chain ID           │ YOUR_CHAIN_ID (e.g., 1337)           │
  ├────────────────────┼──────────────────────────────────────┤
  │ Currency Symbol    │ ETH                                  │
  ├────────────────────┼──────────────────────────────────────┤
  │ Block Explorer URL │ (Optional) Your Kaleido explorer URL │
  └────────────────────┴──────────────────────────────────────┘

  4. Fund the Wallet

  Transfer ETH to your MetaMask wallet from the Kaleido admin account or use the Kaleido faucet if available.

  5. Switch Network

  In MetaMask, select "Kaleido Besu" from the network dropdown.

  ---
  Usage Guide

  Certificate Issuance Flow

  ┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
  │  1. Connect     │────▶│  2. Upload      │────▶│  3. Preview     │
  │     Wallet      │     │     PDF         │     │     Certificate │
  └─────────────────┘     └─────────────────┘     └─────────────────┘
                                                           │
                                                           ▼
  ┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
  │  6. Download    │◀────│  5. Register    │◀────│  4. Generate QR │
  │     Certificate │     │     on Blockchain│     │     Certificate │
  └─────────────────┘     └─────────────────┘     └─────────────────┘

  Step-by-Step Instructions

  1. Connect Wallet
    - Click "Connect Wallet" button
    - Approve MetaMask connection request
    - Ensure connected to Kaleido Besu network
  2. Upload Certificate
    - Click "Upload Certificate" button
    - Select a PDF file from your computer
    - Wait for upload and validation
  3. Preview Certificate
    - View the uploaded certificate
    - Verify document is correct
  4. Generate QR Certificate
    - Click "Generate QR Certificate"
    - System creates QR code with verification hash
    - QR code embedded in certificate
  5. Register on Blockchain
    - Click "Register Certificate"
    - Confirm transaction in MetaMask
    - Wait for transaction confirmation
    - Certificate hash stored immutably
  6. Download Certificate
    - Click "Download Certificate"
    - Save PDF with embedded QR code
    - Distribute to recipient

  Certificate Verification Flow

  ┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
  │  1. Scan QR    │────▶│  2. Open        │────▶│  3. Upload      │
  │     Code       │     │  Verification  │     │  Certificate    │
  └─────────────────┘     │     Page        │     │     File        │
                          └─────────────────┘     └─────────────────┘
                                                    │
                                                    ▼
                                           ┌─────────────────┐
                                           │  4. Compare     │
                                           │     Hashes      │
                                           └─────────────────┘
                                                    │
                                                    ▼
                                           ┌─────────────────┐
                                           │  5. Display     │
                                           │     Result      │
                                           └─────────────────┘

  Verification Results

  ┌──────────────┬────────────────────────────────┬────────────────────────────┐
  │    Status    │            Meaning             │           Action           │
  ├──────────────┼────────────────────────────────┼────────────────────────────┤
  │ ✅ Valid     │ Hash matches blockchain record │ Certificate is authentic   │
  ├──────────────┼────────────────────────────────┼────────────────────────────┤
  │ ❌ Tampered  │ Hash differs from blockchain   │ Document has been modified │
  ├──────────────┼────────────────────────────────┼────────────────────────────┤
  │ ⚠️  Revoked   │ Certificate was revoked        │ Contact issuer             │
  ├──────────────┼────────────────────────────────┼────────────────────────────┤
  │ ❌ Not Found │ Certificate not on blockchain  │ Register certificate       │
  └──────────────┴────────────────────────────────┴────────────────────────────┘

  ---
  Deployment

  Deploy to Vercel

  Option 1: GitHub Integration (Recommended)

  1. Push to GitHub
  git add .
  git commit -m "Initial POC deployment"
  git push origin main
  2. Import to Vercel
    - Go to https://vercel.com/dashboard
    - Click "Add New..." → "Project"
    - Import your GitHub repository
  3. Configure Environment Variables
    - In Vercel dashboard, go to "Environment Variables"
    - Add all variables from frontend/.env.local
    - Ensure NEXT_PUBLIC_CONTRACT_ADDRESS is set
  4. Deploy
    - Click "Deploy"
    - Wait for build to complete
    - Your app is live!

  Option 2: Vercel CLI

  # Install Vercel CLI
  npm i -g vercel

  # Login to Vercel
  vercel login

  # Deploy (follow prompts)
  vercel

  # Deploy to production
  vercel --prod

  Environment Variables in Production

  Add these environment variables in Vercel:

  ┌──────────────────────────────────┬──────────┬───────────────────────────┐
  │             Variable             │ Required │        Description        │
  ├──────────────────────────────────┼──────────┼───────────────────────────┤
  │ NEXT_PUBLIC_KALEIDO_RPC_URL      │ Yes      │ Kaleido RPC endpoint      │
  ├──────────────────────────────────┼──────────┼───────────────────────────┤
  │ NEXT_PUBLIC_KALEIDO_CHAIN_ID     │ Yes      │ Network chain ID          │
  ├──────────────────────────────────┼──────────┼───────────────────────────┤
  │ NEXT_PUBLIC_CONTRACT_ADDRESS     │ Yes      │ Deployed contract address │
  ├──────────────────────────────────┼──────────┼───────────────────────────┤
  │ NEXT_PUBLIC_KALEIDO_NETWORK_NAME │ No       │ Display name              │
  └──────────────────────────────────┴──────────┴───────────────────────────┘

  ---
  Security Considerations

  ⚠️  Important Warnings

  This POC exposes Kaleido RPC credentials in frontend environment variables for demonstration purposes.

  For production deployments, implement the following security measures:

  Backend API Gateway

  ┌─────────────┐     ┌──────────────┐     ┌──────────────┐
  │   Frontend  │────▶│   API        │────▶│  Blockchain  │
  │             │     │   Gateway    │     │  (Kaleido)   │
  └─────────────┘     └──────────────┘     └──────────────┘

  - Never expose RPC credentials in frontend code
  - Create a backend API to handle blockchain interactions
  - Implement rate limiting and authentication

  Issuer Authentication

  - Implement proper authentication for certificate issuers
  - Use OAuth 2.0 or JWT tokens
  - Role-based access control (RBAC)

  Certificate Revocation Policies

  - Define clear revocation criteria
  - Implement administrative controls
  - Maintain revocation audit logs

  General Security Best Practices

  ┌──────────────────┬────────────────────────────────┐
  │     Practice     │         Implementation         │
  ├──────────────────┼────────────────────────────────┤
  │ Input Validation │ Validate all user inputs       │
  ├──────────────────┼────────────────────────────────┤
  │ Secure Storage   │ Store private keys securely    │
  ├──────────────────┼────────────────────────────────┤
  │ HTTPS            │ Enforce HTTPS everywhere       │
  ├──────────────────┼────────────────────────────────┤
  │ CORS             │ Configure proper CORS policies │
  ├──────────────────┼────────────────────────────────┤
  │ Rate Limiting    │ Prevent API abuse              │
  ├──────────────────┼────────────────────────────────┤
  │ Logging          │ Implement audit logging        │
  ├──────────────────┼────────────────────────────────┤
  │ Updates          │ Keep dependencies updated      │
  └──────────────────┴────────────────────────────────┘

  ---
  API Reference

  Smart Contract Functions

  registerCertificate

  Register a new certificate on the blockchain.

  function registerCertificate(
      string certificateId,
      bytes32 documentHash,
      string metadata
  ) public

  Parameters:
  - certificateId (string): Unique identifier for the certificate
  - documentHash (bytes32): SHA-256 hash of the document
  - metadata (string): JSON string with additional data

  Emits: CertificateRegistered event

  ---
  getCertificate

  Retrieve certificate details from the blockchain.

  function getCertificate(
      string certificateId
  ) public view returns (
      bytes32 documentHash,
      uint256 issuedAt,
      address issuer,
      bool revoked,
      string metadata
  )

  Parameters:
  - certificateId (string): Certificate identifier

  Returns: Certificate data structure

  ---
  revokeCertificate

  Revoke a previously issued certificate.

  function revokeCertificate(
      string certificateId
  ) public

  Parameters:
  - certificateId (string): Certificate to revoke

  Emits: CertificateRevoked event

  ---
  certificateExists

  Check if a certificate exists on the blockchain.

  function certificateExists(
      string certificateId
  ) public view returns (bool)

  Parameters:
  - certificateId (string): Certificate identifier

  Returns: Boolean indicating existence

  ---
  Frontend API

  Wallet Connection

  // Connect to MetaMask
  async function connectWallet(): Promise<string | null>

  // Get current provider
  function getProvider(): ethers.BrowserProvider

  // Get signer
  async function getSigner(): Promise<ethers.Signer>

  Certificate Operations

  // Register certificate on blockchain
  async function registerCertificate(
    certificateId: string,
    documentHash: string,
    metadata: string
  ): Promise<ethers.TransactionReceipt>

  // Get certificate from blockchain
  async function getCertificate(
    certificateId: string
  ): Promise<Certificate>

  // Revoke certificate
  async function revokeCertificate(
    certificateId: string
  ): Promise<ethers.TransactionReceipt>

  ---
  Troubleshooting

  Common Issues

  Issue: MetaMask Connection Failed

  Solution:
  1. Ensure MetaMask is installed
  2. Refresh the page
  3. Check if you're on the correct network
  4. Unlock MetaMask wallet

  Issue: Transaction Failed

  Solution:
  1. Check account has sufficient ETH balance
  2. Verify network connectivity
  3. Increase gas limit if needed
  4. Check contract address is correct

  Issue: Certificate Not Found

  Solution:
  1. Verify certificate ID is correct
  2. Check if certificate was registered
  3. Ensure you're on the correct network

  Issue: Hash Mismatch

  Solution:
  1. Certificate has been modified
  2. Upload the original certificate
  3. Contact issuer for re-issuance

  Issue: RPC Connection Error

  Solution:
  1. Verify Kaleido credentials in .env.local
  2. Check network URL is correct
  3. Ensure Kaleido environment is running

  ---
  Runbook

  Deploy Contract

  # Compile contracts
  npx hardhat compile

  # Deploy to Kaleido
  npx hardhat run scripts/deploy.js --network kaleido

  Run Frontend

  cd frontend
  npm run dev

  Deploy Frontend

  vercel --prod

  Update Contract

  # Make changes to Contract
  # Recompile
  npx hardhat compile

  # Deploy new version
  npx hardhat run scripts/deploy.js --network kaleido

  # Update contract address in frontend

  Check Contract Status

  npx hardhat run scripts/interact.js --network kaleido

  ---
  Future Improvements

  Planned Features

  ┌──────────────────────────────────┬─────────────────────────────────────────────────┬──────────┐
  │             Feature              │                   Description                   │ Priority │
  ├──────────────────────────────────┼─────────────────────────────────────────────────┼──────────┤
  │ Certificate Revocation Dashboard │ Web interface for managing revoked certificates │ High     │
  ├──────────────────────────────────┼─────────────────────────────────────────────────┼──────────┤
  │ Issuer Role Management           │ Multi-issuer support with role-based access     │ High     │
  ├──────────────────────────────────┼─────────────────────────────────────────────────┼──────────┤
  │ Blockchain Explorer Integration  │ Built-in block explorer for transactions        │ Medium   │
  ├──────────────────────────────────┼─────────────────────────────────────────────────┼──────────┤
  │ Batch Certificate Issuance       │ Issue multiple certificates at once             │ Medium   │
  ├──────────────────────────────────┼─────────────────────────────────────────────────┼──────────┤
  │ Multi-Page QR Placement          │ QR code on multiple certificate pages           │ Medium   │
  ├──────────────────────────────────┼─────────────────────────────────────────────────┼──────────┤
  │ Audit Trail Logging              │ Complete history of all operations              │ Medium   │
  ├──────────────────────────────────┼─────────────────────────────────────────────────┼──────────┤
  │ Enterprise Authentication        │ SSO integration (SAML, OAuth)                   │ Low      │
  ├──────────────────────────────────┼─────────────────────────────────────────────────┼──────────┤
  │ Certificate Templates            │ Customizable certificate layouts                │ Low      │
  ├──────────────────────────────────┼─────────────────────────────────────────────────┼──────────┤
  │ Expiration Dates                 │ Time-based certificate validity                 │ Low      │
  ├──────────────────────────────────┼─────────────────────────────────────────────────┼──────────┤
  │ Multi-Network Support            │ Deploy to multiple blockchain networks          │ Low      │
  └──────────────────────────────────┴─────────────────────────────────────────────────┴──────────┘

  ---
Contributing

Contributions are welcome! Please follow these steps:

  1. Fork the repository
  2. Create a feature branch (git checkout -b feature/amazing-feature)
  3. Commit your changes (git commit -m 'Add amazing feature')
  4. Push to the branch (git push origin feature/amazing-feature)
  5. Open a Pull Request

Please read CONTRIBUTING.md for details.

---
License

  This project is licensed under the MIT License - see the LICENSE file for details.

  MIT License

  Copyright (c) 2024 Certificate Verification System

  Permission is hereby granted, free of charge, to any person obtaining a copy
  of this software and associated documentation files (the "Software"), to deal
  in the Software without restriction, including without limitation the rights
  to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
  copies of the Software, and to permit persons to whom the Software is
  furnished to do so, subject to the following conditions:

  The above copyright notice and this permission notice shall be included in all
  copies or substantial portions of the Software.

  THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
  IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
  FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
  AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
  LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
  OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
  SOFTWARE.

  ---
Support

Documentation

  - https://nextjs.org/docs
  - https://docs.ethers.org/
  - https://docs.soliditylang.org/
  - https://hardhat.org/docs
  - https://besu.hyperledger.org/
  - https://docs.kaleido.io/

Getting Help

  - Open an issue on GitHub
  - Check existing documentation
  - Review troubleshooting section

---
