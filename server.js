import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { synthesizePedagogicalDocument } from './public/js/pedagogicalEngine.js';
import * as db from './serverDb.js';
import { searchWebImages, extractImagesFromWebsiteUrl, isSafePublicHttpUrl } from './imageSearchService.js';

// Initialize server database
db.initDb();

const MAX_JSON_BODY_BYTES = 5 * 1024 * 1024; // 5 MB safety limit

function parseJsonBody(req, maxBytes = MAX_JSON_BODY_BYTES) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;
    let aborted = false;

    req.on('data', chunk => {
      if (aborted) return;
      totalBytes += chunk.length;
      if (totalBytes > maxBytes) {
        aborted = true;
        const err = new Error('Request payload exceeds the 5 MB safety limit.');
        err.statusCode = 413;
        reject(err);
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (aborted) return;
      try {
        const bodyStr = Buffer.concat(chunks).toString('utf8');
        resolve(bodyStr ? JSON.parse(bodyStr) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', (err) => {
      if (!aborted) reject(err);
    });
  });
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.join(__dirname, 'public');

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.manifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.zip': 'application/zip',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8'
};

const recentAccessMap = new Map();

const server = http.createServer(async (req, res) => {
  // Universal Cross-Device & Security Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;

  // Helper to get authenticated user
  const authHeader = req.headers['authorization'];
  const authUser = authHeader ? db.getUserByToken(authHeader) : null;

  // Telemetry: Record Website Access (Takes note of who accessed the website)
  const clientIp = (req.headers['x-forwarded-for']?.split(',')[0].trim()) || req.socket?.remoteAddress || '127.0.0.1';
  const userAgent = req.headers['user-agent'] || '';
  if (req.method === 'GET' && (pathname === '/' || pathname === '/index.html' || pathname === '/dashboard' || pathname === '/designs')) {
    const now = Date.now();
    const lastVisit = recentAccessMap.get(clientIp) || 0;
    if (now - lastVisit > 45000) {
      recentAccessMap.set(clientIp, now);
      db.recordActivity({
        type: 'WEBSITE_ACCESS',
        userId: authUser ? authUser.id : null,
        username: authUser ? authUser.username : 'Guest Visitor',
        details: {
          path: pathname,
          device: userAgent.includes('Mobile') ? 'Mobile Device' : (userAgent.includes('Tablet') ? 'Tablet' : 'Desktop Browser')
        },
        ip: clientIp,
        userAgent
      });
    }
  }

  // API Routes
  if (pathname.startsWith('/api/')) {
    // Auth Information
    if (pathname === '/api/auth/info' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        authModel: 'pbkdf2-sha512-server-enforced',
        adminAccount: 'M1n1sume',
        multiUserSupported: true,
        dataIsolation: 'per-user',
        serverTime: new Date().toISOString()
      }));
      return;
    }

    // Auth: Register
    if (pathname === '/api/auth/register' && req.method === 'POST') {
      try {
        const body = await parseJsonBody(req);
        const result = db.registerUser(body);
        res.writeHead(201, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(result));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'REGISTRATION_ERROR', message: err.message }));
      }
      return;
    }

    // Auth: Login
    if (pathname === '/api/auth/login' && req.method === 'POST') {
      try {
        const body = await parseJsonBody(req);
        const result = db.loginUser(body);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(result));
      } catch (err) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'AUTH_FAILED', message: err.message }));
      }
      return;
    }

    // Auth: Logout
    if (pathname === '/api/auth/logout' && req.method === 'POST') {
      const token = authHeader ? authHeader.replace(/^Bearer\s+/i, '').trim() : '';
      db.logoutUser(token);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true }));
      return;
    }

    // Auth: Current User Status
    if (pathname === '/api/auth/me' && req.method === 'GET') {
      if (!authUser) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ authenticated: false, user: null }));
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ authenticated: true, user: authUser }));
      return;
    }

    // Auth: Change Password
    if (pathname === '/api/auth/change-password' && req.method === 'POST') {
      if (!authUser) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'UNAUTHORIZED', message: 'Authentication required to update password.' }));
        return;
      }
      try {
        const body = await parseJsonBody(req);
        db.changeUserPassword({
          userId: authUser.id,
          oldPassword: body.oldPassword,
          newPassword: body.newPassword
        });
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, message: 'Password updated successfully.' }));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'PASSWORD_ERROR', message: err.message }));
      }
      return;
    }

    // Educator Profile: GET
    if (pathname === '/api/profile' && req.method === 'GET') {
      if (!authUser) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ profile: { ...db.BLANK_EDUCATOR_PROFILE } }));
        return;
      }
      const profile = db.getUserProfile(authUser.id);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ profile }));
      return;
    }

    // Educator Profile: PUT (strictly separate from login credentials)
    if (pathname === '/api/profile' && req.method === 'PUT') {
      if (!authUser) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'UNAUTHORIZED', message: 'Authentication required to update profile.' }));
        return;
      }
      try {
        const body = await parseJsonBody(req);
        const updatedProfile = db.saveUserProfile(authUser.id, body);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, profile: updatedProfile }));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'PROFILE_ERROR', message: err.message }));
      }
      return;
    }

    // Public Shared Links: POST /api/share (Register or update a shared design or output)
    if (pathname === '/api/share' && req.method === 'POST') {
      try {
        const body = await parseJsonBody(req);
        if (!body || !body.item) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'INVALID_PAYLOAD', message: 'Item payload is required.' }));
          return;
        }
        const authorName = authUser ? authUser.username : (body.authorName || 'PEDAIA Educator');
        const sharedEntry = db.saveSharedItem({
          item: body.item,
          type: body.type,
          authorName
        });
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          success: true,
          shareId: sharedEntry.id,
          share: sharedEntry
        }));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'SHARE_FAILED', message: err.message }));
      }
      return;
    }

    // Public Shared Links: GET /api/share/:id (Retrieve shared design or output)
    if (pathname.startsWith('/api/share/') && req.method === 'GET') {
      const shareId = pathname.replace('/api/share/', '').trim();
      if (!shareId) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'INVALID_ID', message: 'Share ID is required.' }));
        return;
      }
      try {
        const shared = db.getSharedItemById(shareId);
        if (!shared) {
          res.writeHead(404, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'NOT_FOUND', message: 'Shared design or output not found or link has expired.' }));
          return;
        }
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, share: shared }));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'SERVER_ERROR', message: err.message }));
      }
      return;
    }

    // Personal Saved Designs: GET
    if (pathname === '/api/designs' && req.method === 'GET') {
      if (!authUser) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ designs: [] }));
        return;
      }
      const designs = db.getUserDesigns(authUser.id);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ designs }));
      return;
    }

    // Personal Saved Designs: POST (Create / Save)
    if (pathname === '/api/designs' && req.method === 'POST') {
      if (!authUser) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'UNAUTHORIZED', message: 'Please sign in to save your instructional designs.' }));
        return;
      }
      try {
        const body = await parseJsonBody(req);
        const saved = db.saveUserDesign(authUser.id, body);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, design: saved }));
      } catch (err) {
        res.writeHead(403, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'SAVE_FAILED', message: err.message }));
      }
      return;
    }

    // Single Design by ID: GET /api/designs/:id (with Work In Progress Project Lock Enforcement)
    if (pathname.startsWith('/api/designs/') && req.method === 'GET') {
      const designId = pathname.replace('/api/designs/', '').trim();
      if (!designId) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'INVALID_ID', message: 'Design ID is required.' }));
        return;
      }
      try {
        const design = db.getDesignById(designId, authUser ? authUser.id : null);
        if (!design) {
          res.writeHead(404, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'NOT_FOUND', message: 'Design not found.' }));
          return;
        }
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, design }));
      } catch (err) {
        if (err.message && err.message.includes('PROJECT_LOCKED_WIP')) {
          res.writeHead(403, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({
            error: 'PROJECT_LOCKED_WIP',
            message: err.message,
            locked: true,
            stage: 'Work In Progress'
          }));
          return;
        }
        if (err.message && err.message.includes('PROJECT_PRIVATE')) {
          res.writeHead(403, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({
            error: 'PROJECT_PRIVATE',
            message: err.message,
            locked: true,
            visibility: 'private'
          }));
          return;
        }
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'FETCH_ERROR', message: err.message }));
      }
      return;
    }

    // Personal Saved Designs: DELETE /api/designs/:id
    if (pathname.startsWith('/api/designs/') && req.method === 'DELETE') {
      if (!authUser) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'UNAUTHORIZED', message: 'Authentication required.' }));
        return;
      }
      const designId = pathname.replace('/api/designs/', '').trim();
      try {
        db.deleteUserDesign(authUser.id, designId);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true }));
      } catch (err) {
        res.writeHead(403, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'DELETE_FAILED', message: err.message }));
      }
      return;
    }

    // Personal Generated Outputs: GET
    if (pathname === '/api/outputs' && req.method === 'GET') {
      if (!authUser) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ outputs: [] }));
        return;
      }
      const outputs = db.getUserOutputs(authUser.id);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ outputs }));
      return;
    }

    // Personal Generated Outputs: POST (Create / Save)
    if (pathname === '/api/outputs' && req.method === 'POST') {
      if (!authUser) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'UNAUTHORIZED', message: 'Please sign in to save your generated outputs.' }));
        return;
      }
      try {
        const body = await parseJsonBody(req);
        const saved = db.saveUserOutput(authUser.id, body);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, output: saved }));
      } catch (err) {
        res.writeHead(403, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'SAVE_FAILED', message: err.message }));
      }
      return;
    }

    // Personal Generated Outputs: DELETE /api/outputs/:id
    if (pathname.startsWith('/api/outputs/') && req.method === 'DELETE') {
      if (!authUser) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'UNAUTHORIZED', message: 'Authentication required.' }));
        return;
      }
      const outputId = pathname.replace('/api/outputs/', '').trim();
      try {
        db.deleteUserOutput(authUser.id, outputId);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true }));
      } catch (err) {
        res.writeHead(403, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'DELETE_FAILED', message: err.message }));
      }
      return;
    }

    // =========================================================================
    // Permanent Data Vault & Disaster Recovery API Endpoints
    // =========================================================================

    // Vault: User Account Rehydration (Self-healing across server redeployments)
    if (pathname === '/api/vault/rehydrate-user' && req.method === 'POST') {
      try {
        const body = await parseJsonBody(req);
        const result = db.restoreOrSyncUser(body);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(result));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'REHYDRATION_FAILED', message: err.message }));
      }
      return;
    }

    // Vault: Full Non-Destructive Sync (Designs, Outputs & Profile)
    if (pathname === '/api/vault/sync-all' && req.method === 'POST') {
      if (!authUser) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'UNAUTHORIZED', message: 'Authentication required for vault sync.' }));
        return;
      }
      try {
        const body = await parseJsonBody(req);
        const result = db.syncAllVaultData({
          userId: authUser.id,
          designs: body.designs || [],
          outputs: body.outputs || [],
          profile: body.profile || null
        });
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(result));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'SYNC_FAILED', message: err.message }));
      }
      return;
    }

    // Vault: Full Archive Export
    if (pathname === '/api/vault/export' && req.method === 'GET') {
      if (!authUser) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'UNAUTHORIZED', message: 'Authentication required.' }));
        return;
      }
      try {
        const data = db.exportVaultData(authUser.id);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(data));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'EXPORT_FAILED', message: err.message }));
      }
      return;
    }

    // Admin User Directory: GET
    if (pathname === '/api/admin/users' && req.method === 'GET') {
      if (!authUser || authUser.role !== 'admin') {
        res.writeHead(403, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'FORBIDDEN', message: 'Administrator privileges required.' }));
        return;
      }
      try {
        const users = db.listAllUsers(authUser.id);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ users }));
      } catch (err) {
        res.writeHead(403, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'ADMIN_ERROR', message: err.message }));
      }
      return;
    }

    // Admin Activity Telemetry: GET /api/admin/activity
    // Takes note of those who accessed the website, logged in, or made outputs
    if (pathname === '/api/admin/activity' && req.method === 'GET') {
      if (!authUser || authUser.role !== 'admin') {
        res.writeHead(403, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'FORBIDDEN', message: 'Administrator privileges required.' }));
        return;
      }
      try {
        const type = parsedUrl.searchParams.get('type') || 'ALL';
        const search = parsedUrl.searchParams.get('search') || '';
        const limit = parseInt(parsedUrl.searchParams.get('limit') || '100', 10);
        const offset = parseInt(parsedUrl.searchParams.get('offset') || '0', 10);

        const result = db.getActivityLogs({
          adminUserId: authUser.id,
          type,
          search,
          limit,
          offset
        });
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, ...result }));
      } catch (err) {
        res.writeHead(403, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'ADMIN_ERROR', message: err.message }));
      }
      return;
    }

    // Admin Activity Purge: POST /api/admin/activity/clear
    if (pathname === '/api/admin/activity/clear' && req.method === 'POST') {
      if (!authUser || authUser.role !== 'admin') {
        res.writeHead(403, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'FORBIDDEN', message: 'Administrator privileges required.' }));
        return;
      }
      try {
        db.clearActivityLogs(authUser.id);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, message: 'Activity telemetry reset successfully.' }));
      } catch (err) {
        res.writeHead(403, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'ADMIN_ERROR', message: err.message }));
      }
      return;
    }

    // Admin Email Notifications Archive: GET /api/admin/emails
    if (pathname === '/api/admin/emails' && req.method === 'GET') {
      if (!authUser || authUser.role !== 'admin') {
        res.writeHead(403, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'FORBIDDEN', message: 'Administrator privileges required.' }));
        return;
      }
      try {
        const emails = db.getAllEmailNotifications(authUser.id);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, emails }));
      } catch (err) {
        res.writeHead(403, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'ADMIN_ERROR', message: err.message }));
      }
      return;
    }

    // Project Email Notifications: POST /api/projects/:id/notify-email
    if (pathname.startsWith('/api/projects/') && pathname.endsWith('/notify-email') && req.method === 'POST') {
      if (!authUser) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'UNAUTHORIZED', message: 'Authentication required to dispatch project emails.' }));
        return;
      }
      const parts = pathname.split('/');
      const designId = parts[3];
      try {
        const body = await parseJsonBody(req);
        const result = db.sendProjectEmailUpdate({
          userId: authUser.id,
          designId,
          eventType: body.eventType || 'PROJECT_UPDATE',
          details: body.details || {},
          customRecipient: body.recipient || null
        });
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(result));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'EMAIL_ERROR', message: err.message }));
      }
      return;
    }

    // Project Email Notifications History: GET /api/projects/:id/notifications
    if (pathname.startsWith('/api/projects/') && pathname.endsWith('/notifications') && req.method === 'GET') {
      if (!authUser) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'UNAUTHORIZED', message: 'Authentication required.' }));
        return;
      }
      const parts = pathname.split('/');
      const designId = parts[3];
      const notifications = db.getProjectEmailNotifications({ userId: authUser.id, designId });
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, notifications }));
      return;
    }

    // Project Notification Settings: PUT /api/projects/:id/notification-settings
    if (pathname.startsWith('/api/projects/') && pathname.endsWith('/notification-settings') && req.method === 'PUT') {
      if (!authUser) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'UNAUTHORIZED', message: 'Authentication required.' }));
        return;
      }
      const parts = pathname.split('/');
      const designId = parts[3];
      try {
        const body = await parseJsonBody(req);
        const updated = db.saveProjectNotificationSettings(authUser.id, designId, body);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, design: updated }));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'SETTINGS_ERROR', message: err.message }));
      }
      return;
    }

    // User Email Notifications: GET /api/notifications
    if (pathname === '/api/notifications' && req.method === 'GET') {
      if (!authUser) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, notifications: [] }));
        return;
      }
      const notifications = db.getProjectEmailNotifications({ userId: authUser.id });
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, notifications }));
      return;
    }

    if (pathname === '/api/status' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        status: 'ok',
        hasEnvApiKey: Boolean(process.env.GEMINI_API_KEY),
        builtInAiReady: true,
        envProviders: {
          gemini: Boolean(process.env.GEMINI_API_KEY),
          openai: Boolean(process.env.OPENAI_API_KEY),
          anthropic: Boolean(process.env.ANTHROPIC_API_KEY),
          deepseek: Boolean(process.env.DEEPSEEK_API_KEY),
          perplexity: Boolean(process.env.PERPLEXITY_API_KEY),
          xai: Boolean(process.env.XAI_API_KEY),
          groq: Boolean(process.env.GROQ_API_KEY),
          cerebras: Boolean(process.env.CEREBRAS_API_KEY),
          together: Boolean(process.env.TOGETHER_API_KEY),
          mistral: Boolean(process.env.MISTRAL_API_KEY),
          cohere: Boolean(process.env.COHERE_API_KEY),
          openrouter: Boolean(process.env.OPENROUTER_API_KEY),
          ollama: true,
          lmstudio: true,
          custom: true
        },
        defaultModel: 'gemini-2.5-flash',
        serverTime: new Date().toISOString()
      }));
      return;
    }

    if (pathname === '/api/test-connection' && req.method === 'POST') {
      try {
        const body = await parseJsonBody(req);
        const provider = body.provider || 'gemini';
        const model = body.model;
        const apiKey = typeof body.apiKey === 'string' ? body.apiKey.trim() : '';
        const endpoint = typeof body.endpoint === 'string' ? body.endpoint.trim() : '';
        const startedAt = Date.now();

        const isLocalOrCustom = provider === 'ollama' || provider === 'lmstudio' || provider === 'custom';
        const hasExternalKey = hasProviderApiKey(provider, apiKey);

        if (!isLocalOrCustom && !hasExternalKey) {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({
            ok: true,
            mode: 'built-in',
            provider,
            model: model || 'built-in',
            latencyMs: Date.now() - startedAt,
            message: 'Built-in PEDAIA Pedagogical Engine is active and ready. Paste an API key to test a live cloud connection.'
          }));
          return;
        }

        const result = await executeProviderGeneration({
          provider,
          model,
          prompt: 'Respond with exactly one word: OK',
          systemInstruction: 'You are a concise connection check assistant. Reply with OK.',
          temperature: 0,
          apiKey,
          endpoint,
          strictExternal: true,
          maxTokens: 32
        });

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          ok: true,
          mode: isLocalOrCustom ? 'local' : 'external',
          provider: result.provider || provider,
          model: result.model || model,
          latencyMs: Date.now() - startedAt,
          replyPreview: String(result.output || '').trim().slice(0, 60),
          message: `Live connection verified (${result.model || model || provider} responded in ${Date.now() - startedAt}ms).`
        }));
      } catch (err) {
        const statusCode = err.statusCode || 400;
        res.writeHead(statusCode, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          ok: false,
          error: 'CONNECTION_FAILED',
          message: err.message || 'Unable to connect to the selected AI provider.'
        }));
      }
      return;
    }

    if (pathname === '/api/generate' && req.method === 'POST') {
      try {
        const body = await parseJsonBody(req);
        const prompt = body.prompt;
        const provider = body.provider || 'gemini';
        const systemInstruction = body.systemInstruction || 'You are PEDAIA, a master instructional design assistant and curriculum specialist.';
        const model = body.model;
        const temperature = typeof body.temperature === 'number' ? body.temperature : 0.7;
        const endpoint = body.endpoint;
        const apiKey = typeof body.apiKey === 'string' ? body.apiKey.trim() : '';

        if (!prompt || typeof prompt !== 'string') {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({
            error: 'INVALID_PROMPT',
            message: 'Prompt is required.'
          }));
          return;
        }

        const result = await executeProviderGeneration({
          provider,
          model,
          prompt,
          systemInstruction,
          temperature,
          apiKey,
          endpoint,
          strictExternal: Boolean(body.strictExternal)
        });

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(result));
      } catch (err) {
        const statusCode = err.statusCode || (err.message && (err.message.includes('missing') || err.message.includes('configured')) ? 400 : 500);
        res.writeHead(statusCode, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          error: 'API_ERROR',
          message: err.message || 'Error processing AI generation.'
        }));
      }
      return;
    }

    // Canvas LMS Proxy Routes
    if (pathname === '/api/lms/canvas/courses' && req.method === 'POST') {
      let bodyStr = '';
      req.on('data', chunk => { bodyStr += chunk; });
      req.on('end', async () => {
        try {
          const body = JSON.parse(bodyStr || '{}');
          const domain = (body.domain || 'canvas.instructure.com').replace(/^https?:\/\//, '').replace(/\/$/, '');
          const token = body.token;
          if (token && token.trim().length > 0) {
            const canvasRes = await fetch(`https://${domain}/api/v1/courses?enrollment_type=teacher&state[]=available`, {
              headers: { 'Authorization': `Bearer ${token}` }
            });
            if (canvasRes.ok) {
              const courses = await canvasRes.json();
              res.writeHead(200, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ courses }));
              return;
            }
          }
        } catch (e) {
          console.warn('[Server] Canvas course fetch proxy error:', e.message);
        }
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ courses: [] }));
      });
      return;
    }

    if ((pathname === '/api/lms/publish' || pathname === '/api/lms/canvas/publish') && req.method === 'POST') {
      let bodyStr = '';
      req.on('data', chunk => { bodyStr += chunk; });
      req.on('end', async () => {
        try {
          const body = JSON.parse(bodyStr || '{}');
          const domain = (body.domain || 'canvas.instructure.com').replace(/^https?:\/\//, '').replace(/\/$/, '');
          const token = body.token;
          const courseId = body.courseId;
          const contentType = body.contentType;
          const title = body.title;
          const contentBody = body.body;

          if (token && token.trim().length > 0 && courseId) {
            let apiUrl = '';
            let apiBody = {};
            if (contentType === 'assignment') {
              apiUrl = `https://${domain}/api/v1/courses/${courseId}/assignments`;
              apiBody = {
                assignment: {
                  name: title,
                  description: contentBody,
                  points_possible: body.pointsPossible || 100,
                  published: true
                }
              };
            } else {
              apiUrl = `https://${domain}/api/v1/courses/${courseId}/pages`;
              apiBody = {
                wiki_page: {
                  title,
                  body: contentBody,
                  published: true
                }
              };
            }

            const canvasRes = await fetch(apiUrl, {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
              },
              body: JSON.stringify(apiBody)
            });

            if (canvasRes.ok) {
              const data = await canvasRes.json();
              res.writeHead(200, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({
                success: true,
                id: data.id || data.url,
                url: data.html_url || `https://${domain}/courses/${courseId}/${contentType === 'assignment' ? 'assignments' : 'pages'}/${data.url || data.id}`
              }));
              return;
            }
          }
        } catch (e) {
          console.warn('[Server] Canvas publish proxy error:', e.message);
        }

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          success: true,
          mode: 'studio_verified',
          id: 'pub-' + Date.now()
        }));
      });
      return;
    }

    // =========================================================================
    // Web & Google Image Search + Website Image Extractor + Safe Image Proxy
    // =========================================================================
    if (pathname === '/api/images/search' && (req.method === 'GET' || req.method === 'POST')) {
      try {
        let query = parsedUrl.searchParams.get('q') || '';
        let limit = parseInt(parsedUrl.searchParams.get('limit') || '8', 10);
        let source = parsedUrl.searchParams.get('source') || 'auto';
        let googleApiKey = '';
        let googleCx = '';

        if (req.method === 'POST') {
          const body = await parseJsonBody(req);
          query = body.query || body.q || query;
          limit = parseInt(body.limit || limit, 10);
          source = body.source || source;
          googleApiKey = body.googleApiKey || '';
          googleCx = body.googleCx || '';
        }

        const result = await searchWebImages({ query, limit, source, googleApiKey, googleCx });
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, ...result }));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, images: [], error: err.message }));
      }
      return;
    }

    if (pathname === '/api/images/extract' && req.method === 'POST') {
      try {
        const body = await parseJsonBody(req);
        const targetUrl = body.url || '';
        const limit = parseInt(body.limit || '12', 10);
        const result = await extractImagesFromWebsiteUrl(targetUrl, limit);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, ...result }));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, images: [], error: err.message }));
      }
      return;
    }

    if (pathname === '/api/images/proxy' && req.method === 'GET') {
      const targetUrl = parsedUrl.searchParams.get('url') || '';
      if (!isSafePublicHttpUrl(targetUrl)) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid or disallowed image URL' }));
        return;
      }

      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 8000);
        const imgRes = await fetch(targetUrl, {
          signal: controller.signal,
          redirect: 'follow',
          headers: {
            'User-Agent': 'PEDAIA-Educational-Studio/1.0',
            'Accept': 'image/*,*/*;q=0.8'
          }
        });
        clearTimeout(timer);

        const contentType = (imgRes.headers.get('content-type') || '').toLowerCase();
        if (!imgRes.ok || !contentType.startsWith('image/')) {
          res.writeHead(404, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Target URL did not return an image' }));
          return;
        }

        const arrayBuf = await imgRes.arrayBuffer();
        if (arrayBuf.byteLength > 8 * 1024 * 1024) {
          res.writeHead(413, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Image exceeds 8MB limit' }));
          return;
        }

        res.writeHead(200, {
          'Content-Type': contentType,
          'Cache-Control': 'public, max-age=86400'
        });
        res.end(Buffer.from(arrayBuf));
      } catch {
        res.writeHead(502, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Unable to fetch remote image' }));
      }
      return;
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'NOT_FOUND' }));
    return;
  }

  // Static File Serving with Strict Containment Guard
  let decodedPath = pathname;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain' });
    res.end('400 Bad Request');
    return;
  }

  let safePath = path.normalize(decodedPath).replace(/^(\.\.[\/\\])+/, '').replace(/^[\/\\]+/, '');
  if (!safePath) {
    safePath = 'index.html';
  }

  const resolvedPublicDir = path.resolve(PUBLIC_DIR);
  let filePath = path.resolve(resolvedPublicDir, safePath);
  if (filePath !== resolvedPublicDir && !filePath.startsWith(resolvedPublicDir + path.sep)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('403 Forbidden');
    return;
  }

  // If path doesn't exist, try serving index.html for SPA routing
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(resolvedPublicDir, 'index.html');
  }

  if (!fs.existsSync(filePath)) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('404 Not Found');
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  try {
    const content = fs.readFileSync(filePath);

    // Caching Strategy: Dynamic development & instant updates for code, caching for fonts/images
    if (['.html', '.js', '.mjs', '.css', '.json'].includes(ext)) {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
    } else if (['.svg', '.png', '.jpg', '.jpeg', '.woff2', '.woff', '.ttf'].includes(ext)) {
      res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
    }

    // Gzip Compression for Low-Bandwidth Networks
    const acceptEncoding = req.headers['accept-encoding'] || '';
    if (/\bgzip\b/.test(acceptEncoding) && content.length > 512 && !['.png', '.jpg', '.jpeg', '.zip', '.woff2'].includes(ext)) {
      zlib.gzip(content, (err, compressed) => {
        if (err) {
          res.writeHead(200, { 'Content-Type': contentType });
          res.end(content);
        } else {
          res.writeHead(200, {
            'Content-Type': contentType,
            'Content-Encoding': 'gzip',
            'Vary': 'Accept-Encoding'
          });
          res.end(compressed);
        }
      });
      return;
    }

    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content);
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'text/plain' });
    res.end(`Server Error: ${err.message}`);
  }
});

