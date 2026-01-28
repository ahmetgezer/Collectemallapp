/**
 * Enhanced Google Drive Backup Hook with Cloud Sync
 * Retry logic, offline queue, conflict resolution ile
 */

import { useCallback, useState } from 'react';
import {
  BackupVersioning,
  ConflictResolver,
  CURRENT_SCHEMA_VERSION,
  SchemaMigration,
} from '../utils/backupConflictResolver';
import {
  cloudSyncManager,
  incrementalSync,
  SYNC_OPERATION_TYPES,
  SYNC_STATUS,
} from '../utils/cloudSyncManager';
import { logger } from '../utils/logger';
import { alertImportant } from '../utils/alertStrategy';

/**
 * Cloud sync backup hook
 */
export const useCloudSyncBackup = () => {
  const [syncing, setSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState(null);
  const [queueStatus, setQueueStatus] = useState({});

  /**
   * Queue backup operation
   */
  const queueBackup = useCallback(async (collectionType, data) => {
    try {
      setSyncing(true);

      const operationId = await cloudSyncManager.queueOperation({
        type: SYNC_OPERATION_TYPES.BACKUP,
        collectionType,
        data,
        timestamp: new Date().toISOString(),
        maxRetries: 3,
      });

      setSyncStatus({ status: 'queued', operationId });

      logger.log(' Backup queued:', {
        operationId,
        collectionType,
        itemCount: data.length,
      });

      return operationId;
    } catch (error) {
      logger.error('Failed to queue backup:', error);
      setSyncStatus({ status: 'error', error: error.message });
      throw error;
    } finally {
      setSyncing(false);
    }
  }, []);

  /**
   * Queue restore operation
   */
  const queueRestore = useCallback(async (collectionType, versionId = null) => {
    try {
      setSyncing(true);

      const operationId = await cloudSyncManager.queueOperation({
        type: SYNC_OPERATION_TYPES.RESTORE,
        collectionType,
        versionId,
        timestamp: new Date().toISOString(),
        maxRetries: 3,
      });

      setSyncStatus({ status: 'restoring', operationId });

      logger.log(' Restore queued:', {
        operationId,
        collectionType,
        versionId,
      });

      return operationId;
    } catch (error) {
      logger.error('Failed to queue restore:', error);
      setSyncStatus({ status: 'error', error: error.message });
      throw error;
    } finally {
      setSyncing(false);
    }
  }, []);

  /**
   * Process sync queue (manually trigger)
   */
  const processSyncQueue = useCallback(async () => {
    try {
      setSyncing(true);
      await cloudSyncManager.processSyncQueue();
      const status = cloudSyncManager.getQueueStatus();
      setQueueStatus(status);
    } catch (error) {
      logger.error('Failed to process sync queue:', error);
    } finally {
      setSyncing(false);
    }
  }, []);

  /**
   * Get current queue status
   */
  const getQueueStatus = useCallback(() => {
    return cloudSyncManager.getQueueStatus();
  }, []);

  /**
   * Clear failed operations
   */
  const clearFailedOperations = useCallback(() => {
    cloudSyncManager.syncQueue = cloudSyncManager.syncQueue.filter(
      (op) => op.status !== SYNC_STATUS.FAILED
    );
    cloudSyncManager.persistQueue();
  }, []);

  /**
   * Subscribe to sync events
   */
  const subscribeSyncEvents = useCallback((callback) => {
    return cloudSyncManager.addListener(callback);
  }, []);

  return {
    syncing,
    syncStatus,
    queueStatus,
    queueBackup,
    queueRestore,
    processSyncQueue,
    getQueueStatus,
    clearFailedOperations,
    subscribeSyncEvents,
  };
};

/**
 * Conflict detection hook
 */
export const useConflictDetection = () => {
  const [conflicts, setConflicts] = useState([]);
  const [resolving, setResolving] = useState(false);

  /**
   * Detect conflicts
   */
  const detectConflicts = useCallback(async (localData, remoteData, lastSyncTime) => {
    try {
      const detected = ConflictResolver.detectConflicts(localData, remoteData, lastSyncTime);

      setConflicts(detected);

      if (detected.length > 0) {
        logger.warn('s Conflicts detected:', {
          count: detected.length,
          types: detected.map((c) => c.type),
        });

        alertImportant(
          'Conflict Detected',
          `${detected.length} conflict(s) found. Please resolve them.`,
          [{ text: 'OK' }]
        );
      }

      return detected;
    } catch (error) {
      logger.error('Conflict detection failed:', error);
      throw error;
    }
  }, []);

  /**
   * Resolve single conflict
   */
  const resolveConflict = useCallback(
    async (conflictId, strategy = 'TIMESTAMP') => {
      try {
        setResolving(true);

        const conflict = conflicts.find((c) => c.itemId === conflictId);

        if (!conflict) {
          throw new Error('Conflict not found');
        }

        const resolution = ConflictResolver.resolveConflict(conflict, strategy);

        logger.log(' Conflict resolved:', {
          itemId: conflictId,
          strategy,
          action: resolution.action,
        });

        setConflicts(conflicts.filter((c) => c.itemId !== conflictId));

        return resolution;
      } catch (error) {
        logger.error('Conflict resolution failed:', error);
        throw error;
      } finally {
        setResolving(false);
      }
    },
    [conflicts]
  );

  /**
   * Merge conflicting items
   */
  const mergeItems = useCallback((localItem, remoteItem) => {
    return ConflictResolver.mergeConflictingItems(localItem, remoteItem);
  }, []);

  return {
    conflicts,
    resolving,
    detectConflicts,
    resolveConflict,
    mergeItems,
  };
};

/**
 * Backup versioning hook
 */
export const useBackupVersioning = () => {
  const [versions, setVersions] = useState([]);
  const versioning = new BackupVersioning(5);

  /**
   * Create backup version
   */
  const createVersion = useCallback((backup) => {
    const version = versioning.addVersion(backup);
    setVersions(versioning.listVersions());

    logger.log(' Backup version created:', {
      versionId: version.versionId,
      itemCount: version.data.length,
    });

    return version;
  }, []);

  /**
   * List available versions
   */
  const listVersions = useCallback(() => {
    return versioning.listVersions();
  }, []);

  /**
   * Restore specific version
   */
  const restoreVersion = useCallback((versionId) => {
    const data = versioning.restoreVersion(versionId);

    logger.log(' Restored from version:', {
      versionId,
      itemCount: data.length,
    });

    return data;
  }, []);

  /**
   * Delete old versions
   */
  const deleteOldVersions = useCallback((keepCount = 3) => {
    versioning.deleteOldVersions(keepCount);
    setVersions(versioning.listVersions());
  }, []);

  return {
    versions,
    createVersion,
    listVersions,
    restoreVersion,
    deleteOldVersions,
  };
};

/**
 * Data migration hook
 */
export const useSchemaMigration = () => {
  const [migrating, setMigrating] = useState(false);

  /**
   * Migrate data
   */
  const migrateData = useCallback(async (data, fromVersion, toVersion) => {
    try {
      setMigrating(true);

      const migrated = SchemaMigration.migrate(data, fromVersion, toVersion);

      logger.log(' Data migrated:', {
        fromVersion,
        toVersion,
        itemCount: migrated.length,
      });

      return migrated;
    } catch (error) {
      logger.error('Data migration failed:', error);
      throw error;
    } finally {
      setMigrating(false);
    }
  }, []);

  /**
   * Validate data integrity
   */
  const validateIntegrity = useCallback((data, expectedHash) => {
    return SchemaMigration.validateDataIntegrity(data, expectedHash);
  }, []);

  return {
    migrating,
    migrateData,
    validateIntegrity,
    CURRENT_SCHEMA_VERSION,
  };
};

/**
 * Incremental sync hook
 */
export const useIncrementalSync = () => {
  /**
   * Mark item as changed
   */
  const markChanged = useCallback((collectionType, itemId) => {
    incrementalSync.markDirty(collectionType, itemId);

    logger.log(' Item marked as changed:', {
      collectionType,
      itemId,
    });
  }, []);

  /**
   * Mark item as synced
   */
  const markSynced = useCallback((collectionType, itemId) => {
    incrementalSync.markSynced(collectionType, itemId);
  }, []);

  /**
   * Get changed items
   */
  const getChangedItems = useCallback(() => {
    return incrementalSync.getChangedItems();
  }, []);

  /**
   * Clear sync metadata
   */
  const clearMetadata = useCallback(() => {
    incrementalSync.clearMetadata();
  }, []);

  return {
    markChanged,
    markSynced,
    getChangedItems,
    clearMetadata,
  };
};
