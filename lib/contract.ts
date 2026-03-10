export const CONTRACT_ADDRESS = "0xb39A6434D68e0eA8712824Ee58531Aee3610c64a";

export const CONTRACT_ABI = [
  "function registerCertificate(string certificateId, bytes32 documentHash)",
  "function getCertificate(string certificateId) view returns (bytes32 documentHash, uint256 issuedAt, address issuer, bool revoked)",
  "function revokeCertificate(string certificateId)",
];
