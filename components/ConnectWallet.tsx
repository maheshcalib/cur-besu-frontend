"use client";

import { useState } from "react";
import { ethers } from "ethers";
import { Wallet, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

function shortAddress(address: string) {
  if (!address) return "";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export default function ConnectWallet() {
  const [account, setAccount] = useState("");

  async function connectWallet() {
    if (!(window as any).ethereum) {
      toast.error("MetaMask not found");
      return;
    }

    try {
      const provider = new ethers.BrowserProvider((window as any).ethereum);
      const accounts = await provider.send("eth_requestAccounts", []);
      setAccount(accounts[0]);
      toast.success("Wallet connected");
    } catch (error) {
      console.error(error);
      toast.error("Failed to connect wallet");
    }
  }

  return (
    <div className="rounded-[28px] border border-white/70 bg-white/65 p-4 shadow-xl shadow-slate-200/70 backdrop-blur-2xl sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-3 text-slate-800 shadow-sm">
            <Wallet className="h-5 w-5" />
          </div>

          <div>
            <p className="text-sm font-medium text-slate-500">Wallet Connection</p>
            <p className="mt-1 text-base font-semibold text-slate-900">
              {account ? shortAddress(account) : "Not connected"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
              account
                ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border border-slate-200 bg-slate-100 text-slate-600"
            }`}
          >
            {account && <CheckCircle2 className="h-3.5 w-3.5" />}
            {account ? "Connected" : "Disconnected"}
          </div>

          <button
            onClick={connectWallet}
            className="rounded-2xl bg-slate-900 px-5 py-3 font-medium text-white transition duration-200 hover:-translate-y-0.5 hover:bg-black"
          >
            {account ? "Wallet Connected" : "Connect Wallet"}
          </button>
        </div>
      </div>
    </div>
  );
}