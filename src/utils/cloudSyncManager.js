/**
 * Cloud Sync Manager with Retry Logic
 * Google Drive backup'ı robust hale getir
 */

import { logger } from './logger';
import { storage } from './storage';

/**
 * Sync operation types
 */
export const SYNC_OPERATION_TYPES = {
  BACKUP: 'backup',
  RESTORE: 'restore',
  INCREMENTAL: 'incremental',
};

/**
 * Sync status
 */
export const SYNC_STATUS = {
  PENDING: 'pending',
  IN_PROGRESS: 'in_progress',
  SUCCESS: 'success',
  FAILED: 'failed',
  RETRYING: 'retrying',
};

/**
 * Offline sync queue manager
 * Çevrimdışı durumda işlemleri queue'ya ekle, online olunca sync et
 */
class CloudSyncManager {
  constructor() {
    this.syncQueue = [];
    this.syncInProgress = false;
    this.retryAttempts = new Map();
    this.maxRetries = 3;
    this.retryDelayMs = 2000;
    this.listeners = [];
  }

  /**
   * Add sync operation to queue
   */
  async queueOperation(operation) {
    const queuedOp = {
      ...operation,
      id: `${operation.type}_${Date.now()}`,
      status: SYNC_STATUS.PENDING,
      queuedAt: new Date().toISOString(),
      attempts: 0,
      lastError: null,
    };

    this.syncQueue.push(queuedOp);
    await this.persistQueue();

    logger.log('📋 Operation queued:', {
      id: queuedOp.id,
      type: operation.type,
      queueSize: this.syncQueue.length,
    });

    this.notifyListeners({ type: 'queue_updated', queue: this.syncQueue });

    // Try to sync immediately if online
    if (await this.isOnline()) {
      this.processSyncQueue();
    }

    return queuedOp.id;
  }

  /**
   * Process queued sync operations
   */
  async processSyncQueue() {
    if (this.syncInProgress) {
      logger.log('⏳ Sync already in progress, skipping');
      return;
    }

    if (this.syncQueue.length === 0) {
      logger.log('✅ Sync queue empty');
      return;
    }

    this.syncInProgress = true;

    try {
      const pendingOps = this.syncQueue.filter(
        (op) => op.status === SYNC_STATUS.PENDING || op.status === SYNC_STATUS.RETRYING
      );

      for (const operation of pendingOps) {
        await this.executeOperation(operation);
      }

      // Remove completed operations from queue
      this.syncQueue = this.syncQueue.filter((op) => op.status !== SYNC_STATUS.SUCCESS);

      if (this.syncQueue.length === 0) {
        logger.log('✅ All sync operations completed');
      } else {
        logger.log('⚠️ Some operations still pending:', {
          pending: this.syncQueue.filter((op) => op.status === SYNC_STATUS.PENDING).length,
          failed: this.syncQueue.filter((op) => op.status === SYNC_STATUS.FAILED).length,
        });
      }

      await this.persistQueue();
    } finally {
      this.syncInProgress = false;
    }
  }

  /**
   * Execute single operation with retry logic
   */
  async executeOperation(operation) {
    const maxRetries = operation.maxRetries || this.maxRetries;

    try {
      operation.status = SYNC_STATUS.IN_PROGRESS;
      operation.attempts += 1;
      this.notifyListeners({ type: 'operation_started', operation });

      // Execute the operation
      const result = await this.performSync(operation);

      operation.status = SYNC_STATUS.SUCCESS;
      operation.completedAt = new Date().toISOString();

      logger.log('✅ Sync operation successful:', {
        id: operation.id,
        type: operation.type,
        attempts: operation.attempts,
      });

      this.notifyListeners({ type: 'operation_completed', operation, result });
      return result;
    } catch (error) {
      logger.error('❌ Sync operation failed:', {
        id: operation.id,
        type: operation.type,
        attempt: operation.attempts,
        maxRetries,
        error: error.message,
      });

      operation.lastError = error.message;

      // Retry logic
      if (operation.attempts < maxRetries) {
        operation.status = SYNC_STATUS.RETRYING;

        // Exponential backoff
        const delayMs = this.retryDelayMs * Math.pow(2, operation.attempts - 1);

        logger.log('🔄 Retrying operation:', {
          id: operation.id,
          attempt: operation.attempts,
          nextRetryIn: delayMs,
        });

        await new Promise((resolve) => setTimeout(resolve, delayMs));
        return this.executeOperation(operation);
      } else {
        operation.status = SYNC_STATUS.FAILED;
        operation.failedAt = new Date().toISOString();

        this.notifyListeners({ type: 'operation_failed', operation, error });
        throw error;
      }
    }
  }

