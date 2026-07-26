import React from 'react';
import { useAuth } from '../context/AuthContext';
import { SubscriptionPlan } from '../types';
import { SUBSCRIPTION_PLANS } from '../data/mockData';
import { Check, X } from 'lucide-react';

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SubscriptionModal: React.FC<SubscriptionModalProps> = ({ isOpen, onClose }) => {
  const { user, updateProfile } = useAuth();

  if (!isOpen) return null;

  const handleSelectPlan = (planName: SubscriptionPlan) => {
    updateProfile({ subscriptionPlan: planName });
    alert(`Your SheltrX account plan has been updated to ${planName}.`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="w-full max-w-2xl bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl p-6 shadow-2xl relative text-[#F5F5F5] my-8 space-y-6">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white bg-[#111] rounded-full"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center space-y-1">
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#C5A059] bg-[#C5A059]/10 px-3 py-1 rounded-full border border-[#C5A059]/30">
            SheltrX Membership Tiers
          </span>
          <h2 className="text-2xl font-black text-white">Select Your Platform Membership</h2>
          <p className="text-xs text-gray-400 max-w-md mx-auto">
            Free forever for disaster victims & individuals in need. Scaled features for NGOs, Employers, and Agencies.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SUBSCRIPTION_PLANS.map((plan) => {
            const isCurrent = user?.subscriptionPlan === plan.id;
            return (
              <div
                key={plan.id}
                className={`p-5 rounded-2xl border flex flex-col justify-between space-y-4 transition-all ${
                  plan.highlight
                    ? 'bg-[#111] border-[#C5A059] shadow-xl'
                    : 'bg-[#111] border-[#222] hover:border-[#333]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-sm font-extrabold text-[#C5A059]">{plan.name}</h3>
                    {plan.highlight && (
                      <span className="text-[9px] font-bold text-black bg-[#C5A059] px-2 py-0.5 rounded-full uppercase">
                        Popular
                      </span>
                    )}
                  </div>
                  <div className="text-xl font-black text-white">{plan.price}</div>
                  <p className="text-[11px] text-gray-400 mt-1">{plan.description}</p>
                </div>

                <ul className="space-y-1.5 text-[11px] text-gray-300">
                  {plan.features.map((feat, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => handleSelectPlan(plan.id)}
                  className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all ${
                    isCurrent
                      ? 'bg-[#1A1A1A] text-gray-400 border border-[#222] cursor-default'
                      : plan.highlight
                      ? 'bg-[#C5A059] text-black hover:bg-[#d1ad64] shadow-md'
                      : 'bg-[#1A1A1A] text-white hover:bg-[#222] border border-[#222]'
                  }`}
                >
                  {isCurrent ? 'Current Plan' : `Activate ${plan.name}`}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

