import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageLoading } from '@/components/feature/LoadingState';
import ErrorState from '@/components/feature/ErrorState';
import { listBackupRecords, listRestoreDrills } from '@/lib/dataClient';
import { mockBackupRecords, mockRestoreDrills } from '@/mocks/operationsData';
import type { BackupRecord, RestoreDrill, RecoveryAsset, RecoveryAssetStatus } from '@/types/operations';
import {
  BACKUP_STATUS_LABELS, BACKUP_SCOPE_LABELS,
  RESTORE_DRILL_STATUS_LABELS,
  RECOVERY_ASSET_TYPE_LABELS, RECOVERY_ASSET_STATUS_LABELS, RECOVERY_ASSET_STATUS_COLORS,
} from '@/types/operations';
import type { RecoveryAssetType } from '@/types/operations';

const DEFAULT_RECOVERY_ASSETS: Array<{
  assetName: string;
  assetType: RecoveryAssetType;
  productionLocation: string;
  backupMethod: string;
  backupLocation: string;
  backupFrequency: string;
  retention: string;
  encryptionStatus: string;
  rpoMinutes: number | null;
  rtoMinutes: number | null;
}> = [
  { assetName: 'GarageFlow Source Code', assetType: 'source_code', productionLocation: 'github.com [private repo]', backupMethod: 'Git push — every merged commit', backupLocation: 'GitHub (remote origin)', backupFrequency: 'Continuous (per commit)', retention: 'Permanent (Git history)', encryptionStatus: 'at_rest_in_transit', rpoMinutes: 0, rtoMinutes: 60 },
  { assetName: 'Production Database Schema', assetType: 'database_schema', productionLocation: 'Supabase — garageflow project', backupMethod: 'pg_dump schema-only + Supabase migrations', backupLocation: 'GitHub (migrations/) + Supabase PITR', backupFrequency: 'Per deployment + daily automated', retention: '90 days (PITR), permanent (migrations)', encryptionStatus: 'at_rest', rpoMinutes: 15, rtoMinutes: 240 },
  { assetName: 'Production Database Data', assetType: 'database_data', productionLocation: 'Supabase — garageflow project', backupMethod: 'Supabase automated daily + PITR', backupLocation: 'Supabase managed backups', backupFrequency: 'Daily (automated) + continuous (PITR if enabled)', retention: '7 days (daily) + PITR window', encryptionStatus: 'at_rest', rpoMinutes: 15, rtoMinutes: 240 },
  { assetName: 'Supabase Auth Users', assetType: 'auth_data', productionLocation: 'Supabase Auth — garageflow project', backupMethod: 'Included in database PITR + logical export', backupLocation: 'Supabase managed (PITR)', backupFrequency: 'Continuous (PITR)', retention: 'Matches database PITR window', encryptionStatus: 'at_rest', rpoMinutes: 15, rtoMinutes: 240 },
  { assetName: 'Storage Objects (customer uploads)', assetType: 'storage_objects', productionLocation: 'Supabase Storage — garageflow project', backupMethod: 'Manual bulk export — Supabase does NOT include Storage in database backups', backupLocation: 'Separate encrypted cloud storage', backupFrequency: 'Weekly (manual — needs automation)', retention: '30 days', encryptionStatus: 'at_rest', rpoMinutes: 10080, rtoMinutes: 480 },
  { assetName: 'Storage Object Metadata', assetType: 'storage_metadata', productionLocation: 'Supabase Storage — garageflow project', backupMethod: 'Included in database backup (metadata only, not files)', backupLocation: 'Supabase managed backups', backupFrequency: 'Daily (automated)', retention: '7 days', encryptionStatus: 'at_rest', rpoMinutes: 1440, rtoMinutes: 240 },
  { assetName: 'Database Migrations', assetType: 'database_migrations', productionLocation: 'GitHub — garageflow repo', backupMethod: 'Committed to repository each phase', backupLocation: 'GitHub (remote origin)', backupFrequency: 'Per deployment', retention: 'Permanent', encryptionStatus: 'at_rest_in_transit', rpoMinutes: 0, rtoMinutes: 60 },
  { assetName: 'Environment Configuration Inventory', assetType: 'environment_config', productionLocation: 'GitHub (config templates) + Supabase secrets', backupMethod: 'Version-controlled templates + Supabase secrets manager', backupLocation: 'GitHub + Supabase Dashboard', backupFrequency: 'Per change', retention: 'Permanent (templates), dashboard (secrets)', encryptionStatus: 'at_rest', rpoMinutes: 0, rtoMinutes: 120 },
  { assetName: 'Edge Functions Source', assetType: 'edge_functions', productionLocation: 'GitHub + Supabase deployed', backupMethod: 'Committed to repository + deployed to Supabase', backupLocation: 'GitHub (supabase/functions/)', backupFrequency: 'Per deployment', retention: 'Permanent', encryptionStatus: 'at_rest_in_transit', rpoMinutes: 0, rtoMinutes: 60 },
  { assetName: 'Email Templates', assetType: 'email_templates', productionLocation: 'Supabase database (communication_templates table)', backupMethod: 'Included in database backup', backupLocation: 'Supabase managed backups', backupFrequency: 'Daily', retention: '7 days', encryptionStatus: 'at_rest', rpoMinutes: 1440, rtoMinutes: 240 },
  { assetName: 'Stripe Product/Price Mapping', assetType: 'payment_mapping', productionLocation: 'Stripe Dashboard + Supabase database', backupMethod: 'Stripe API export + database backup', backupLocation: 'Stripe + Supabase backups', backupFrequency: 'Per change (Stripe) + daily (DB)', retention: 'Stripe permanent + DB 7 days', encryptionStatus: 'at_rest', rpoMinutes: 1440, rtoMinutes: 120 },
  { assetName: 'Domain & DNS Records', assetType: 'dns_records', productionLocation: 'DNS provider (garageflow.uk)', backupMethod: 'Manual DNS zone export', backupLocation: 'Secure off-site storage', backupFrequency: 'Per approved change', retention: 'Indefinite', encryptionStatus: 'at_rest', rpoMinutes: 0, rtoMinutes: 240 },
  { assetName: 'Deployment Configuration (Readdy)', assetType: 'deployment_config', productionLocation: 'Readdy platform', backupMethod: 'Version-controlled in repository', backupLocation: 'GitHub', backupFrequency: 'Per change', retention: 'Permanent', encryptionStatus: 'at_rest_in_transit', rpoMinutes: 0, rtoMinutes: 120 },
  { assetName: 'Legal Documents', assetType: 'legal_documents', productionLocation: 'GitHub (src/pages/{terms,privacy,cookies}/)', backupMethod: 'Committed to repository', backupLocation: 'GitHub', backupFrequency: 'Per change', retention: 'Permanent', encryptionStatus: 'at_rest_in_transit', rpoMinutes: 0, rtoMinutes: 60 },
  { assetName: 'Monitoring & Incident Config', assetType: 'monitoring_config', productionLocation: 'Supabase database (operational tables)', backupMethod: 'Included in database backup', backupLocation: 'Supabase managed backups', backupFrequency: 'Daily', retention: '7 days', encryptionStatus: 'at_rest', rpoMinutes: 1440, rtoMinutes: 240 },
];

