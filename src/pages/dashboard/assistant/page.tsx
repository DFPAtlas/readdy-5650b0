import { useState, useEffect, useRef, useCallback } from 'react';
import { listAIConversations, createAIConversation, deleteAIConversation, updateAIConversation, listAIMessages, sendAIMessage, regenerateAIMessage, submitAIFeedback, listAIDrafts, createAIDraft, updateAIDraftReview, listAIKnowledge, createAIKnowledge, updateAIKnowledge, deleteAIKnowledge, getAIUsageSummary, getAILimits } from '@/lib/dataClient';
import type { AIConversation, AIMessage, AIDraft, AIKnowledgeDocument, ContextType, DraftType, DraftReviewState, AIUsageSummary, AILimits } from '@/types/aiAssistant';
import { CONTEXT_TYPE_LABELS, DRAFT_TYPE_LABELS, DRAFT_REVIEW_LABELS, DRAFT_REVIEW_COLORS, KNOWLEDGE_TYPE_LABELS, KNOWLEDGE_APPROVAL_LABELS, CONVERSATION_STATUS_COLORS } from '@/types/aiAssistant';
import { useNavigate } from 'react-router-dom';

type Tab = 'chat' | 'drafts' | 'knowledge' | 'settings';

export default function AIAssistantPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('chat');
  const [conversations, setConversations] = useState<AIConversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<AIMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [contextType, setContextType] = useState<ContextType>('none');
  const [usageSummary, setUsageSummary] = useState<AIUsageSummary | null>(null);
  const [limits, setLimits] = useState<AILimits | null>(null);

  // Drafts
  const [drafts, setDrafts] = useState<AIDraft[]>([]);
  const [draftFilter, setDraftFilter] = useState<DraftReviewState | ''>('');
  const [editingDraft, setEditingDraft] = useState<AIDraft | null>(null);
  const [editedContent, setEditedContent] = useState('');

  // Knowledge
  const [knowledgeDocs, setKnowledgeDocs] = useState<AIKnowledgeDocument[]>([]);
  const [showNewKnowledge, setShowNewKnowledge] = useState(false);
  const [newKnowledgeTitle, setNewKnowledgeTitle] = useState('');
  const [newKnowledgeContent, setNewKnowledgeContent] = useState('');
  const [newKnowledgeType, setNewKnowledgeType] = useState('custom');

  // Settings
  const [showSettings, setShowSettings] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const loadConversations = useCallback(async () => {
    try {
      const data = await listAIConversations();
      setConversations(data || []);
    } catch (e: any) { /* ignore */ }
  }, []);

  const loadMessages = useCallback(async (convId: string) => {
    try {
      setLoading(true);
      const data = await listAIMessages(convId);
      setMessages(data || []);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadDrafts = useCallback(async () => {
    try {
      const data = await listAIDrafts(draftFilter || undefined);
      setDrafts(data || []);
    } catch (e: any) { /* ignore */ }
  }, [draftFilter]);

  const loadKnowledge = useCallback(async () => {
    try {
      const data = await listAIKnowledge();
      setKnowledgeDocs(data || []);
    } catch (e: any) { /* ignore */ }
  }, []);

  const loadUsage = useCallback(async () => {
    try {
      const [summary, lim] = await Promise.all([getAIUsageSummary(), getAILimits()]);
      setUsageSummary(summary);
      setLimits(lim);
    } catch (e: any) { /* ignore */ }
  }, []);

  useEffect(() => {
    loadConversations();
    loadUsage();
  }, [loadConversations, loadUsage]);

  useEffect(() => {
    if (tab === 'drafts') loadDrafts();
    if (tab === 'knowledge') loadKnowledge();
  }, [tab, loadDrafts, loadKnowledge]);

  useEffect(() => {
    if (activeConvId) loadMessages(activeConvId);
  }, [activeConvId, loadMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function handleNewConv() {
    setError(null);
    try {
      const conv = await createAIConversation({ title: 'New conversation' });
      setConversations(prev => [conv, ...prev]);
      setActiveConvId(conv.id);
      setMessages([]);
    } catch (e: any) {
      setError(e.message);
    }
  }

  async function handleDeleteConv(convId: string) {
    try {
      await deleteAIConversation(convId);
      setConversations(prev => prev.filter(c => c.id !== convId));
      if (activeConvId === convId) { setActiveConvId(null); setMessages([]); }
    } catch (e: any) { setError(e.message); }
  }

  async function handleSend() {
    if (!inputValue.trim() || !activeConvId) return;
    setError(null);
    const msg = inputValue;
    setInputValue('');
    setLoading(true);

    setMessages(prev => [...prev, { id: 'temp', conversation_id: activeConvId, garage_id: '', role: 'user', content: msg, tokens_input: null, tokens_output: null, provider: null, model_identifier: null, feedback: null, safety_reported_at: null, safety_reported_by: null, created_at: new Date().toISOString() }]);

    try {
      const data = await sendAIMessage(activeConvId, msg);
      setMessages(prev => prev.filter(m => m.id !== 'temp').concat(data));
    } catch (e: any) {
      setMessages(prev => [...prev, { id: 'error', conversation_id: activeConvId, garage_id: '', role: 'assistant', content: `Error: ${e.message}`, tokens_input: null, tokens_output: null, provider: null, model_identifier: null, feedback: null, safety_reported_at: null, safety_reported_by: null, created_at: new Date().toISOString() }]);
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleRegenerate(msgId: string) {
    if (!activeConvId) return;
    setLoading(true);
    try {
      const data = await regenerateAIMessage(activeConvId, msgId);
      setMessages(prev => prev.map(m => m.id === msgId ? { ...m, content: data.content } : m));
    } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  }

  async function handleFeedback(msgId: string, feedback: string) {
    try { await submitAIFeedback(msgId, feedback); } catch { /* ignore */ }
  }

  async function handleCreateDraft() {
    setError(null);
    try {
      const draft = await createAIDraft({ draft_type: 'job_summary', instruction: inputValue || 'Summarise the selected context' });
      setInputValue('');
      setTab('drafts');
      loadDrafts();
    } catch (e: any) { setError(e.message); }
  }

  async function handleApproveDraft(draftId: string) {
    try {
      await updateAIDraftReview(draftId, 'approved');
      loadDrafts();
      setEditingDraft(null);
    } catch (e: any) { setError(e.message); }
  }

  async function handleRejectDraft(draftId: string) {
    try { await updateAIDraftReview(draftId, 'rejected'); loadDrafts(); setEditingDraft(null); } catch (e: any) { setError(e.message); }
  }

  async function handleSaveEditedDraft() {
    if (!editingDraft) return;
    try {
      await updateAIDraftReview(editingDraft.id, 'inserted', editedContent);
      loadDrafts();
      setEditingDraft(null);
    } catch (e: any) { setError(e.message); }
  }

  async function handleCreateKnowledge() {
    if (!newKnowledgeTitle.trim() || !newKnowledgeContent.trim()) return;
    try {
      await createAIKnowledge({ title: newKnowledgeTitle, content: newKnowledgeContent, document_type: newKnowledgeType });
      setShowNewKnowledge(false);
      setNewKnowledgeTitle('');
      setNewKnowledgeContent('');
      loadKnowledge();
    } catch (e: any) { setError(e.message); }
  }

  async function handleApproveKnowledge(docId: string) {
    try { await updateAIKnowledge(docId, { approval_state: 'approved' }); loadKnowledge(); } catch (e: any) { setError(e.message); }
  }

  async function handleDeleteKnowledge(docId: string) {
    try { await deleteAIKnowledge(docId); loadKnowledge(); } catch (e: any) { setError(e.message); }
  }

  const isUnavailable = limits?.isPaused;

  return (
    <div className="flex h-[calc(100vh-56px)] bg-background-50">
      {/* Sidebar */}
      <div className="w-72 border-r border-background-200/70 flex flex-col bg-background-50">
        <div className="p-3 border-b border-background-200/70">
          <button onClick={handleNewConv} className="w-full text-sm font-medium bg-primary-500 text-background-50 dark:text-foreground-950 hover:bg-primary-600 rounded-lg px-4 py-2.5 whitespace-nowrap cursor-pointer transition-colors">
            <i className="ri-add-line mr-1.5"></i> New Conversation
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-background-200/70 px-3 py-1">
          {(['chat','drafts','knowledge','settings'] as Tab[]).map(t => (
            <button key={t} onClick={() => setTab(t)} className={`px-3 py-1.5 text-xs font-medium rounded-full whitespace-nowrap cursor-pointer transition-colors ${tab === t ? 'bg-primary-100 text-primary-700' : 'text-foreground-600 hover:text-foreground-900'}`}>
              {t === 'chat' ? 'Chat' : t === 'drafts' ? 'Drafts' : t === 'knowledge' ? 'Knowledge' : 'Settings'}
            </button>
          ))}
        </div>

        {/* Conversations list */}
        {tab === 'chat' && (
          <div className="flex-1 overflow-y-auto">
            {conversations.length === 0 && (
              <div className="p-4 text-center text-foreground-500 text-sm">No conversations yet</div>
            )}
            {conversations.map(conv => (
              <div key={conv.id} onClick={() => setActiveConvId(conv.id)} className={`flex items-center justify-between px-3 py-2.5 cursor-pointer border-b border-background-100/50 transition-colors ${activeConvId === conv.id ? 'bg-primary-50' : 'hover:bg-background-100'}`}>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium text-foreground-900 truncate">{conv.title || 'Untitled'}</div>
                  <div className="text-xs text-foreground-500 flex items-center gap-2">
                    <span>{conv.context_type ? CONTEXT_TYPE_LABELS[conv.context_type as ContextType] || conv.context_type : 'No context'}</span>
                    <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${CONVERSATION_STATUS_COLORS[conv.status] || ''}`}>{conv.status}</span>
                  </div>
                </div>
                <button onClick={(e) => { e.stopPropagation(); handleDeleteConv(conv.id); }} className="text-foreground-400 hover:text-red-500 cursor-pointer p-1" title="Delete">
                  <i className="ri-delete-bin-line text-xs"></i>
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Drafts list */}
        {tab === 'drafts' && (
          <div className="flex-1 overflow-y-auto">
            <div className="p-2">
              <select value={draftFilter} onChange={(e) => setDraftFilter(e.target.value as DraftReviewState | '')} className="w-full text-xs border border-background-200/70 rounded-md px-2 py-1.5 bg-background-50 text-foreground-700">
                <option value="">All States</option>
                <option value="generated">Generated</option>
                <option value="under_review">Under Review</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            {drafts.map(d => (
              <div key={d.id} onClick={() => { setEditingDraft(d); setEditedContent(d.final_content || d.generated_content); }} className={`px-3 py-2.5 cursor-pointer border-b border-background-100/50 hover:bg-background-100 transition-colors ${editingDraft?.id === d.id ? 'bg-primary-50' : ''}`}>
                <div className="text-sm font-medium text-foreground-900 truncate">{DRAFT_TYPE_LABELS[d.draft_type]}</div>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${DRAFT_REVIEW_COLORS[d.review_state]}`}>{DRAFT_REVIEW_LABELS[d.review_state]}</span>
                  <span className="text-xs text-foreground-500">{new Date(d.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Knowledge list */}
        {tab === 'knowledge' && (
          <div className="flex-1 overflow-y-auto">
            <div className="p-2">
              <button onClick={() => setShowNewKnowledge(true)} className="w-full text-xs border border-dashed border-background-200/70 rounded-lg px-3 py-2 text-foreground-500 hover:text-foreground-700 hover:border-background-400 cursor-pointer whitespace-nowrap transition-colors">
                + New Document
              </button>
            </div>
            {knowledgeDocs.map(doc => (
              <div key={doc.id} className="px-3 py-2.5 border-b border-background-100/50">
                <div className="text-sm font-medium text-foreground-900 truncate">{doc.title}</div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-foreground-500">{KNOWLEDGE_TYPE_LABELS[doc.document_type]}</span>
                  <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${doc.approval_state === 'approved' ? 'bg-green-100 text-green-800' : 'bg-accent-100 text-accent-900'}`}>{KNOWLEDGE_APPROVAL_LABELS[doc.approval_state]}</span>
                </div>
                <div className="flex gap-2 mt-1.5">
                  {doc.approval_state !== 'approved' && (
                    <button onClick={() => handleApproveKnowledge(doc.id)} className="text-xs text-primary-600 hover:text-primary-800 cursor-pointer whitespace-nowrap">Approve</button>
                  )}
                  <button onClick={() => handleDeleteKnowledge(doc.id)} className="text-xs text-red-500 hover:text-red-700 cursor-pointer whitespace-nowrap">Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Settings panel */}
        {tab === 'settings' && (
          <div className="flex-1 overflow-y-auto p-3">
            <h3 className="text-sm font-semibold text-foreground-900 mb-3">Usage & Limits</h3>
            {usageSummary && (
              <div className="space-y-3">
                <div className="bg-background-100 rounded-lg p-3">
                  <div className="text-xs text-foreground-500">Monthly Usage</div>
                  <div className="text-lg font-semibold text-foreground-900">{usageSummary.totalTokens.toLocaleString()} tokens</div>
                  <div className="text-xs text-foreground-500">{usageSummary.totalRequests} requests | {usageSummary.successRate}% success</div>
                </div>
                {usageSummary.monthlyLimit && (
                  <div className="bg-background-100 rounded-lg p-3">
                    <div className="text-xs text-foreground-500">Monthly Limit</div>
                    <div className="text-lg font-semibold text-foreground-900">{usageSummary.monthlyLimit.toLocaleString()} tokens</div>
                    <div className="w-full bg-background-200 rounded-full h-2 mt-1.5">
                      <div className="bg-primary-500 h-2 rounded-full" style={{ width: `${Math.min(100, limits?.percentage || 0)}%` }}></div>
                    </div>
                    <div className="text-xs text-foreground-500 mt-1">{limits?.percentage || 0}% used</div>
                  </div>
                )}
                <div className="text-xs text-foreground-500">Provider: {usageSummary.provider || 'None'} / {usageSummary.model || 'None'}</div>
              </div>
            )}
          </div>
        )}

        {/* Quick context selector (always visible at bottom) */}
        <div className="p-3 border-t border-background-200/70">
          <label className="text-[10px] text-foreground-500 uppercase tracking-wide font-medium block mb-1">Context</label>
          <select value={contextType} onChange={(e) => setContextType(e.target.value as ContextType)} className="w-full text-xs border border-background-200/70 rounded-md px-2 py-1.5 bg-background-50 text-foreground-700">
            {Object.entries(CONTEXT_TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col bg-background-50">
        {/* Header */}
        <div className="px-4 py-3 border-b border-background-200/70 flex items-center justify-between">
          <div>
            <h1 className="text-base font-semibold text-foreground-900">AI Workshop Assistant</h1>
            <p className="text-xs text-foreground-500">All outputs require human review before use</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => navigate('/admin/ai-operations')} className="text-xs text-foreground-500 hover:text-foreground-700 cursor-pointer whitespace-nowrap">
              <i className="ri-admin-line mr-1"></i>AI Ops
            </button>
          </div>
        </div>

        {/* Draft editor (when editing) */}
        {editingDraft && (
          <div className="mx-4 mt-3 p-4 border border-accent-300 bg-accent-50/50 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-foreground-900">{DRAFT_TYPE_LABELS[editingDraft.draft_type]} — {DRAFT_REVIEW_LABELS[editingDraft.review_state]}</span>
              <button onClick={() => setEditingDraft(null)} className="text-foreground-400 hover:text-foreground-700 cursor-pointer"><i className="ri-close-line"></i></button>
            </div>
            <textarea value={editedContent} onChange={(e) => setEditedContent(e.target.value)} className="w-full h-40 text-sm border border-background-200/70 rounded-lg p-3 bg-background-50 text-foreground-900 resize-none" />
            <div className="flex items-center gap-2 mt-2">
              <button onClick={handleSaveEditedDraft} className="text-xs font-medium bg-primary-500 text-background-50 dark:text-foreground-950 hover:bg-primary-600 rounded-md px-3 py-1.5 whitespace-nowrap cursor-pointer transition-colors">Save & Insert</button>
              <button onClick={() => handleApproveDraft(editingDraft.id)} className="text-xs font-medium bg-green-600 text-white hover:bg-green-700 rounded-md px-3 py-1.5 whitespace-nowrap cursor-pointer transition-colors">Approve</button>
              <button onClick={() => handleRejectDraft(editingDraft.id)} className="text-xs font-medium text-red-600 hover:text-red-700 rounded-md px-3 py-1.5 whitespace-nowrap cursor-pointer">Reject</button>
            </div>
          </div>
        )}

        {/* Chat area */}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          {isUnavailable && (
            <div className="mb-4 p-3 bg-accent-100/80 text-accent-900 rounded-lg text-sm flex items-center gap-2">
              <i className="ri-error-warning-line"></i>
              AI is currently paused for your garage. Contact an owner to resume.
            </div>
          )}
          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm flex items-center gap-2">
              <i className="ri-error-warning-line"></i>
              {error}
              <button onClick={() => setError(null)} className="ml-auto text-red-400 hover:text-red-600 cursor-pointer"><i className="ri-close-line"></i></button>
            </div>
          )}
          {!activeConvId && (
            <div className="flex flex-col items-center justify-center h-full text-foreground-500">
              <div className="w-16 h-16 flex items-center justify-center mb-4">
                <i className="ri-robot-2-line text-4xl text-foreground-300"></i>
              </div>
              <p className="text-sm font-medium">AI Workshop Assistant</p>
              <p className="text-xs mt-1">Start a new conversation or select one from the sidebar</p>
              <div className="flex gap-2 mt-4">
                <button onClick={handleNewConv} className="text-xs font-medium bg-primary-500 text-background-50 dark:text-foreground-950 hover:bg-primary-600 rounded-lg px-4 py-2 whitespace-nowrap cursor-pointer transition-colors">New Conversation</button>
              </div>
            </div>
          )}

          {activeConvId && messages.length === 0 && !loading && (
            <div className="flex flex-col items-center justify-center h-full text-foreground-500">
              <p className="text-sm">Start the conversation</p>
              <p className="text-xs mt-1 text-foreground-400">Ask about jobs, estimates, vehicles, or draft customer messages</p>
            </div>
          )}

          {messages.filter(m => m.id !== 'temp').map(msg => (
            <div key={msg.id} className={`mb-4 ${msg.role === 'user' ? 'flex justify-end' : 'flex justify-start'}`}>
              <div className={`max-w-[70%] rounded-lg px-4 py-3 ${msg.role === 'user' ? 'bg-primary-500 text-background-50 dark:text-foreground-950' : 'bg-background-100 text-foreground-900'}`}>
                <div className="text-sm whitespace-pre-wrap">{msg.content}</div>
                {msg.role === 'assistant' && (
                  <div className="flex items-center gap-2 mt-2 pt-2 border-t border-background-200/50">
                    <button onClick={() => handleRegenerate(msg.id)} className="text-xs text-foreground-500 hover:text-foreground-700 cursor-pointer whitespace-nowrap" title="Regenerate"><i className="ri-refresh-line mr-0.5"></i>Regen</button>
                    <button onClick={() => { navigator.clipboard.writeText(msg.content); }} className="text-xs text-foreground-500 hover:text-foreground-700 cursor-pointer whitespace-nowrap" title="Copy"><i className="ri-file-copy-line mr-0.5"></i>Copy</button>
                    <button onClick={() => handleFeedback(msg.id, 'helpful')} className="text-xs text-foreground-500 hover:text-green-600 cursor-pointer whitespace-nowrap" title="Helpful"><i className="ri-thumb-up-line"></i></button>
                    <button onClick={() => handleFeedback(msg.id, 'not_helpful')} className="text-xs text-foreground-500 hover:text-red-500 cursor-pointer whitespace-nowrap" title="Not Helpful"><i className="ri-thumb-down-line"></i></button>
                    <button onClick={() => handleFeedback(msg.id, 'safety_report')} className="text-xs text-red-400 hover:text-red-600 cursor-pointer whitespace-nowrap" title="Report Safety Concern"><i className="ri-alert-line"></i></button>
                  </div>
                )}
                {msg.tokens_input && (
                  <div className="text-[10px] text-foreground-400 mt-1">{msg.tokens_input + (msg.tokens_output || 0)} tokens</div>
                )}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input area */}
        <div className="px-4 py-3 border-t border-background-200/70">
          {activeConvId ? (
            <div className="flex items-end gap-2">
              <textarea
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                placeholder={loading ? 'AI is thinking...' : 'Ask about jobs, estimates, vehicles, or draft messages...'}
                className="flex-1 text-sm border border-background-200/70 rounded-lg px-3 py-2 bg-background-50 text-foreground-900 resize-none min-h-[40px] max-h-[120px]"
                rows={1}
                disabled={loading}
              />
              <button onClick={handleSend} disabled={loading || !inputValue.trim()} className="text-sm font-medium bg-primary-500 text-background-50 dark:text-foreground-950 hover:bg-primary-600 disabled:opacity-40 rounded-lg px-4 py-2 whitespace-nowrap cursor-pointer transition-colors">
                {loading ? <i className="ri-loader-4-line animate-spin"></i> : 'Send'}
              </button>
              <button onClick={handleCreateDraft} disabled={!inputValue.trim()} className="text-sm font-medium border border-background-200/70 text-foreground-700 hover:bg-background-100 disabled:opacity-40 rounded-lg px-3 py-2 whitespace-nowrap cursor-pointer transition-colors" title="Create draft">
                <i className="ri-draft-line"></i>
              </button>
            </div>
          ) : (
            <div className="text-center text-foreground-400 text-sm py-2">Select or create a conversation to start</div>
          )}
        </div>
      </div>

      {/* New Knowledge Modal */}
      {showNewKnowledge && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setShowNewKnowledge(false)}>
          <div className="bg-background-50 rounded-xl p-6 w-full max-w-lg mx-4" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-semibold text-foreground-900 mb-4">Add Knowledge Document</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-foreground-700 mb-1">Title</label>
                <input value={newKnowledgeTitle} onChange={(e) => setNewKnowledgeTitle(e.target.value)} className="w-full text-sm border border-background-200/70 rounded-md px-3 py-2 bg-background-50 text-foreground-900" placeholder="e.g. MOT procedure" />
              </div>
              <div>
                <label className="block text-xs font-medium text-foreground-700 mb-1">Type</label>
                <select value={newKnowledgeType} onChange={(e) => setNewKnowledgeType(e.target.value)} className="w-full text-sm border border-background-200/70 rounded-md px-3 py-2 bg-background-50 text-foreground-700">
                  {Object.entries(KNOWLEDGE_TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-foreground-700 mb-1">Content</label>
                <textarea value={newKnowledgeContent} onChange={(e) => setNewKnowledgeContent(e.target.value)} maxLength={500} className="w-full h-32 text-sm border border-background-200/70 rounded-md px-3 py-2 bg-background-50 text-foreground-900 resize-none" placeholder="Enter the document content..." />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <button onClick={() => setShowNewKnowledge(false)} className="text-sm text-foreground-600 hover:text-foreground-900 px-4 py-2 whitespace-nowrap cursor-pointer">Cancel</button>
              <button onClick={handleCreateKnowledge} className="text-sm font-medium bg-primary-500 text-background-50 dark:text-foreground-950 hover:bg-primary-600 rounded-lg px-4 py-2 whitespace-nowrap cursor-pointer transition-colors">Add Document</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}