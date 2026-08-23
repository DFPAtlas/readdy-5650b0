import { useState, useCallback, useMemo } from 'react';
import { insights as initialInsights, portfolioActivity as initialActivity } from '@/mocks/lethubDemo';

export interface DemoState {
  activeNav: string;
  selectedPropertyId: string | null;
  showEntryOverlay: boolean;
  perspective: 'landlord' | 'tenant';
  maintenanceCompleted: boolean;
  contractorAssigned: string | null;
  gasSafetyRenewed: boolean;
  rentPaidForWillowClose: boolean;
  tenantMessageSent: boolean;
  repairCompleted: boolean;
  guidedTourStep: number;
  showGuidedTour: boolean;
  showCompletion: boolean;
  showBuildEnquiry: boolean;
  insights: typeof initialInsights;
  activity: typeof initialActivity;
}

export function createInitialState(): DemoState {
  return {
    activeNav: 'overview',
    selectedPropertyId: null,
    showEntryOverlay: true,
    perspective: 'landlord',
    maintenanceCompleted: false,
    contractorAssigned: null,
    gasSafetyRenewed: false,
    rentPaidForWillowClose: false,
    tenantMessageSent: false,
    repairCompleted: false,
    guidedTourStep: 0,
    showGuidedTour: false,
    showCompletion: false,
    showBuildEnquiry: false,
    insights: [...initialInsights],
    activity: [...initialActivity],
  };
}

export function useDemoState() {
  const [state, setState] = useState<DemoState>(createInitialState);

  const reset = useCallback(() => {
    setState(createInitialState());
  }, []);

  const updateState = useCallback((partial: Partial<DemoState>) => {
    setState(prev => ({ ...prev, ...partial }));
  }, []);

  const addActivity = useCallback((text: string, icon: string, colour: string) => {
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setState(prev => ({
      ...prev,
      activity: [{ time, text, icon, colour }, ...prev.activity],
    }));
  }, []);

  const resolveInsight = useCallback((insightId: string) => {
    setState(prev => ({
      ...prev,
      insights: prev.insights.map(i =>
        i.id === insightId ? { ...i, resolved: true } : i
      ),
    }));
  }, []);

  return { state, updateState, reset, addActivity, resolveInsight };
}