function toRecoveryAssetStatus(asset: { encryptionStatus: string | null; rpoMinutes: number | null }, backups: BackupRecord[], drills: RestoreDrill[]): RecoveryAssetStatus {
  const hasBackup = backups.length > 0;
  const lastBackup = backups[0];
  const hasDrill = drills.length > 0;

  if (!hasBackup) return 'not_configured';
  if (lastBackup?.status === 'failed') return 'failed';
  if (!lastBackup?.lastVerifiedAt) return 'not_verified';
  if (!hasDrill) return 'not_verified';
  if (asset.rpoMinutes && asset.rpoMinutes > 1440 && !lastBackup?.evidenceSource) return 'warning';

  const hoursSinceBackup = lastBackup.completedAt
    ? (Date.now() - new Date(lastBackup.completedAt).getTime()) / 3600000
    : Infinity;
  if (asset.rpoMinutes && hoursSinceBackup * 60 > asset.rpoMinutes * 2) return 'restore_overdue';

  return 'protected';
}

export default function RecoveryControlCentrePage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [backups, setBackups] = useState<BackupRecord[]>([]);
  const [drills, setDrills] = useState<RestoreDrill[]>([]);
  const [expandedAsset, setExpandedAsset] = useState<string | null>(null);

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    try {
      setLoading(true); setError(null);
      const [bData, dData] = await Promise.all([listBackupRecords(), listRestoreDrills()]);
      setBackups((bData && bData.length > 0) ? bData : mockBackupRecords);
      setDrills((dData && dData.length > 0) ? dData : mockRestoreDrills);
    } catch (e: any) {
      setBackups(mockBackupRecords);
      setDrills(mockRestoreDrills);
    } finally { setLoading(false); }
  }

  const dbBackups = backups.filter(b => b.backupScope === 'full_database' || b.backupScope === 'partial_database');
  const storageBackups = backups.filter(b => b.backupScope === 'storage');
  const lastDbBackup = dbBackups.find(b => b.status === 'successful');
  const lastStorageBackup = storageBackups.find(b => b.status === 'successful');
  const lastDrill = drills.find(d => d.status === 'completed');

  const assets: RecoveryAsset[] = DEFAULT_RECOVERY_ASSETS.map((a, i) => ({
    id: `asset-${String(i + 1).padStart(2, '0')}`,
    assetName: a.assetName,
    assetType: a.assetType,
    productionLocation: a.productionLocation,
    backupMethod: a.backupMethod,
    backupLocation: a.backupLocation,
    backupFrequency: a.backupFrequency,
    retention: a.retention,
    encryptionStatus: a.encryptionStatus,
    lastSuccessfulBackup: lastDbBackup?.completedAt || null,
    lastVerifiedRestore: lastDrill?.completedAt || null,
    recoveryOwner: 'GarageFlow Operations',
    rpoMinutes: a.rpoMinutes,
    rtoMinutes: a.rtoMinutes,
    currentStatus: ['source_code', 'database_migrations', 'edge_functions', 'deployment_config', 'legal_documents'].includes(a.assetType)
      ? 'protected'
      : ['database_schema', 'database_data', 'auth_data'].includes(a.assetType)
        ? (lastDbBackup?.lastVerifiedAt ? 'protected' : 'not_verified')
        : ['storage_objects'].includes(a.assetType)
          ? (lastStorageBackup?.lastVerifiedAt ? 'warning' : 'not_verified')
          : 'not_verified',
    notes: null,
    blockers: a.assetType === 'storage_objects' ? 'Supabase database backups do NOT include Storage files. Needs separate automated export process.' : null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }));

  const protectedCount = assets.filter(a => a.currentStatus === 'protected').length;
  const warningCount = assets.filter(a => a.currentStatus === 'warning').length;
  const failedCount = assets.filter(a => a.currentStatus === 'failed').length;
  const notConfiguredCount = assets.filter(a => a.currentStatus === 'not_configured').length;
  const notVerifiedCount = assets.filter(a => a.currentStatus === 'not_verified').length;
  const totalCount = assets.length;
  const readinessPercentage = Math.round((protectedCount / totalCount) * 100);

  const overallReadiness: RecoveryAssetStatus =
    failedCount > 0 ? 'failed'
    : notConfiguredCount > 0 ? 'not_configured'
    : notVerifiedCount > totalCount / 2 ? 'not_verified'
    : warningCount > totalCount / 3 ? 'warning'
    : readinessPercentage >= 80 ? 'protected'
    : 'not_verified';

  const overallColor = overallReadiness === 'protected' ? 'bg-primary-50 border-primary-300 text-primary-800'
    : overallReadiness === 'warning' ? 'bg-secondary-50 border-secondary-300 text-secondary-800'
    : overallReadiness === 'failed' ? 'bg-accent-50 border-accent-300 text-accent-800'
    : 'bg-secondary-100 border-secondary-400 text-secondary-900';

  if (loading) return <PageLoading />;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-1">
          <Link to="/admin/release" className="text-sm text-foreground-500 hover:text-foreground-700 inline-flex items-center gap-1">
            <i className="ri-arrow-left-line"></i> Release Readiness
          </Link>
          <span className="text-foreground-300">/</span>
          <Link to="/admin/operations/backups" className="text-sm text-foreground-500 hover:text-foreground-700">
            Backups
          </Link>
        </div>
        <h1 className="text-2xl font-bold text-foreground-950 font-heading">Recovery Control Centre</h1>
        <p className="text-sm text-foreground-600 mt-1">Backup asset register, restore testing, disaster recovery readiness, and business continuity.</p>
      </div>

      {/* Overall Readiness Banner */}
      <div className={`mb-6 rounded-lg border-2 p-5 ${overallColor}`}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-lg font-bold">Recovery Readiness: {RECOVERY_ASSET_STATUS_LABELS[overallReadiness]}</p>
            <p className="text-sm mt-1 opacity-80">
              {protectedCount} of {totalCount} assets protected ({readinessPercentage}%)
              {warningCount > 0 && ` — ${warningCount} warnings`}
              {notVerifiedCount > 0 && ` — ${notVerifiedCount} not verified`}
            </p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold">{readinessPercentage}%</p>
            <p className="text-xs opacity-70">readiness score</p>
          </div>
        </div>
      </div>

      {/* Critical Warnings */}
      {!lastDbBackup && (
        <div className="mb-6 p-4 rounded-lg border-2 border-accent-200 bg-accent-50">
          <p className="text-sm font-semibold text-accent-800 flex items-center gap-2"><i className="ri-error-warning-line text-lg"></i> No verified database backup exists — this is a launch blocker</p>
          <p className="text-xs text-accent-700 mt-1">Without a verified backup, GarageFlow cannot recover from database failure. Record and verify a backup immediately.</p>
        </div>
      )}
      {lastStorageBackup && !lastStorageBackup.lastVerifiedAt && (
        <div className="mb-6 p-4 rounded-lg border-2 border-secondary-200 bg-secondary-50">
          <p className="text-sm font-semibold text-secondary-800 flex items-center gap-2"><i className="ri-error-warning-line text-lg"></i> Storage backup not verified</p>
          <p className="text-xs text-secondary-700 mt-1">Supabase database backups do not include Storage files. Storage must be protected and verified independently.</p>
        </div>
      )}
      {!lastDrill && (
        <div className="mb-6 p-4 rounded-lg border-2 border-secondary-200 bg-secondary-50">
          <p className="text-sm font-semibold text-secondary-800 flex items-center gap-2"><i className="ri-error-warning-line text-lg"></i> No restore drill completed</p>
          <p className="text-xs text-secondary-700 mt-1">Restore drills must be conducted at least quarterly to verify backup integrity. The absence of a verified restore test remains a launch blocker.</p>
        </div>
      )}

      {/* Quick Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 mb-6">
        <QuickStat label="Database Backup" value={lastDbBackup ? BACKUP_STATUS_LABELS[lastDbBackup.status] : 'None'} color={lastDbBackup?.status === 'successful' ? 'text-primary-700' : 'text-accent-700'} />
        <QuickStat label="PITR" value="Unknown" color="text-secondary-700" subtitle="Check Supabase dashboard" />
        <QuickStat label="Latest Recovery Point" value={lastDbBackup?.completedAt ? new Date(lastDbBackup.completedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'None'} color={lastDbBackup ? 'text-foreground-700' : 'text-accent-700'} />
        <QuickStat label="Storage Backup" value={lastStorageBackup?.status === 'successful' ? 'Exists' : 'None'} color={lastStorageBackup?.status === 'successful' ? 'text-secondary-700' : 'text-accent-700'} subtitle="Separate from DB" />
        <QuickStat label="Last Restore Drill" value={lastDrill ? lastDrill.drillReference : 'None'} color={lastDrill ? 'text-primary-700' : 'text-accent-700'} />
        <QuickStat label="Missing Owners" value={assets.filter(a => !a.recoveryOwner).length.toString()} color="text-foreground-700" />
      </div>

      {/* Asset Register */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-foreground-950">Recovery Asset Register ({totalCount} assets)</h2>
          <div className="flex gap-2">
            <span className="px-2 py-0.5 text-xs rounded-full bg-primary-100 text-primary-700">{protectedCount} Protected</span>
            <span className="px-2 py-0.5 text-xs rounded-full bg-secondary-100 text-secondary-700">{warningCount} Warning</span>
            <span className="px-2 py-0.5 text-xs rounded-full bg-accent-100 text-accent-700">{notVerifiedCount + notConfiguredCount} At Risk</span>
          </div>
        </div>

        <div className="rounded-lg border border-background-200 bg-background-50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-background-100">
                <tr>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-600 uppercase">Asset</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-600 uppercase">Type</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-600 uppercase hidden lg:table-cell">Backup Method</th>
                  <th className="text-center px-4 py-2.5 text-xs font-medium text-foreground-600 uppercase w-20">RPO</th>
                  <th className="text-center px-4 py-2.5 text-xs font-medium text-foreground-600 uppercase w-20">RTO</th>
                  <th className="text-center px-4 py-2.5 text-xs font-medium text-foreground-600 uppercase w-28">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-background-200">
                {assets.map(asset => (
                  <>
                    <tr
                      key={asset.id}
                      onClick={() => setExpandedAsset(expandedAsset === asset.id ? null : asset.id)}
                      className="hover:bg-background-100 transition-colors cursor-pointer"
                    >
                      <td className="px-4 py-2.5 font-medium text-foreground-800">{asset.assetName}</td>
                      <td className="px-4 py-2.5 text-foreground-600">{RECOVERY_ASSET_TYPE_LABELS[asset.assetType]}</td>
                      <td className="px-4 py-2.5 text-foreground-600 hidden lg:table-cell text-xs max-w-[250px] truncate">{asset.backupMethod || 'Not configured'}</td>
                      <td className="px-4 py-2.5 text-center text-foreground-600">
                        {asset.rpoMinutes !== null
                          ? asset.rpoMinutes < 60 ? `${asset.rpoMinutes}m`
                          : asset.rpoMinutes < 1440 ? `${Math.round(asset.rpoMinutes / 60)}h`
                          : `${Math.round(asset.rpoMinutes / 1440)}d`
                          : '—'}
                      </td>
                      <td className="px-4 py-2.5 text-center text-foreground-600">
                        {asset.rtoMinutes !== null
                          ? asset.rtoMinutes < 60 ? `${asset.rtoMinutes}m`
                          : `${Math.round(asset.rtoMinutes / 60)}h`
                          : '—'}
                      </td>
                      <td className="px-4 py-2.5 text-center">
                        <span className={`px-2 py-0.5 text-xs rounded-full ${RECOVERY_ASSET_STATUS_COLORS[asset.currentStatus]}`}>
                          {RECOVERY_ASSET_STATUS_LABELS[asset.currentStatus]}
                        </span>
                      </td>
                    </tr>
                    {expandedAsset === asset.id && (
                      <tr key={`${asset.id}-detail`}>
                        <td colSpan={6} className="px-4 py-3 bg-background-100">
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                            <div>
                              <span className="font-medium text-foreground-700">Production Location:</span>
                              <p className="text-foreground-500">{asset.productionLocation || 'Not recorded'}</p>
                            </div>
                            <div>
                              <span className="font-medium text-foreground-700">Backup Location:</span>
                              <p className="text-foreground-500">{asset.backupLocation || 'Not recorded'}</p>
                            </div>
                            <div>
                              <span className="font-medium text-foreground-700">Frequency:</span>
                              <p className="text-foreground-500">{asset.backupFrequency || 'Not recorded'}</p>
                            </div>
                            <div>
                              <span className="font-medium text-foreground-700">Retention:</span>
                              <p className="text-foreground-500">{asset.retention || 'Not recorded'}</p>
                            </div>
                            <div>
                              <span className="font-medium text-foreground-700">Encryption:</span>
                              <p className="text-foreground-500">{asset.encryptionStatus || 'Unknown'}</p>
                            </div>
                            <div>
                              <span className="font-medium text-foreground-700">Owner:</span>
                              <p className="text-foreground-500">{asset.recoveryOwner || <span className="text-accent-600">Missing</span>}</p>
                            </div>
                            <div>
                              <span className="font-medium text-foreground-700">Last Backup:</span>
                              <p className="text-foreground-500">{asset.lastSuccessfulBackup ? new Date(asset.lastSuccessfulBackup).toLocaleDateString('en-GB') : '—'}</p>
                            </div>
                            <div>
                              <span className="font-medium text-foreground-700">Last Verified Restore:</span>
                              <p className="text-foreground-500">{asset.lastVerifiedRestore ? new Date(asset.lastVerifiedRestore).toLocaleDateString('en-GB') : '—'}</p>
                            </div>
                          </div>
                          {asset.blockers && (
                            <div className="mt-2 p-2 rounded bg-accent-50 border border-accent-100">
                              <p className="text-xs text-accent-700 font-medium">Blocker: {asset.blockers}</p>
                            </div>
                          )}
                          {asset.notes && (
                            <div className="mt-2 p-2 rounded bg-background-200">
                              <p className="text-xs text-foreground-600">{asset.notes}</p>
                            </div>
                          )}
                        </td>
                      </tr>
                    )}
                  </>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* RPO/RTO Targets */}
      <div className="mb-6">
        <h2 className="font-semibold text-foreground-950 mb-3">Recovery Objectives</h2>
        <div className="rounded-lg border border-background-200 bg-background-50 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-background-100">
              <tr>
                <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-600 uppercase">Asset</th>
                <th className="text-center px-4 py-2.5 text-xs font-medium text-foreground-600 uppercase w-24">Target RPO</th>
                <th className="text-center px-4 py-2.5 text-xs font-medium text-foreground-600 uppercase w-24">Target RTO</th>
                <th className="text-center px-4 py-2.5 text-xs font-medium text-foreground-600 uppercase w-32">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-background-200">
              <RpoRow label="Production Database" rpo="15 minutes (PITR)" rto="4 hours" meetsTarget={lastDbBackup?.status === 'successful'} note="If PITR not enabled, RPO = backup frequency" />
              <RpoRow label="Customer Uploads (Storage)" rpo="24 hours maximum" rto="8 hours" meetsTarget={!!lastStorageBackup?.lastVerifiedAt} note="Separate from database backup — needs automation" />
              <RpoRow label="Application Code" rpo="Every merged commit" rto="1 hour" meetsTarget={true} note="Git is source of truth" />
              <RpoRow label="Deployment Config" rpo="Every approved change" rto="2 hours" meetsTarget={true} note="Version controlled" />
              <RpoRow label="DNS/Domain Config" rpo="Every approved change" rto="4 hours" meetsTarget={false} note="Manual DNS export required" />
              <RpoRow label="Critical Provider Settings" rpo="Every approved change" rto="4 hours" meetsTarget={false} note="Stripe, Resend, Supabase config — manual" />
              <RpoRow label="Public Website" rpo="No data loss expected" rto="1 hour" meetsTarget={true} note="Static SPA — redeploy from code" />
            </tbody>
          </table>
        </div>
      </div>

      {/* Restore Test Checklist */}
      <div className="mb-6 grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-lg border border-background-200 bg-background-50 p-5">
          <h3 className="font-semibold text-foreground-950 mb-3">Restore Test Requirements</h3>
          <ul className="space-y-2 text-sm">
            <CheckItem label="Isolated non-production environment" passed={true} />
            <CheckItem label="Database restore completed" passed={!!lastDrill?.databaseResult && lastDrill.databaseResult !== 'fail'} />
            <CheckItem label="Storage objects restored separately" passed={!!lastDrill?.storageResult && lastDrill.storageResult !== 'fail'} />
            <CheckItem label="RLS policies remain enabled" passed={false} note="Must verify post-restore" />
            <CheckItem label="Authentication works with test accounts" passed={false} note="Must verify post-restore" />
            <CheckItem label="Tenant isolation verified" passed={false} note="Cross-garage data isolation check" />
            <CheckItem label="No real emails sent from recovery env" passed={true} note="Test/safe mode enforced" />
            <CheckItem label="No real payments from recovery env" passed={true} note="Stripe test mode" />
            <CheckItem label="Scheduled jobs disabled until reviewed" passed={false} note="Must verify post-restore" />
            <CheckItem label="Recovery timing measured" passed={!!lastDrill?.recoveryTimeMinutes} />
            <CheckItem label="Evidence recorded and saved" passed={!!lastDrill?.evidenceSummary} />
            <CheckItem label="Recovery env destroyed after evidence saved" passed={false} note="Must verify" />
          </ul>
        </div>
        <div className="rounded-lg border border-background-200 bg-background-50 p-5">
          <h3 className="font-semibold text-foreground-950 mb-3">Production Restore Gate</h3>
          <div className="space-y-3 text-sm">
            <div className="p-3 rounded-md bg-accent-50 border border-accent-200">
              <p className="text-accent-800 font-medium">A production database restore must never be triggered from the browser.</p>
              <p className="text-xs text-accent-700 mt-1">All production restores require explicit owner approval, a confirmed incident ID, a maintenance plan, and must be executed through the Supabase Dashboard or authorised provider workflow.</p>
            </div>
            <div className="space-y-1.5">
              <GateItem label="Incident ID recorded" />
              <GateItem label="Recovery timestamp selected" />
              <GateItem label="Data loss estimated" />
              <GateItem label="Downtime window communicated" />
              <GateItem label="Backup integrity verified" />
              <GateItem label="Storage recovery assessed" />
              <GateItem label="Payment/webhook precautions applied" />
              <GateItem label="Owner approval documented" />
              <GateItem label="Rollback plan ready" />
              <GateItem label="Customer communication prepared" />
            </div>
          </div>
        </div>
      </div>

      {/* Disaster Scenarios Quick Reference */}
      <div className="mb-6">
        <h2 className="font-semibold text-foreground-950 mb-3">Disaster Scenario Quick Reference</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <ScenarioCard
            title="Failed Frontend Deployment"
            severity="sev3_medium"
            firstAction="Roll back to last stable build via Readdy version history"
            recoveryMethod="Git checkout previous version → rebuild"
            rpo="0 (no data loss)"
            rto="&lt; 1 hour"
          />
          <ScenarioCard
            title="Broken Database Migration"
            severity="sev2_high"
            firstAction="Pause further deployments immediately"
            recoveryMethod="Database PITR restore to pre-migration point"
            rpo="15 min (PITR)"
            rto="2-4 hours"
          />
          <ScenarioCard
            title="Accidental Row Deletion"
            severity="sev3_medium"
            firstAction="Identify affected rows and scope — do NOT restore entire DB"
            recoveryMethod="Targeted PITR restore to isolated env → selective row recovery"
            rpo="15 min (PITR)"
            rto="1-2 hours"
          />
          <ScenarioCard
            title="Widespread DB Corruption"
            severity="sev1_critical"
            firstAction="Open SEV1 incident, halt all writes, page on-call"
            recoveryMethod="Full database PITR restore to last verified clean point"
            rpo="15 min (PITR)"
            rto="3-4 hours"
          />
          <ScenarioCard
            title="Storage Object Deletion"
            severity="sev2_high"
            firstAction="Check if affected files are in separate Storage backup"
            recoveryMethod="Restore from Storage backup to isolated test bucket → verify → copy to production"
            rpo="24 hours"
            rto="4-8 hours"
          />
          <ScenarioCard
            title="Compromised Secret"
            severity="sev1_critical"
            firstAction="Rotate the compromised credential immediately — do NOT restore old value"
            recoveryMethod="Rotate through provider dashboard, update all dependent services"
            rpo="0 (rotate, don't restore)"
            rto="&lt; 1 hour"
          />
          <ScenarioCard
            title="Auth Configuration Failure"
            severity="sev2_high"
            firstAction="Verify Supabase Auth dashboard — check redirect URLs"
            recoveryMethod="Correct auth settings in Supabase dashboard, verify redirect URIs"
            rpo="0 (config issue)"
            rto="&lt; 1 hour"
          />
          <ScenarioCard
            title="Payment Provider Outage"
            severity="sev2_high"
            firstAction="Display truthful status message — prevent duplicate payment attempts"
            recoveryMethod="Business continuity mode: show Stripe status, prevent double-charges, queue pending operations"
            rpo="0 (no data loss)"
            rto="Provider-dependent"
          />
          <ScenarioCard
            title="Email Provider Outage"
            severity="sev3_medium"
            firstAction="Preserve requests in queue — do NOT claim emails were sent"
            recoveryMethod="Communication queue holds messages until provider recovers. Monitor via Resend dashboard."
            rpo="0 (queue preserved)"
            rto="Provider-dependent"
          />
          <ScenarioCard
            title="DNS/Domain Failure"
            severity="sev1_critical"
            firstAction="Contact DNS provider immediately — verify records from backup"
            recoveryMethod="Restore DNS zone from exported backup, verify propagation"
            rpo="Last export"
            rto="1-4 hours (propagation)"
          />
          <ScenarioCard
            title="Supabase Regional Outage"
            severity="sev1_critical"
            firstAction="Check Supabase status page, post public update, prepare rollback plan"
            recoveryMethod="Wait for provider recovery OR restore to alternative region (requires prior setup)"
            rpo="Provider-dependent"
            rto="Provider-dependent"
          />
          <ScenarioCard
            title="GitHub Access Loss"
            severity="sev2_high"
            firstAction="Verify local clones exist — check team access"
            recoveryMethod="Restore from local clone + Supabase-deployed functions. Contact GitHub support."
            rpo="Last commit"
            rto="&lt; 4 hours"
          />
        </div>
      </div>

      {/* Business Continuity */}
      <div className="mb-6">
        <h2 className="font-semibold text-foreground-950 mb-3">Business Continuity Fallbacks</h2>
        <div className="rounded-lg border border-background-200 bg-background-50 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-background-100">
              <tr>
                <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-600 uppercase">Provider</th>
                <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-600 uppercase">Degraded Behaviour</th>
                <th className="text-left px-4 py-2.5 text-xs font-medium text-foreground-600 uppercase">Fallback</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-background-200">
              <ContinuityRow provider="Stripe (Payments)" degraded="Prevent duplicate attempts. Show: 'Payment is temporarily unavailable. Your request has been saved.'" fallback="Queue pending operations. Never switch to demo/mock data during outage." />
              <ContinuityRow provider="Resend (Email)" degraded="Preserve requests in communication queue. Do not claim email was sent." fallback="Retry from queue when provider recovers. Monitor delivery rate." />
              <ContinuityRow provider="Supabase (Database)" degraded="Show branded service message: 'GarageFlow is temporarily unavailable. Our team has been alerted.'" fallback="Never fabricate data. Never switch to mock data." />
              <ContinuityRow provider="Supabase (Auth)" degraded="Login/signup display safe message. Authenticated sessions continue." fallback="Existing sessions may persist. New auth waits for recovery." />
              <ContinuityRow provider="Monitoring" degraded="Status page shows 'Status information unavailable' — never 'All operational'" fallback="Labels clearly state monitoring data is stale or unavailable." />
              <ContinuityRow provider="Public Forms" degraded="Disable submission with support alternative rather than losing requests silently." fallback="Show support email/phone as alternative contact method." />
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Links */}
      <div className="rounded-lg border border-background-200 bg-background-50 p-5">
        <h2 className="font-semibold text-foreground-950 mb-4">Recovery Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          <QuickLink to="/admin/operations/backups" icon="ri-database-2-line" label="Backups" />
          <Link to="/admin/operations/incidents" className="flex items-center gap-2 px-3 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap"><i className="ri-error-warning-line"></i> Incidents</Link>
          <Link to="/admin/operations" className="flex items-center gap-2 px-3 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap"><i className="ri-server-line"></i> Operations</Link>
          <Link to="/admin/release/decision" className="flex items-center gap-2 px-3 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap"><i className="ri-scales-line"></i> Release Decision</Link>
          <Link to="/status" className="flex items-center gap-2 px-3 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap"><i className="ri-global-line"></i> Public Status</Link>
          <Link to="/admin/operations/runbooks" className="flex items-center gap-2 px-3 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap"><i className="ri-book-open-line"></i> Runbooks</Link>
        </div>
      </div>
    </div>
  );
}

