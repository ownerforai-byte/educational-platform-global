# Firebase App Hosting Troubleshooting Guide

## Common Deployment Errors

### Build Phase Failures

#### Error: "Build timeout"

**Message:** "Build timed out after 60 minutes"

**Cause:** Build script takes too long (npm install, build compilation, etc.)

**Solutions:**
1. Optimize build script:
   ```bash
   # Cache npm dependencies
   npm ci --prefer-offline --no-audit
   
   # Use --maxWorkers to limit parallelization
   npm run build -- --maxWorkers=2
   ```

2. Increase build timeout in `apphosting.yaml`:
   ```yaml
   buildConfig:
     buildTimeoutSeconds: 3600  # Max 3600 (1 hour)
   ```

3. Pre-build artifacts locally and commit:
   ```bash
   npm run build
   git add .next/ dist/ build/
   git commit -m "Pre-built artifacts"
   ```

---

#### Error: "Out of memory during build"

**Message:** "JavaScript heap out of memory" OR "Build killed: OOM"

**Cause:** Build process exceeded memory limit

**Solutions:**
1. Increase Node heap:
   ```bash
   # In your build script (package.json)
   "build": "NODE_OPTIONS=--max-old-space-size=4096 next build"
   ```

2. Split build process:
   ```yaml
   # apphosting.yaml
   buildConfig:
     script: |
       npm install
       npm run build:step1
       npm run build:step2
   ```

3. Remove large dependencies:
   ```bash
   npm ls | grep "large-package"  # Identify heavy packages
   npm dedupe  # Reduce duplication
   ```

---

#### Error: "Dependencies failed to resolve"

**Message:** "npm ERR! 404 Not Found" OR "Cannot find module"

**Cause:** Package version not available or network timeout

**Solutions:**
1. Lock dependency versions in `package-lock.json`:
   ```bash
   npm ci  # Use exact versions from lock file
   ```

2. Use npm cache:
   ```bash
   npm cache clean --force
   npm ci --prefer-offline
   ```

3. Check package.json for incorrect versions:
   ```json
   {
     "dependencies": {
       "next": "^14.0.0"  // Use fixed version: "14.0.4"
     }
   }
   ```

---

#### Error: "Build script exit code non-zero"

**Message:** "Build failed with exit code 1"

**Cause:** Build command failed (usually type errors or test failures)

**Solutions:**
1. Run build locally to see error:
   ```bash
   npm run build
   ```

2. Check Next.js type errors:
   ```bash
   npx next build --experimental-build-mode
   ```

3. Temporarily disable type checking in `next.config.js`:
   ```javascript
   /** @type {import('next').NextConfig} */
   const nextConfig = {
     typescript: {
       ignoreBuildErrors: false,  // Keep this FALSE for production
     }
   };
   ```

---

### Runtime Failures

#### Error: "502 Bad Gateway"

**Message:** "502 Bad Gateway" OR "Service Unavailable"

**Cause:** App crashed or failed to start

**Solutions:**
1. Check Cloud Logs:
   ```bash
   npx firebase-tools@latest functions:log --only apphosting
   ```

2. Check for crashes in startup:
   ```bash
   # Verify app starts locally
   npm run dev
   ```

3. Check environment variables in `apphosting.yaml`:
   ```yaml
   env:
     - variable: DATABASE_URL
       secret: db-connection-string
   ```

4. Increase memory/CPU:
   ```yaml
   runConfig:
     memoryMiB: 1024  # Increase from 512
     cpu: 2            # Increase from 1
   ```

---

#### Error: "503 Service Unavailable"

**Message:** "503 Service Unavailable" OR "Too many requests"

**Cause:** App overloaded or hit quota

**Solutions:**
1. Increase concurrency:
   ```yaml
   runConfig:
     maxInstances: 100
     concurrency: 100  # Requests per instance
   ```

2. Check for connection pooling issues:
   ```javascript
   // ✗ Wrong: Create new connection per request
   const db = new Database();
   
   // ✓ Right: Reuse connection pool
   const pool = new Pool({ max: 20 });
   ```

3. Add rate limiting:
   ```bash
   # Use Cloud Armor
   npx firebase-tools@latest deploy --only apphosting
   ```

---

#### Error: "504 Gateway Timeout"

**Message:** "504 Gateway Timeout"

**Cause:** Request took longer than 60 seconds

**Solutions:**
1. Optimize slow operations:
   ```javascript
   // ✗ Wrong
   await database.query(hugeQuery);
   
   // ✓ Right
   const result = await database.query(optimizedQuery).limit(100);
   ```