  /**
   * Perform actual sync operation
   * Override in subclass for actual implementation
   */
  async performSync() {
    throw new Error('performSync must be implemented in subclass');
  }

  /**
   * Check if online
   */
  async isOnline() {
    try {
      // Simple online check - can be enhanced
      await fetch('https://www.google.com', {
        method: 'HEAD',
        mode: 'no-cors',
      });
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Persist queue to storage
   */
  async persistQueue() {
    try {
      await storage.set('sync_queue', this.syncQueue);
    } catch (error) {
      logger.error('Failed to persist sync queue:', error);
    }
  }

  /**
   * Restore queue from storage
   */
  async restoreQueue() {
    try {
      const queue = await storage.get('sync_queue', []);
      this.syncQueue = queue;

      logger.log('📋 Sync queue restored:', {
        count: this.syncQueue.length,
        pending: this.syncQueue.filter((op) => op.status === SYNC_STATUS.PENDING).length,
      });
    } catch (error) {
      logger.error('Failed to restore sync queue:', error);
    }
  }

  /**
   * Add sync listener
   */
  addListener(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== callback);
    };
  }

  /**
   * Notify all listeners
   */
  notifyListeners(event) {
    this.listeners.forEach((listener) => {
      try {
        listener(event);
      } catch (error) {
        logger.error('Listener error:', error);
      }
    });
  }

  /**
   * Get queue status
   */
  getQueueStatus() {
    return {
      total: this.syncQueue.length,
      pending: this.syncQueue.filter((op) => op.status === SYNC_STATUS.PENDING).length,
      inProgress: this.syncQueue.filter((op) => op.status === SYNC_STATUS.IN_PROGRESS).length,
      retrying: this.syncQueue.filter((op) => op.status === SYNC_STATUS.RETRYING).length,
      failed: this.syncQueue.filter((op) => op.status === SYNC_STATUS.FAILED).length,
      operations: this.syncQueue,
    };
  }

  /**
   * Clear queue
   */
  clearQueue() {
    this.syncQueue = [];
    this.persistQueue();
    this.notifyListeners({ type: 'queue_cleared' });
  }
}

/**
 * Singleton instance
 */
export const cloudSyncManager = new CloudSyncManager();

/**
 * Incremental sync helper
 * Only sync changed items
 */
export class IncrementalSync {
  constructor() {
    this.lastSyncTimestamp = null;
    this.syncMetadata = new Map();
  }

  /**
   * Mark item as dirty (changed)
   */
  markDirty(collectionType, itemId) {
    const key = `${collectionType}_${itemId}`;
    this.syncMetadata.set(key, {
      itemId,
      collectionType,
      changedAt: new Date().toISOString(),
    });
  }

  /**
   * Mark item as synced
   */
  markSynced(collectionType, itemId) {
    const key = `${collectionType}_${itemId}`;
    this.syncMetadata.delete(key);
  }

  /**
   * Get changed items since last sync
   */
  getChangedItems() {
    const changed = Array.from(this.syncMetadata.values());
    return changed;
  }

  /**
   * Get items changed since timestamp
   */
  getItemsChangedSince(timestamp) {
    return Array.from(this.syncMetadata.values()).filter(
      (item) => new Date(item.changedAt) > new Date(timestamp)
    );
  }

  /**
   * Clear sync metadata
   */
  clearMetadata() {
    this.syncMetadata.clear();
    this.lastSyncTimestamp = new Date().toISOString();
  }
}

export const incrementalSync = new IncrementalSync();
