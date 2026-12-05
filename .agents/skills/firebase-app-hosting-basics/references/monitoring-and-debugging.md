# Firebase App Hosting — Monitoring, Debugging & Performance

## Cloud Logging Setup

### Enable Cloud Logging

```bash
# View real-time logs
npx firebase-tools@latest functions:log --only apphosting

# View logs for specific time range (last 50 entries)
npx firebase-tools@latest functions:log --only apphosting --tail
```

### Access Logs in Firebase Console

1. Go to **Firebase Console > App Hosting > Logs**
2. Filter by deployment or backend
3. Search for specific error messages

---

## Structured Logging Patterns

### Log Different Severity Levels

```javascript
// Web (Next.js)
console.log('[INFO]', 'User logged in', { userId: user.id });
console.warn('[WARN]', 'Slow query detected', { duration: 2000 });
console.error('[ERROR]', 'Database connection failed', error);

// Android (Kotlin)
Log.d("AppHosting", "User logged in: $userId")
Log.w("AppHosting", "Slow query: ${duration}ms")
Log.e("AppHosting", "Database error", error)

// iOS (Swift)
os.log("User logged in: %{public}@", log: .default, type: .debug, userId)
os.log("Slow query: %{public}d", log: .default, type: .warning, duration)
os.log("Database error: %{public}@", log: .default, type: .error, error.localizedDescription)

// Flutter
debugPrint('User logged in: $userId');
debugPrint('Slow query: ${duration}ms');
debugPrint('Database error: $error');
```

### Structured JSON Logs

```javascript
// Next.js with structured logging
function logEvent(event, data) {
  console.log(JSON.stringify({
    timestamp: new Date().toISOString(),
    severity: 'INFO',
    event,
    ...data
  }));
}

// Usage
logEvent('user.login', {
  userId: user.id,
  provider: 'google',
  duration: 234
});

// Output:
// {"timestamp":"2025-01-15T10:30:00Z","severity":"INFO","event":"user.login","userId":"123","provider":"google","duration":234}
```

---

## Performance Monitoring

### Request Latency

```javascript
// Next.js middleware
export function middleware(request) {
  const startTime = Date.now();
  
  return fetch(request).then((response) => {
    const duration = Date.now() - startTime;
    console.log(JSON.stringify({
      path: request.nextUrl.pathname,
      method: request.method,
      duration,
      status: response.status
    }));
    return response;
  });
}

// Or use performance API
const start = performance.now();
// ... operation
const duration = performance.now() - start;
console.log(`Operation took ${duration}ms`);
```

### Monitor P95 & P99 Latency

Use Cloud Monitoring in Firebase Console:

1. **Firebase Console > App Hosting > Metrics**
2. Add custom metric for `apphosting/request_latency`
3. Set alerts for:
   - P95 latency > 500ms
   - P99 latency > 1000ms
   - Error rate > 1%

### Database Query Performance

```javascript
// Log slow queries
async function queryWithTiming(query, timeoutMs = 1000) {
  const start = performance.now();
  
  try {
    const result = await Promise.race([
      query,
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Query timeout')), timeoutMs)
      )
    ]);
    
    const duration = performance.now() - start;
    if (duration > 100) {
      console.warn(`Slow query detected: ${duration}ms`, { query });
    }
    return result;
  } catch (error) {
    console.error('Query failed', { error, duration: performance.now() - start });
    throw error;
  }
}
```

---

## Cold Start Monitoring

### Detect Cold Starts

```javascript
// Add to app startup
const startTime = Date.now();

export default function handler(req, res) {
  const duration = Date.now() - startTime;
  
  if (duration > 1000) {
    console.warn('Cold start detected', { duration });
  }
  
  res.json({ coldStart: duration });
}
```

### Minimize Cold Start Impact

1. **Keep minInstances > 0:**
   ```yaml
   runConfig:
     minInstances: 1
   ```

2. **Lazy load heavy dependencies:**
   ```javascript
   // ✗ Bad: Load at module level
   const tensorflow = require('@tensorflow/tfjs');
   
   // ✓ Good: Load on demand
   export async function handleML(req, res) {
     const tf = require('@tensorflow/tfjs');
     // Use tf
   }
   ```

3. **Optimize function initialization:**
   ```javascript
   // Global initialization (runs once)
   const dbPool = new Pool({ max: 10 });
   
   export async function handler(req, res) {
     // Use pooled connection (fast)
     const conn = dbPool.getConnection();
   }
   ```

---

## Memory Profiling

### Monitor Memory Usage

```javascript
// Log memory stats
function logMemoryUsage() {
  const usage = process.memoryUsage();
  console.log(JSON.stringify({
    rss: `${Math.round(usage.rss / 1024 / 1024)}MB`,
    heapTotal: `${Math.round(usage.heapTotal / 1024 / 1024)}MB`,
    heapUsed: `${Math.round(usage.heapUsed / 1024 / 1024)}MB`,
    external: `${Math.round(usage.external / 1024 / 1024)}MB`
  }));
}

// Call periodically
setInterval(logMemoryUsage, 60000);
```

### Detect Memory Leaks

