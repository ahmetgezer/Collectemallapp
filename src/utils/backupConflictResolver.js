/**
 * Cloud Backup Conflict Resolution & Versioning
 * Schema versioning, conflict detection, ve conflict resolution
 */

import { logger } from './logger';

/**
 * Current backup schema version
 * Increment this when making breaking changes to data structure
 */
export const CURRENT_SCHEMA_VERSION = 2;

/**
 * Backup metadata structure
 */
export class BackupMetadata {
  constructor(collectionType, dataHash, itemCount) {
    this.version = CURRENT_SCHEMA_VERSION;
    this.collectionType = collectionType;
    this.dataHash = dataHash; // Hash of data for integrity check
    this.itemCount = itemCount;
    this.createdAt = new Date().toISOString();
    this.deviceInfo = {
      platform: 'react-native',
      appVersion: '1.2.0',
    };
  }

  isCompatible() {
    return this.version === CURRENT_SCHEMA_VERSION;
  }

  toJSON() {
    return {
      version: this.version,
      collectionType: this.collectionType,
      dataHash: this.dataHash,
      itemCount: this.itemCount,
      createdAt: this.createdAt,
      deviceInfo: this.deviceInfo,
    };
  }
}

/**
 * Conflict detection ve resolution
 */
export class ConflictResolver {
  /**
   * Detect conflicts between local and remote data
   */
  static detectConflicts(localData, remoteData, lastSyncTime) {
    const conflicts = [];

    // Check for items that exist in both but have different values
    const localMap = new Map(localData.map((item) => [item.id || item.isbn, item]));
    const remoteMap = new Map(remoteData.map((item) => [item.id || item.isbn, item]));

    for (const [id, localItem] of localMap) {
      const remoteItem = remoteMap.get(id);

      if (remoteItem) {
        // Both exist - check if different
        if (JSON.stringify(localItem) !== JSON.stringify(remoteItem)) {
          conflicts.push({
            type: 'MODIFICATION_CONFLICT',
            itemId: id,
            localVersion: localItem,
            remoteVersion: remoteItem,
            localUpdatedAt: localItem.updatedAt,
            remoteUpdatedAt: remoteItem.updatedAt,
          });
        }
      }
    }

    // Check for items deleted locally but exist remotely
    for (const [id, remoteItem] of remoteMap) {
      if (!localMap.has(id)) {
        conflicts.push({
          type: 'DELETION_CONFLICT',
          itemId: id,
          remoteVersion: remoteItem,
          localDeleted: true,
        });
      }
    }

    // Check for items added locally but exist remotely
    for (const [id, localItem] of localMap) {
      if (!remoteMap.has(id) && localItem.createdAt > lastSyncTime) {
        conflicts.push({
          type: 'ADD_CONFLICT',
          itemId: id,
          localVersion: localItem,
        });
      }
    }

    return conflicts;
  }

  /**
   * Resolve conflicts using strategy
   * Strategies: 'LOCAL_WINS', 'REMOTE_WINS', 'MANUAL', 'TIMESTAMP'
   */
  static resolveConflict(conflict, strategy = 'TIMESTAMP') {
    switch (strategy) {
      case 'LOCAL_WINS':
        return { action: 'KEEP_LOCAL', resolution: conflict.localVersion };

      case 'REMOTE_WINS':
        return { action: 'ACCEPT_REMOTE', resolution: conflict.remoteVersion };

      case 'TIMESTAMP': {
        // Keep the more recently modified version
        const localTime = new Date(conflict.localUpdatedAt || 0).getTime();
        const remoteTime = new Date(conflict.remoteUpdatedAt || 0).getTime();

        if (localTime > remoteTime) {
          return { action: 'KEEP_LOCAL', resolution: conflict.localVersion };
        }

        return { action: 'ACCEPT_REMOTE', resolution: conflict.remoteVersion };
      }

      case 'MANUAL':
        return {
          action: 'REQUIRES_MANUAL_RESOLUTION',
          conflict,
        };

      default:
        return { action: 'REQUIRES_MANUAL_RESOLUTION', conflict };
    }
  }

