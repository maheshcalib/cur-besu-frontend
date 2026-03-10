Blockchain Certificate Verification Platform
Operational Runbook for POC Deployment
1. Purpose

This runbook provides operational guidance for deploying, operating, and troubleshooting the Blockchain Certificate Verification POC.

The system enables organizations to issue digital certificates whose cryptographic fingerprints are anchored on a permissioned blockchain using Hyperledger Besu.

The platform ensures:

Certificate authenticity

Tamper detection

Decentralized verification

Immutable audit trail

2. System Overview

The platform contains three primary components.

Layer	Technology	Purpose
Frontend	Next.js	Certificate issuance and verification UI
Blockchain	Hyperledger Besu (Kaleido)	Immutable certificate registry
Smart Contract	Solidity	Stores certificate hashes
3. Architecture
User Browser
     │
     │ MetaMask
     │ ethers.js
     ▼
Next.js Frontend (Vercel)
     │
     ▼
Kaleido Hosted Hyperledger Besu Network
     │
     ▼
CertificateRegistry Smart Contract
4. Certificate Issuance Workflow

The issuance workflow follows a step-by-step registration process.

Upload Certificate PDF
        │
Preview Source Certificate
        │
Generate QR Embedded Certificate
        │
Hash Final Certificate (SHA256)
        │
Submit Hash to Blockchain
        │
Download Registered Certificate
5. Certificate Verification Workflow

Verification uses a QR based blockchain lookup.

Scan QR Code
      │
Open Verification Page
      │
Upload Certificate
      │
Compute File Hash
      │
Compare With Blockchain Hash
      │
Return Verification Result

Possible verification outcomes:

Result	Meaning
Valid	Certificate matches blockchain
Tampered	Document has been modified
Revoked	Certificate was revoked
Not Found	Certificate never registered
6. Smart Contract Details

Contract Name

CertificateRegistry

Blockchain

Hyperledger Besu (Kaleido)

Core Data Stored

Field	Description
certificateId	Unique certificate identifier
documentHash	SHA256 fingerprint of certificate
issuedAt	Timestamp of issuance
issuer	Wallet address of issuer
revoked	Revocation status
7. Key Contract Functions

Register Certificate

registerCertificate(string certificateId, bytes32 documentHash)

Fetch Certificate

getCertificate(string certificateId)

Revoke Certificate

revokeCertificate(string certificateId)
8. Deployment Procedure
8.1 Install Dependencies
npm install
8.2 Compile Smart Contracts
npx hardhat compile
8.3 Deploy Contract to Kaleido
npx hardhat run scripts/deploy.js --network kaleido

After deployment update the frontend configuration.

File:

frontend/lib/contract.ts

Example:

export const CONTRACT_ADDRESS = "0xDEPLOYED_CONTRACT_ADDRESS"
9. Frontend Deployment

The frontend application is hosted on Vercel.

9.1 Local Development
cd frontend
npm install
npm run dev

Application will run at:

http://localhost:3000
9.2 Deploy to Vercel (Recommended)

Push repository to GitHub.

git add .
git commit -m "Deploy POC"
git push

Import repository in Vercel Dashboard.

Add environment variables.

Deploy.

9.3 Deploy via CLI

Install CLI

npm i -g vercel

Login

vercel login

Deploy

vercel

Production deploy

vercel --prod
10. Environment Configuration

Create:

frontend/.env.local

Add variables:

NEXT_PUBLIC_KALEIDO_CHAIN_ID=1337
NEXT_PUBLIC_KALEIDO_CHAIN_ID_HEX=0x539
NEXT_PUBLIC_KALEIDO_NETWORK_NAME=Kaleido Besu
NEXT_PUBLIC_KALEIDO_RPC_URL=https://USERNAME:PASSWORD@RPC.kaleido.io
11. MetaMask Configuration

Users must connect MetaMask to the Kaleido network.

Network Name

Kaleido Besu

RPC URL

https://YOUR_RPC.kaleido.io

Chain ID

YOUR_CHAIN_ID

Currency

ETH
12. Operational Monitoring

Key indicators to monitor.

Metric	Description
Contract Deployment	Verify contract exists
Transaction Success Rate	Blockchain writes
Frontend Availability	Vercel uptime
Verification Accuracy	Hash comparison integrity
13. Troubleshooting Guide
MetaMask Not Connecting

Check:

MetaMask installed

Correct network selected

RPC endpoint reachable

Transaction Fails

Possible causes:

Insufficient balance

Wrong chain ID

Contract address mismatch

Certificate Not Found

Check:

certificateId correct

contract address updated

deployment network correct

Hash Mismatch

Occurs when:

certificate file modified

QR embedded file not used for verification

hashing mismatch

14. Security Considerations

This POC exposes Kaleido RPC credentials via frontend environment variables.

Production deployments should:

route RPC through secure backend

use private gateways

restrict contract write permissions

implement issuer authentication

15. Operational Checklist

Before demo or deployment ensure:

✔ Smart contract deployed
✔ Frontend deployed
✔ MetaMask configured
✔ Kaleido RPC reachable
✔ Contract address updated
✔ Certificate workflow validated

16. Demo Script (Operational)

Recommended demo flow.

Upload certificate

Preview source certificate

Generate QR certificate

Register certificate on blockchain

Download final certificate

Scan QR

Verify certificate authenticity

17. Future Enhancements

Potential production improvements:

Certificate revocation dashboard

Role based issuer permissions

Certificate batch issuance

Explorer integration

Enterprise identity integration

Multi-chain support

Audit logging

18. Appendix
Useful Hardhat Commands

Compile contracts

npx hardhat compile

Deploy contract

npx hardhat run scripts/deploy.js --network kaleido

Run interaction test

npx hardhat run scripts/interact.js --network kaleido
End of Runbook