```javascript
// Set up garbage collection profiling
const v8Profiler = require('v8-profiler-next');

function takeHeapSnapshot() {
  const snapshot = v8Profiler.takeHeapSnapshot();
  snapshot.export()
    .pipe(fs.createWriteStream(`heap-${Date.now()}.heapsnapshot`))
    .on('finish', () => snapshot.delete());
}

// Take snapshot when memory exceeds threshold
function monitorMemory() {
  const used = process.memoryUsage();
  const heapPercent = (used.heapUsed / used.heapLimit) * 100;
  
  if (heapPercent > 90) {
    console.warn(`Memory usage critical: ${heapPercent}%`);
    takeHeapSnapshot();
  }
}
```

---

## Error Tracking

### Comprehensive Error Logging

```javascript
// Global error handler
process.on('unhandledRejection', (reason, promise) => {
  console.error(JSON.stringify({
    type: 'unhandledRejection',
    reason: reason instanceof Error ? reason.message : reason,
    stack: reason instanceof Error ? reason.stack : null,
    timestamp: new Date().toISOString()
  }));
});

process.on('uncaughtException', (error) => {
  console.error(JSON.stringify({
    type: 'uncaughtException',
    error: error.message,
    stack: error.stack,
    timestamp: new Date().toISOString()
  }));
  process.exit(1);
});

// Try-catch with logging
try {
  await risky_operation();
} catch (error) {
  console.error(JSON.stringify({
    operation: 'risky_operation',
    error: error.message,
    stack: error.stack,
    context: { userId: user.id }
  }));
  throw error;
}
```

---

## SSR-Specific Debugging

### Next.js Server-Side Issues

```javascript
// pages/example.tsx
export async function getServerSideProps(context) {
  const startTime = Date.now();
  
  try {
    const data = await fetchData();
    const duration = Date.now() - startTime;
    
    console.log(`getServerSideProps completed in ${duration}ms`);
    return { props: { data }, revalidate: 60 };
  } catch (error) {
    console.error('getServerSideProps failed', {
      error: error.message,
      duration: Date.now() - startTime
    });
    
    // Return error state or fallback
    return { notFound: true };
  }
}
```

### Angular Universal Issues

```typescript
// server.ts
server.get('*', (req, res) => {
  const startTime = Date.now();
  
  res.render(join(DIST_FOLDER, 'index.html'), {
    req,
    providers: [
      { provide: 'serverUrl', useValue: `${req.protocol}://${req.get('host')}` }
    ]
  }, (err, html) => {
    if (err) {
      console.error('SSR failed', {
        error: err.message,
        url: req.url,
        duration: Date.now() - startTime
      });
      res.status(500).send('Server error');
    } else {
      const duration = Date.now() - startTime;
      console.log(`SSR completed in ${duration}ms`);
      res.send(html);
    }
  });
});
```

---

## Performance Optimization Patterns

### Caching Strategy

```javascript
// In-memory cache with TTL
class Cache {
  constructor(ttlMs = 60000) {
    this.cache = new Map();
    this.ttl = ttlMs;
  }
  
  get(key) {
    const item = this.cache.get(key);
    if (!item) return null;
    if (Date.now() > item.expiresAt) {
      this.cache.delete(key);
      return null;
    }
    return item.value;
  }
  
  set(key, value) {
    this.cache.set(key, {
      value,
      expiresAt: Date.now() + this.ttl
    });
  }
}

// Usage
const userCache = new Cache(300000); // 5 minute TTL

async function getUser(id) {
  const cached = userCache.get(id);
  if (cached) return cached;
  
  const user = await db.users.findById(id);
  userCache.set(id, user);
  return user;
}
```

### Connection Pooling

```javascript
// Database connection pool
const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000
});

export async function queryDB(sql, params) {
  const client = await pool.connect();
  try {
    return await client.query(sql, params);
  } finally {
    client.release();
  }
}
```

---

## Alerting & Notifications

### Set Up Alerts in Firebase Console

1. **Firebase Console > App Hosting > Metrics**
2. Click **Create Alert**
3. Set conditions:
   - Error rate > 1%
   - Latency (p95) > 500ms
   - Memory usage > 90%
   - Build failure rate > 10%

### Send Alerts to Slack

```bash
# Use Firebase Extensions or Cloud Functions to send Slack notifications
# Example: https://github.com/GoogleCloudPlatform/firebase-extensions/tree/master/firestore-bigquery-export

# Manual: Use Cloud Pub/Sub + Cloud Run to send alerts
npx firebase-tools@latest functions:log --only apphosting | grep ERROR
```

---

## Debugging Deployment Issues

### Check Deployment Logs

```bash
# View detailed deployment logs
npx firebase-tools@latest deploy --debug --only apphosting

# View rollout status
npx firebase-tools@latest apphosting:rollouts:list --backend <backend-id>

# Describe specific rollout
npx firebase-tools@latest apphosting:rollouts:describe <backend-id> <rollout-id>
```

### Manual Debugging Steps

1. **Check build output:**
   ```bash
   npx firebase-tools@latest apphosting:rollouts:log <backend-id> <rollout-id>
   ```

2. **Test app locally:**
   ```bash
   npm run dev
   # Verify app starts and responds
   ```

3. **Check environment variables:**
   ```bash
   npx firebase-tools@latest apphosting:backends:describe <backend-id>
   ```

4. **Review recent code changes:**
   ```bash
   git log --oneline -10
   git diff HEAD~1
   ```

5. **Rollback if needed:**
   ```bash
   npx firebase-tools@latest apphosting:rollouts:create <backend-id> \
     --git-commit <previous-sha>
   ```