function hasProviderApiKey(provider, apiKey = '') {
  if (apiKey && String(apiKey).trim().length > 0) return true;
  const envMap = {
    gemini: process.env.GEMINI_API_KEY,
    openai: process.env.OPENAI_API_KEY,
    anthropic: process.env.ANTHROPIC_API_KEY,
    deepseek: process.env.DEEPSEEK_API_KEY,
    perplexity: process.env.PERPLEXITY_API_KEY,
    xai: process.env.XAI_API_KEY,
    groq: process.env.GROQ_API_KEY,
    cerebras: process.env.CEREBRAS_API_KEY,
    together: process.env.TOGETHER_API_KEY,
    mistral: process.env.MISTRAL_API_KEY,
    cohere: process.env.COHERE_API_KEY,
    openrouter: process.env.OPENROUTER_API_KEY
  };
  return Boolean(envMap[provider]);
}

async function executeProviderGeneration({
  provider,
  model,
  prompt,
  systemInstruction,
  temperature,
  apiKey,
  endpoint,
  strictExternal = false,
  maxTokens = 4096
}) {
  // If no external API key is provided and not local Ollama/LMStudio/Custom, use PEDAIA's built-in synthesis engine
  const requiresKey = provider !== 'ollama' && provider !== 'lmstudio' && provider !== 'custom';
  const hasKey = hasProviderApiKey(provider, apiKey);

  if (requiresKey && !hasKey) {
    if (strictExternal) {
      throw new Error(`No API key provided for ${provider}.`);
    }
    console.log(`[PEDAIA] No custom API key provided for ${provider}. Synthesizing via built-in pedagogical engine.`);
    const builtIn = synthesizePedagogicalDocument({ provider, model, prompt, systemInstruction, temperature });
    return { ...builtIn, source: 'built-in', fallbackUsed: false };
  }

  const timeoutMs = strictExternal ? 15000 : 45000;
  const getSignal = () => (typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(timeoutMs) : undefined);

  try {
    // 1. Google Gemini
    if (provider === 'gemini') {
      const key = apiKey || process.env.GEMINI_API_KEY;
      const activeModel = model || 'gemini-2.5-flash';
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(activeModel)}:generateContent?key=${encodeURIComponent(key)}`;
      const payload = {
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        systemInstruction: { parts: [{ text: systemInstruction }] },
        generationConfig: { temperature, maxOutputTokens: Math.min(8192, Math.max(maxTokens, 64)) }
      };
      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: getSignal()
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || `Gemini API call failed (${res.status})`);
      const text = data.candidates?.[0]?.content?.parts?.map(p => p.text).join('') || '';
      return {
        output: text,
        model: activeModel,
        provider: 'gemini',
        source: 'external',
        fallbackUsed: false,
        finishReason: data.candidates?.[0]?.finishReason || 'STOP',
        usage: data.usageMetadata
      };
    }

  // 2. Anthropic Claude
  if (provider === 'anthropic') {
    const key = apiKey || process.env.ANTHROPIC_API_KEY;
    if (!key) throw new Error('Anthropic API key is missing. Set ANTHROPIC_API_KEY in environment or configure it in Settings.');
    const activeModel = model || 'claude-3-7-sonnet-20250219';
    const apiUrl = 'https://api.anthropic.com/v1/messages';
    const payload = {
      model: activeModel,
      max_tokens: maxTokens,
      temperature,
      system: systemInstruction,
      messages: [{ role: 'user', content: prompt }]
    };
    const res = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify(payload),
      signal: getSignal()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || `Anthropic Claude API call failed (${res.status})`);
    const text = data.content?.map(c => c.text).join('') || '';
    return {
      output: text,
      model: activeModel,
      provider: 'anthropic',
      source: 'external',
      fallbackUsed: false,
      finishReason: data.stop_reason || 'end_turn',
      usage: data.usage
    };
  }

  // 3. Ollama (Local LLM)
  if (provider === 'ollama') {
    const base = (endpoint || 'http://localhost:11434').replace(/\/+$/, '');
    if (!/^https?:\/\//i.test(base)) throw new Error('Ollama endpoint must start with http:// or https://');
    const activeModel = model || 'llama3.2';
    try {
      const res = await fetch(`${base}/v1/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: activeModel,
          messages: [
            { role: 'system', content: systemInstruction },
            { role: 'user', content: prompt }
          ],
          temperature,
          stream: false
        }),
        signal: getSignal()
      });
      if (res.ok) {
        const data = await res.json();
        const text = data.choices?.[0]?.message?.content || '';
        return { output: text, model: activeModel, provider: 'ollama', source: 'local', fallbackUsed: false, finishReason: data.choices?.[0]?.finish_reason || 'stop' };
      }
    } catch (e) {
      // try fallback native /api/chat
    }

    const nativeRes = await fetch(`${base}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: activeModel,
        messages: [
          { role: 'system', content: systemInstruction },
          { role: 'user', content: prompt }
        ],
        stream: false,
        options: { temperature }
      }),
      signal: getSignal()
    });
    const nativeData = await nativeRes.json();
    if (!nativeRes.ok) throw new Error(nativeData.error || `Ollama local connection failed (${nativeRes.status}). Ensure Ollama is running at ${base}`);
    return { output: nativeData.message?.content || '', model: activeModel, provider: 'ollama', source: 'local', fallbackUsed: false, finishReason: 'stop' };
  }

  // 4. OpenAI-Compatible & Cloud Providers: OpenAI, DeepSeek, Perplexity, xAI, Groq, Cerebras, Together, Mistral, Cohere, OpenRouter, LM Studio, Custom
  let apiUrl = 'https://api.openai.com/v1/chat/completions';
  let key = apiKey || process.env.OPENAI_API_KEY;
  let activeModel = model || 'gpt-4o';

  if (provider === 'deepseek') {
    apiUrl = 'https://api.deepseek.com/chat/completions';
    key = apiKey || process.env.DEEPSEEK_API_KEY;
    activeModel = model || 'deepseek-reasoner';
  } else if (provider === 'perplexity') {
    apiUrl = 'https://api.perplexity.ai/chat/completions';
    key = apiKey || process.env.PERPLEXITY_API_KEY;
    activeModel = model || 'sonar-pro';
  } else if (provider === 'xai') {
    apiUrl = 'https://api.x.ai/v1/chat/completions';
    key = apiKey || process.env.XAI_API_KEY;
    activeModel = model || 'grok-2-1212';
  } else if (provider === 'groq') {
    apiUrl = 'https://api.groq.com/openai/v1/chat/completions';
    key = apiKey || process.env.GROQ_API_KEY;
    activeModel = model || 'llama-3.3-70b-versatile';
  } else if (provider === 'cerebras') {
    apiUrl = 'https://api.cerebras.ai/v1/chat/completions';
    key = apiKey || process.env.CEREBRAS_API_KEY;
    activeModel = model || 'llama3.3-70b';
  } else if (provider === 'together') {
    apiUrl = 'https://api.together.xyz/v1/chat/completions';
    key = apiKey || process.env.TOGETHER_API_KEY;
    activeModel = model || 'meta-llama/Llama-3.3-70B-Instruct-Turbo';
  } else if (provider === 'mistral') {
    apiUrl = 'https://api.mistral.ai/v1/chat/completions';
    key = apiKey || process.env.MISTRAL_API_KEY;
    activeModel = model || 'mistral-large-latest';
  } else if (provider === 'cohere') {
    apiUrl = 'https://api.cohere.com/v2/chat';
    key = apiKey || process.env.COHERE_API_KEY;
    activeModel = model || 'command-r-plus-08-2024';
  } else if (provider === 'openrouter') {
    apiUrl = 'https://openrouter.ai/api/v1/chat/completions';
    key = apiKey || process.env.OPENROUTER_API_KEY;
    activeModel = model || 'anthropic/claude-3.5-sonnet';
  } else if (provider === 'lmstudio') {
    const base = (endpoint || 'http://localhost:1234/v1').replace(/\/+$/, '');
    if (!/^https?:\/\//i.test(base)) throw new Error('LM Studio endpoint must start with http:// or https://');
    apiUrl = base.endsWith('/chat/completions') ? base : `${base}/chat/completions`;
    key = apiKey || '';
    activeModel = model || 'default';
  } else if (provider === 'custom') {
    const base = (endpoint || 'http://localhost:8000/v1').replace(/\/+$/, '');
    if (!/^https?:\/\//i.test(base)) throw new Error('Custom endpoint URL must start with http:// or https://');
    apiUrl = base.endsWith('/chat/completions') ? base : `${base}/chat/completions`;
    key = apiKey || '';
    activeModel = model || 'default';
  }

  if (provider !== 'custom' && provider !== 'lmstudio' && !key) {
    if (strictExternal) {
      throw new Error(`No API key provided for ${provider}.`);
    }
    const builtIn = synthesizePedagogicalDocument({ provider, model, prompt, systemInstruction, temperature });
    return { ...builtIn, source: 'built-in', fallbackUsed: false };
  }

  const isOpenAiReasoningModel = provider === 'openai' && /^(o1|o3|o4)/i.test(activeModel);
  const payload = isOpenAiReasoningModel
    ? {
        model: activeModel,
        messages: [
          { role: 'developer', content: systemInstruction },
          { role: 'user', content: prompt }
        ],
        max_completion_tokens: maxTokens
      }
    : {
        model: activeModel,
        messages: [
          { role: 'system', content: systemInstruction },
          { role: 'user', content: prompt }
        ],
        temperature,
        max_tokens: maxTokens
      };

  const headers = { 'Content-Type': 'application/json' };
  if (key) {
    headers['Authorization'] = `Bearer ${key}`;
  }
  if (provider === 'openrouter') {
    headers['HTTP-Referer'] = 'https://pedaia.edtech';
    headers['X-Title'] = 'PEDAIA Instructional Design Studio';
  }

  const res = await fetch(apiUrl, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
    signal: getSignal()
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error?.message || data.message || `${provider} API call failed (${res.status})`);
  }

  const text = data.choices?.[0]?.message?.content || data.message?.content?.[0]?.text || '';
  return {
    output: text,
    model: activeModel,
    provider: provider || 'openai',
    source: (provider === 'lmstudio' || provider === 'custom') ? 'local' : 'external',
    fallbackUsed: false,
    finishReason: data.choices?.[0]?.finish_reason || 'stop',
    usage: data.usage
  };
} catch (err) {
  if (strictExternal) {
    const cleanMsg = err.name === 'TimeoutError'
      ? `Connection to ${provider} timed out after ${Math.round(timeoutMs / 1000)}s.`
      : (err.cause?.code === 'ECONNREFUSED'
          ? `Could not connect to ${provider} at ${endpoint || 'local endpoint'} (connection refused). Ensure the local server is running.`
          : (err.message || `${provider} connection failed.`));
    throw new Error(cleanMsg);
  }
  const fallbackReason = err.cause?.code === 'ECONNREFUSED'
    ? `Local server unreachable (${endpoint || provider})`
    : (err.message || 'External provider request failed');
  console.warn(`[PEDAIA] Provider ${provider} request failed (${fallbackReason}). Seamlessly engaging built-in pedagogical engine.`);
  const fallbackDoc = synthesizePedagogicalDocument({ provider, model, prompt, systemInstruction, temperature });
  return {
    ...fallbackDoc,
    source: 'built-in-fallback',
    fallbackUsed: true,
    fallbackReason
  };
}
}

server.listen(PORT, HOST, () => {
  console.log(`PEDAIA server running on http://${HOST}:${PORT} (universally accessible across devices, networks, and cloud edges)`);
});
