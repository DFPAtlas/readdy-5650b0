import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { listInspectionTemplates, getInspectionTemplateItems } from '@/lib/dataClient';
import type { InspectionTemplate, InspectionTemplateItem } from '@/types';
import Button from '@/components/base/Button';
import EmptyState from '@/components/feature/EmptyState';

export default function InspectionTemplatesPage() {
  const { user } = useAuth();
  const [templates, setTemplates] = useState<InspectionTemplate[] | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [items, setItems] = useState<InspectionTemplateItem[]>([]);

  const refresh = useCallback(async () => {
    if (!user?.garageId) return;
    const t = await listInspectionTemplates(user.garageId);
    setTemplates(t ?? []);
  }, [user?.garageId]);

  useEffect(() => { refresh(); }, [refresh]);

  async function handleExpand(templateId: string) {
    if (expandedId === templateId) { setExpandedId(null); return; }
    setExpandedId(templateId);
    if (!user?.garageId) return;
    const it = await getInspectionTemplateItems(user.garageId, templateId);
    setItems(it ?? []);
  }

  // Group items by section
  const sections = items.reduce<Record<string, InspectionTemplateItem[]>>((acc, item) => {
    const s = item.sectionName || 'General';
    if (!acc[s]) acc[s] = [];
    acc[s].push(item);
    return acc;
  }, {});

  if (!templates) {
    return <div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-2 border-primary-400 border-t-transparent rounded-full animate-spin" /></div>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground-950 font-heading">Inspection Templates</h1>
          <p className="mt-1 text-sm text-foreground-500">Create and manage inspection checklists for your workshop jobs.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Default templates — read-only examples */}
        <DefaultTemplateCard title="Vehicle Health Check" description="Standard vehicle health inspection covering lights, tyres, brakes, suspension, fluids and wipers." onExpand={handleExpand} />
        <DefaultTemplateCard title="MOT Pre-Check" description="Pre-MOT inspection covering all major MOT testable items to identify issues before the official test." onExpand={handleExpand} />
        <DefaultTemplateCard title="Interim Service" description="6-month or 6,000-mile interim service checklist including oil, filters, lights and basic checks." onExpand={handleExpand} />
        <DefaultTemplateCard title="Full Service" description="Annual full service inspection with all interim items plus spark plugs, fuel filter, brake fluid and comprehensive checks." onExpand={handleExpand} />
        <DefaultTemplateCard title="Quality Control" description="Post-work quality control checklist to verify all work has been completed to standard." onExpand={handleExpand} />
      </div>

      {templates.length > 0 && (
        <div className="mt-8">
          <h2 className="text-lg font-semibold text-foreground-800 font-heading mb-4">Your Templates</h2>
          <div className="space-y-3">
            {templates.map((t) => (
              <div key={t.id}>
                <div onClick={() => handleExpand(t.id)}
                  className="flex items-center justify-between p-4 bg-background-50 border border-background-200 rounded-xl cursor-pointer hover:border-background-300 transition-colors">
                  <div>
                    <div className="text-sm font-semibold text-foreground-800">{t.name}</div>
                    {t.description && <div className="text-xs text-foreground-500 mt-0.5">{t.description}</div>}
                  </div>
                  <i className={`${expandedId === t.id ? 'ri-arrow-up-s-line' : 'ri-arrow-down-s-line'} text-foreground-400`} aria-hidden="true"></i>
                </div>
                {expandedId === t.id && Object.keys(sections).length > 0 && (
                  <div className="mt-1 ml-2 border-l-2 border-background-200 pl-4 space-y-3 py-2">
                    {Object.entries(sections).map(([section, sectionItems]) => (
                      <div key={section}>
                        <div className="text-xs font-semibold text-foreground-600 uppercase tracking-wide mb-1.5">{section}</div>
                        <div className="space-y-1">
                          {sectionItems.map((item) => (
                            <div key={item.id} className="flex items-center gap-2 text-sm">
                              <span className={`w-2 h-2 rounded-full ${
                                item.responseType === 'condition' ? 'bg-green-400' : item.responseType === 'pass_fail' ? 'bg-blue-400' : 'bg-foreground-300'
                              }`} />
                              <span className="text-foreground-700">{item.label}</span>
                              {item.isRequired && <span className="text-xs text-red-500 font-medium">Required</span>}
                              {item.helpText && <span className="text-xs text-foreground-400">({item.helpText})</span>}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {(templates.length === 0) && (
        <div className="mt-8">
          <EmptyState icon="ri-clipboard-line" title="No custom templates" description="Create your first inspection template above or use the default templates." />
        </div>
      )}
    </div>
  );
}

function DefaultTemplateCard({ title, description, onExpand }: { title: string; description: string; onExpand: (id: string) => void }) {
  return (
    <div className="p-4 bg-background-50 border border-background-200 rounded-xl">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <i className="ri-clipboard-line text-foreground-500" aria-hidden="true"></i>
            <span className="text-sm font-semibold text-foreground-800">{title}</span>
          </div>
          <p className="text-xs text-foreground-500">{description}</p>
        </div>
        <span className="shrink-0 text-xs px-2 py-0.5 bg-secondary-100 text-secondary-700 rounded-full font-medium">Default</span>
      </div>
    </div>
  );
}