  /**
   * Merge conflicting items
   * Keep all unique fields from both versions
   */
  static mergeConflictingItems(localItem, remoteItem) {
    const merged = {
      ...remoteItem,
      ...localItem,
      // Timestamps
      createdAt: Math.min(
        new Date(localItem.createdAt || 0).getTime(),
        new Date(remoteItem.createdAt || 0).getTime()
      ),
      updatedAt: Math.max(
        new Date(localItem.updatedAt || 0).getTime(),
        new Date(remoteItem.updatedAt || 0).getTime()
      ),
      // Conflict marker
      _mergedAt: new Date().toISOString(),
      _mergeNote: 'Auto-merged from conflict',
    };

    return merged;
  }
}

/**
 * Data migration helper for schema versions
 */
export class SchemaMigration {
  /**
   * Migrate data from v1 to v2
   */
  static migrateV1toV2(data) {
    logger.log('🔄 Migrating data from schema v1 to v2');

    // Example migrations:
    // - Rename fields
    // - Add new required fields with defaults
    // - Transform data structures

    const migrated = data.map((item) => ({
      ...item,
      // Add new fields if missing
      customFields: item.customFields || {},
      _schemaVersion: 2,
    }));

    return migrated;
  }

  /**
   * Migrate based on version
   */
  static migrate(data, fromVersion, toVersion) {
    if (fromVersion === toVersion) {
      return data;
    }

    let migrated = data;

    if (fromVersion < 2 && toVersion >= 2) {
      migrated = this.migrateV1toV2(migrated);
    }

    return migrated;
  }

  /**
   * Validate data integrity
   */
  static validateDataIntegrity(data, expectedHash) {
    const actualHash = this.calculateHash(data);

    if (actualHash !== expectedHash) {
      logger.warn('⚠️ Data integrity check failed', {
        expected: expectedHash,
        actual: actualHash,
      });
      return false;
    }

    return true;
  }

  /**
   * Calculate simple hash for data integrity
   */
  static calculateHash(data) {
    const json = JSON.stringify(data);
    let hash = 0;

    for (let i = 0; i < json.length; i++) {
      const char = json.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32-bit integer
    }

    return Math.abs(hash).toString(16);
  }
}

/**
 * Backup versioning helper
 * Keep track of multiple backup versions
 */
export class BackupVersioning {
  constructor(maxVersions = 5) {
    this.maxVersions = maxVersions;
    this.versions = [];
  }

  /**
   * Add backup version
   */
  addVersion(backup) {
    const version = {
      ...backup,
      versionId: `backup_${Date.now()}`,
      timestamp: new Date().toISOString(),
    };

    this.versions.push(version);

    // Keep only latest N versions
    if (this.versions.length > this.maxVersions) {
      this.versions = this.versions.slice(-this.maxVersions);
    }

    return version;
  }

  /**
   * Get version by ID
   */
  getVersion(versionId) {
    return this.versions.find((v) => v.versionId === versionId);
  }

  /**
   * Restore from specific version
   */
  restoreVersion(versionId) {
    const version = this.getVersion(versionId);

    if (!version) {
      throw new Error(`Backup version ${versionId} not found`);
    }

    logger.log('📦 Restoring from backup version:', {
      versionId,
      timestamp: version.timestamp,
      itemCount: version.data.length,
    });

    return version.data;
  }

  /**
   * List all available versions
   */
  listVersions() {
    return this.versions.map((v) => ({
      versionId: v.versionId,
      timestamp: v.timestamp,
      itemCount: v.data.length,
      size: JSON.stringify(v).length,
    }));
  }

  /**
   * Delete old versions
   */
  deleteOldVersions(keepCount = 3) {
    if (this.versions.length > keepCount) {
      const toDelete = this.versions.length - keepCount;
      this.versions = this.versions.slice(toDelete);

      logger.log('🗑️ Deleted old backup versions:', {
        deleted: toDelete,
        remaining: this.versions.length,
      });
    }
  }
}
