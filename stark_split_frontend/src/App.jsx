import React from 'react';
import { useState } from 'react';
import { useAccount, useConnect, useContract } from '@starknet-react/core';
import { ArrowPathIcon } from '@heroicons/react/24/outline';
import { billSplitterAddress, billSplitterAbi } from './starknetConfig';

export default function App() {
  const { connect, connectors } = useConnect();
  const { address, isConnected, account } = useAccount();
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [allocations, setAllocations] = useState([]);
  const [loading, setLoading] = useState(false);
  const { contract } = useContract({
    address: billSplitterAddress,
    abi: billSplitterAbi,
  });

  const braavosConnector = connectors.find(c => c.id === 'braavos');

  if (!isConnected) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
        <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-sm text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Connect Your Starknet Wallet</h2>
          {braavosConnector ? (
            <button
              onClick={() => connect({ connector: braavosConnector })}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-colors"
            >
              Connect Braavos Wallet
            </button>
          ) : (
            <div className="text-center">
              <p className="text-red-500 mb-4">Braavos wallet extension not detected</p>
              <a
                href="https://braavos.app/download"
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-600 hover:underline font-medium"
              >
                Install Braavos Wallet
              </a>
            </div>
          )}
        </div>
      </div>
    );
  }

  const handleAddParticipant = async () => {
    if (!name || !account) return;
    setLoading(true);
    try {
      const tx = await account.execute({
        contractAddress: billSplitterAddress,
        entrypoint: "add_participant",
        calldata: [name],
      });
      console.log("Transaction hash:", tx.transaction_hash);
      setName('');
    } catch (error) {
      console.error("Full error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSplitBill = async () => {
    if (!amount || !account) return;
    setLoading(true);
    try {
      const amountAsU128 = BigInt(amount) * BigInt(10 ** 18);
      const tx = await account.execute({
        contractAddress: billSplitterAddress,
        entrypoint: 'split_bill',
        calldata: [amountAsU128.toString()],
      });
      console.log('Transaction hash:', tx.transaction_hash);
      setAmount('');
    } catch (error) {
      console.error('Error splitting bill:', error);
      alert('Failed to split bill. See console for details.');
    } finally {
      setLoading(false);
    }
  };

  const fetchAllocations = async () => {
    if (!contract) return;
    setLoading(true);
    try {
      const result = await contract.call('get_allocation', []);
      const formattedAllocations = result.map((item) => {
        const nameHex = '0x' + BigInt(item[0]).toString(16);
        const amountEth = (Number(item[1]) / 1e18).toFixed(4);
        let name = '';
        try {
          const hexWithoutPrefix = nameHex.slice(2);
          for (let i = 0; i < hexWithoutPrefix.length; i += 2) {
            const byte = hexWithoutPrefix.substr(i, 2);
            if (byte === '00') break;
            name += String.fromCharCode(parseInt(byte, 16));
          }
        } catch {
          name = nameHex;
        }
        return { name: name || nameHex, amount: amountEth };
      });
      setAllocations(formattedAllocations);
    } catch (error) {
      console.error("Error fetching allocations:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
      <div className="bg-white shadow-xl rounded-2xl w-full max-w-md overflow-hidden">
        {/* Header */}
        <div className="bg-indigo-600 text-white text-center p-6">
          <h1 className="text-2xl font-bold">Bill Splitter</h1>
          <p className="text-indigo-100 mt-1">Split bills easily with friends</p>
        </div>

        <div className="p-6 space-y-6">
          {/* Wallet Info */}
          <div className="bg-indigo-50 p-4 rounded-lg text-center">
            <p className="text-sm font-medium text-indigo-800">Connected with Braavos</p>
            <p className="text-sm font-mono text-indigo-900 truncate">{address.slice(0,6)}...{address.slice(-4)}</p>
            <div className="w-3 h-3 rounded-full bg-green-400 animate-pulse mx-auto mt-2"></div>
          </div>

          {/* Add Participant */}
          <div className="space-y-2 text-center">
            <label className="text-sm font-medium text-gray-700 block">Add Participant</label>
            <div className="flex rounded-lg overflow-hidden shadow-sm">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter name"
                className="flex-1 px-4 py-2 border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                disabled={loading}
              />
              <button
                onClick={handleAddParticipant}
                disabled={loading || !name}
                className="px-4 py-2 bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"
              >
                {loading ? <ArrowPathIcon className="h-4 w-4 animate-spin mx-auto" /> : 'Add'}
              </button>
            </div>
          </div>

          {/* Split Bill */}
          <div className="space-y-2 text-center">
            <label className="text-sm font-medium text-gray-700 block">Split Bill</label>
            <div className="flex rounded-lg overflow-hidden shadow-sm">
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Amount in ETH"
                className="flex-1 px-4 py-2 border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                disabled={loading}
                min="0"
                step="0.01"
              />
              <button
                onClick={handleSplitBill}
                disabled={loading || !amount}
                className="px-4 py-2 bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"
              >
                {loading ? <ArrowPathIcon className="h-4 w-4 animate-spin mx-auto" /> : 'Split'}
              </button>
            </div>
          </div>

          {/* Get Allocations */}
          <button
            onClick={fetchAllocations}
            disabled={loading}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium transition-colors"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <ArrowPathIcon className="h-4 w-4 animate-spin" />
                Loading...
              </span>
            ) : (
              'Get Allocations'
            )}
          </button>

          {/* Allocations */}
          {allocations.length > 0 && (
            <div className="bg-gray-50 rounded-lg border border-gray-200 p-4">
              <h3 className="text-gray-700 font-medium text-center mb-2">Current Allocations</h3>
              <div className="divide-y divide-gray-200">
                {allocations.map((alloc, idx) => (
                  <p key={idx} className="text-center py-2 text-indigo-700 font-semibold">
                    {alloc.name} will pay {alloc.amount} ETH
                  </p>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
