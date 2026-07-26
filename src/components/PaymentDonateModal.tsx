import React, { useState } from 'react';
import { Heart, CreditCard, ShieldCheck, CheckCircle2, X, Smartphone, Globe } from 'lucide-react';

interface PaymentDonateModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PaymentDonateModal: React.FC<PaymentDonateModalProps> = ({ isOpen, onClose }) => {
  const [amount, setAmount] = useState<number>(500);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [method, setMethod] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [donorName, setDonorName] = useState('Sreemanoghna Gollamoni');
  const [donorEmail, setDonorEmail] = useState('gollamonisreemanoghna@gmail.com');
  const [processing, setProcessing] = useState(false);
  const [receipt, setReceipt] = useState<any>(null);

  if (!isOpen) return null;

  const handleDonateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);

    const finalAmount = customAmount ? parseFloat(customAmount) : amount;

    try {
      const res = await fetch('/api/payments/donate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: finalAmount,
          currency: 'INR',
          donorName,
          donorEmail,
          method,
        }),
      });

      const data = await res.json();
      setReceipt(data.receipt);
    } catch (err) {
      alert('Payment processing error. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-md bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl p-6 shadow-2xl relative text-[#F5F5F5] space-y-4">
        {/* Close button */}
        <button
          onClick={() => {
            setReceipt(null);
            onClose();
          }}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white bg-[#111] rounded-full"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3">
          <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-2xl border border-emerald-500/40">
            <Heart className="w-6 h-6 fill-emerald-400" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-white">SheltrX Emergency Relief Fund</h3>
            <p className="text-xs text-gray-400">100% Tax Deductible (80G Verified Relief)</p>
          </div>
        </div>

        {receipt ? (
          <div className="space-y-4 text-center py-4">
            <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-500/40">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <h4 className="text-lg font-bold text-emerald-400">Thank You for Saving Lives!</h4>
            <p className="text-xs text-gray-300">
              Your donation receipt <strong>#{receipt.transactionId}</strong> has been issued.
            </p>

            <div className="p-4 bg-[#111] border border-[#222] rounded-2xl text-left text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-400">Amount Contributed:</span>
                <span className="font-bold text-[#C5A059]">₹{receipt.amount} INR</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Donor Name:</span>
                <span className="font-semibold text-gray-200">{receipt.donorName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Fund Allocation:</span>
                <span className="text-emerald-400 font-bold">Food & Shelter Packets</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Timestamp:</span>
                <span className="text-gray-400">{new Date(receipt.timestamp).toLocaleTimeString()}</span>
              </div>
            </div>

            <button
              onClick={() => {
                setReceipt(null);
                onClose();
              }}
              className="w-full py-3 bg-[#C5A059] text-black font-bold rounded-xl text-xs hover:bg-[#d1ad64]"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleDonateSubmit} className="space-y-4">
            {/* Amount Presets */}
            <div>
              <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                Select Contribution Amount
              </label>
              <div className="grid grid-cols-4 gap-2 mb-2">
                {[100, 500, 1000, 5000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => {
                      setAmount(amt);
                      setCustomAmount('');
                    }}
                    className={`py-2 rounded-xl text-xs font-bold transition-all border ${
                      amount === amt && !customAmount
                        ? 'bg-[#C5A059] text-black border-[#C5A059] shadow-md'
                        : 'bg-[#111] text-gray-300 border-[#222]'
                    }`}
                  >
                    ₹{amt}
                  </button>
                ))}
              </div>

              <input
                type="number"
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                placeholder="Or enter custom amount in ₹"
                className="w-full bg-[#111] border border-[#222] rounded-xl p-2.5 text-xs text-white"
              />
            </div>

            {/* Payment Gateway Method */}
            <div>
              <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                Payment Gateway Method
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'upi', label: 'UPI / GPay', icon: Smartphone },
                  { id: 'card', label: 'Credit/Debit Card', icon: CreditCard },
                  { id: 'netbanking', label: 'Net Banking', icon: Globe },
                ].map((m) => {
                  const Icon = m.icon;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMethod(m.id as any)}
                      className={`p-2.5 rounded-xl border text-center flex flex-col items-center gap-1 text-[11px] font-bold transition-all ${
                        method === m.id
                          ? 'bg-[#C5A059]/20 border-[#C5A059] text-[#C5A059]'
                          : 'bg-[#111] border-[#222] text-gray-400'
                      }`}
                    >
                      <Icon className="w-4 h-4 text-[#C5A059]" />
                      <span>{m.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                Donor Name
              </label>
              <input
                type="text"
                value={donorName}
                onChange={(e) => setDonorName(e.target.value)}
                className="w-full bg-[#111] border border-[#222] rounded-xl p-2.5 text-xs text-white"
              />
            </div>

            <button
              type="submit"
              disabled={processing}
              className="w-full py-3 bg-[#C5A059] hover:bg-[#d1ad64] text-black font-extrabold rounded-xl text-xs uppercase tracking-wider shadow-md flex items-center justify-center gap-2 active:scale-98"
            >
              {processing ? (
                <span>Processing Secure Gateway...</span>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>
                    Proceed to Pay ₹{customAmount || amount} INR
                  </span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