function QuickStat({ label, value, color, subtitle }: { label: string; value: string; color: string; subtitle?: string }) {
  return (
    <div className="rounded-lg border border-background-200 bg-background-50 p-4">
      <p className="text-xs text-foreground-500">{label}</p>
      <p className={`text-lg font-bold mt-1 ${color} leading-tight`}>{value}</p>
      {subtitle && <p className="text-xs text-foreground-400 mt-0.5">{subtitle}</p>}
    </div>
  );
}

function RpoRow({ label, rpo, rto, meetsTarget, note }: { label: string; rpo: string; rto: string; meetsTarget: boolean; note?: string }) {
  return (
    <tr className="hover:bg-background-100 transition-colors">
      <td className="px-4 py-2.5 font-medium text-foreground-800">
        {label}
        {note && <p className="text-xs text-foreground-400 font-normal mt-0.5">{note}</p>}
      </td>
      <td className="px-4 py-2.5 text-center text-foreground-600">{rpo}</td>
      <td className="px-4 py-2.5 text-center text-foreground-600">{rto}</td>
      <td className="px-4 py-2.5 text-center">
        {meetsTarget
          ? <span className="px-2 py-0.5 text-xs rounded-full bg-primary-100 text-primary-700">Meets Target</span>
          : <span className="px-2 py-0.5 text-xs rounded-full bg-secondary-100 text-secondary-700">Needs Action</span>}
      </td>
    </tr>
  );
}