2. Use background tasks:
   ```javascript
   // Don't wait for completion
   scheduleBackgroundJob();
   res.send({ status: 'processing' });
   ```

3. Increase timeout in `apphosting.yaml` (capped at 60 seconds):
   ```yaml
   # Maximum timeout is 60 seconds
   # Cannot be extended beyond this
   ```

---

#### Error: "Cold start latency spike"

**Symptom:** First few requests take 5+ seconds

**Cause:** Containers starting from scratch

**Solutions:**
1. Keep container warm:
   ```yaml
   runConfig:
     minInstances: 1  # Keep 1 instance always running
   ```

2. Optimize startup:
   ```javascript
   // Move expensive operations out of startup
   // Use lazy loading
   const expensiveModule = require('expensive-lib'); // Delay until needed
   ```

3. Use connection pooling:
   ```javascript
   const pool = new Pool({
     max: 20,
     idleTimeoutMillis: 30000
   });
   ```

---

### DNS & Connectivity Issues

#### Error: "Domain not resolving"

**Message:** "Cannot reach app at yourdomain.com"

**Cause:** DNS not updated or propagation delay

**Solutions:**
1. Check DNS propagation:
   ```bash
   nslookup yourdomain.com
   dig yourdomain.com
   ```

2. Wait for propagation (can take up to 48 hours):
   ```bash
   # Check every few minutes
   nslookup yourdomain.com
   ```

3. Verify CNAME in Firebase Console:
   - Go to App Hosting > Custom Domain
   - Confirm CNAME is set correctly

---

#### Error: "SSL certificate error"

**Message:** "NET::ERR_CERT_INVALID" OR "Certificate error"

**Cause:** SSL certificate not issued yet

**Solutions:**
1. Wait for Let's Encrypt certificate (usually 1-5 minutes)

2. Check certificate status in Firebase Console:
   - Go to App Hosting > Custom Domain
   - Verify certificate shows "Active"

3. Clear browser cache:
   ```bash
   # In DevTools: DevTools > Application > Clear site data
   ```

---

### Performance Issues

#### High response latency (p95 > 1 second)

**Cause:** Slow database queries, inefficient code

**Solutions:**
1. Enable query profiling:
   ```javascript
   // Add timing
   console.time('db-query');
   const result = await db.query();
   console.timeEnd('db-query');
   ```

2. Use Cloud Logging to identify bottleneck:
   ```bash
   npx firebase-tools@latest functions:log --only apphosting
   ```

3. Optimize common operations:
   ```javascript
   // Add caching
   const cache = new Map();
   const cachedResult = cache.get(key) || await db.query(key);
   ```

---

#### High memory usage causing OOM kills

**Cause:** Memory leak or large data processing

**Solutions:**
1. Monitor memory in logs:
   ```bash
   npx firebase-tools@latest functions:log --only apphosting
   ```

2. Add memory limit checks:
   ```javascript
   const used = process.memoryUsage();
   if (used.heapUsed / used.heapLimit > 0.9) {
     console.warn('Memory usage critical');
   }
   ```

3. Reduce memory footprint:
   ```javascript
   // ✗ Wrong: Load entire file
   const data = fs.readFileSync('large-file.json');
   
   // ✓ Right: Stream
   const stream = fs.createReadStream('large-file.json');
   ```

---

## Debugging Strategies

### Enable verbose logging

```bash
# Deploy with debug logs
npx firebase-tools@latest deploy --debug --only apphosting

# View real-time logs
npx firebase-tools@latest functions:log --only apphosting
```

### Check deployment status

```bash
npx firebase-tools@latest apphosting:rollouts:list --backend <backend-id>
```

### Rollback failed deployment

```bash
# List previous rollouts
npx firebase-tools@latest apphosting:rollouts:list --backend <backend-id>

# Create new rollout from previous commit
npx firebase-tools@latest apphosting:rollouts:create <backend-id> --git-commit <sha>
```

---

## Error Prevention Checklist

Before deploying to production:

- [ ] Run `npm run build` locally and verify success
- [ ] Run `npm run lint` to catch type errors
- [ ] Test app locally with `npm run dev`
- [ ] Verify environment variables in `apphosting.yaml`
- [ ] Check `.env.example` matches what's needed
- [ ] Run performance profiling locally
- [ ] Test on slow network (Chrome DevTools throttling)
- [ ] Verify database connections work
- [ ] Test error scenarios (network down, DB timeout)
- [ ] Run security audit (`npm audit`)
