const AuditLog = require('../models/AuditLog');

class AuditService {
  /**
   * Logs system activities and sensitive operational actions
   */
  async log({ actorId, action, targetEntity, targetId = null, ipAddress = '', details = {} }) {
    try {
      await AuditLog.create({
        actor: actorId,
        action,
        targetEntity,
        targetId,
        ipAddress,
        details
      });
    } catch (err) {
      console.error('[AuditService] Failed to record audit log entry:', err.message);
    }
  }
}

module.exports = new AuditService();