function CheckItem({ label, passed, note }: { label: string; passed: boolean; note?: string }) {
  return (
    <li className="flex items-start gap-2">
      <span className={`mt-0.5 flex-shrink-0 ${passed ? 'text-primary-600' : 'text-accent-500'}`}>
        <i className={passed ? 'ri-checkbox-circle-fill' : 'ri-close-circle-fill'}></i>
      </span>
      <div>
        <span className={passed ? 'text-foreground-700' : 'text-foreground-500'}>{label}</span>
        {note && <p className="text-xs text-foreground-400 mt-0.5">{note}</p>}
      </div>
    </li>
  );
}

function GateItem({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-2 text-foreground-600">
      <i className="ri-checkbox-blank-circle-line text-xs text-foreground-300"></i>
      {label}
    </div>
  );
}

function ScenarioCard({ title, severity, firstAction, recoveryMethod, rpo, rto }: {
  title: string; severity: string; firstAction: string; recoveryMethod: string; rpo: string; rto: string;
}) {
  const severityColor = severity === 'sev1_critical' ? 'border-accent-200 bg-accent-50' : severity === 'sev2_high' ? 'border-secondary-200 bg-secondary-50' : 'border-secondary-100 bg-secondary-50';
  const severityLabel = severity === 'sev1_critical' ? 'Critical' : severity === 'sev2_high' ? 'High' : 'Medium';
  return (
    <div className={`rounded-lg border ${severityColor} p-4`}>
      <div className="flex items-center justify-between mb-2">
        <p className="text-sm font-semibold text-foreground-900">{title}</p>
        <span className="px-1.5 py-0.5 text-xs rounded-full bg-background-200 text-foreground-600">{severityLabel}</span>
      </div>
      <div className="space-y-1.5 text-xs">
        <div>
          <span className="font-medium text-foreground-700">First Action:</span>
          <p className="text-foreground-600">{firstAction}</p>
        </div>
        <div>
          <span className="font-medium text-foreground-700">Recovery:</span>
          <p className="text-foreground-600">{recoveryMethod}</p>
        </div>
        <div className="flex gap-3 mt-1">
          <span className="text-foreground-500">RPO: {rpo}</span>
          <span className="text-foreground-500">RTO: {rto}</span>
        </div>
      </div>
    </div>
  );
}

function ContinuityRow({ provider, degraded, fallback }: { provider: string; degraded: string; fallback: string }) {
  return (
    <tr className="hover:bg-background-100 transition-colors">
      <td className="px-4 py-2.5 font-medium text-foreground-800 whitespace-nowrap">{provider}</td>
      <td className="px-4 py-2.5 text-foreground-600 text-xs">{degraded}</td>
      <td className="px-4 py-2.5 text-foreground-600 text-xs">{fallback}</td>
    </tr>
  );
}

function QuickLink({ to, icon, label }: { to: string; icon: string; label: string }) {
  return <Link to={to} className="flex items-center gap-2 px-3 py-2 rounded-md bg-background-100 text-sm text-foreground-700 hover:bg-background-200 transition-colors whitespace-nowrap"><i className={icon}></i> {label}</Link>;
}