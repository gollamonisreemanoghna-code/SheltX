import React, { useState } from 'react';
import { AI_EMERGENCY_INSIGHTS } from '../../data/sosMockData';
import { useTranslation } from '../../context/LanguageContext';
import {
  Sparkles,
  CheckCircle2,
  BrainCircuit,
  Zap,
} from 'lucide-react';

interface AIEmergencyInsightsProps {
  onExecuteAction?: (actionType: string, title: string) => void;
}

export const AIEmergencyInsights: React.FC<AIEmergencyInsightsProps> = ({ onExecuteAction }) => {
  const { t } = useTranslation();
  const [executedActions, setExecutedActions] = useState<{ [id: string]: boolean }>({});

  const handleActionClick = (id: string, actionType: string, title: string) => {
    setExecutedActions((prev) => ({ ...prev, [id]: true }));
    if (onExecuteAction) {
      onExecuteAction(actionType, title);
    }
  };

  return (
    <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-3xl p-6 shadow-2xl space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#1F1F1F] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <BrainCircuit className="w-5 h-5 text-[#C5A059] animate-pulse" />
            <h2 className="text-base font-black text-white uppercase tracking-wider">
              {t('aiPredictiveInsightsTitle')}
            </h2>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            {t('aiPredictiveInsightsDesc')}
          </p>
        </div>

        <span className="text-[10px] font-black uppercase px-3 py-1 rounded-full bg-[#C5A059]/10 text-[#C5A059] border border-[#C5A059]/30 flex items-center gap-1 shrink-0">
          <Sparkles className="w-3 h-3" /> {t('geminiModelTag')}
        </span>
      </div>

      {/* Insights Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {AI_EMERGENCY_INSIGHTS.map((insight) => {
          const isDone = executedActions[insight.id];

          return (
            <div
              key={insight.id}
              className={`p-5 rounded-2xl border transition-all space-y-4 relative overflow-hidden flex flex-col justify-between ${
                insight.severity === 'Critical'
                  ? 'border-red-500/40 bg-red-950/10'
                  : 'border-[#1F1F1F] bg-[#111]'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className={`text-[9px] font-black uppercase px-2.5 py-0.5 rounded-full border ${
                    insight.severity === 'Critical'
                      ? 'bg-red-500/20 text-red-400 border-red-500/40'
                      : 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                  }`}>
                    {insight.severity} Hazard • {insight.predictionScore}% Risk Confidence
                  </span>
                  <span className="text-[10px] font-mono text-gray-500">{insight.type}</span>
                </div>

                <h3 className="text-sm font-black text-white leading-snug">{insight.title}</h3>
                <p className="text-xs text-gray-400 leading-relaxed">{insight.description}</p>

                <div className="p-3 bg-[#0A0A0A] border border-[#222] rounded-xl space-y-1">
                  <span className="text-[10px] font-extrabold text-[#C5A059] uppercase tracking-wider block">
                    {t('aiRecommendation')}
                  </span>
                  <p className="text-xs text-gray-300 font-medium">{insight.recommendation}</p>
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-2 border-t border-[#222] flex items-center justify-between">
                <span className="text-[10px] text-gray-500 font-mono">Auto-generated Action</span>
                <button
                  type="button"
                  onClick={() => handleActionClick(insight.id, insight.actionType, insight.title)}
                  disabled={isDone}
                  className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all shadow-lg ${
                    isDone
                      ? 'bg-emerald-500 text-black border border-emerald-400 cursor-default'
                      : 'bg-[#C5A059] hover:bg-[#d1ad64] text-black active:scale-95'
                  }`}
                >
                  {isDone ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-black" /> {t('actionExecuted')}
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4" /> {insight.actionLabel}
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

