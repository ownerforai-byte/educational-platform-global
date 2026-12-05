# Firebase App Hosting — Production Readiness Checklist

Use this checklist before deploying to production.

---

## Pre-Deployment Verification

### Code Quality

- [ ] All linting passes: `npm run lint`
- [ ] All tests pass: `npm run test:ci`
- [ ] No TypeScript errors: `npm run type-check`
- [ ] No security vulnerabilities: `npm audit` passes
- [ ] Code review completed and approved
- [ ] Git commit history is clean
- [ ] No hardcoded secrets or API keys in code
- [ ] Environment variables properly configured in `apphosting.yaml`

### Build Verification

- [ ] Build succeeds locally: `npm run build`
- [ ] Build succeeds in CI/CD pipeline
- [ ] Build output is under 500MB
- [ ] No build warnings about deprecated packages
- [ ] All dependencies are up-to-date (or reviewed for security)
- [ ] `package-lock.json` is committed and up-to-date

### Application Testing

- [ ] Application starts without errors: `npm run dev`
- [ ] Application responds to health check endpoint
- [ ] Home page loads and renders correctly
- [ ] All critical user flows tested:
  - [ ] User login/signup
  - [ ] Data retrieval from database
  - [ ] API endpoints respond correctly
  - [ ] Error scenarios handled gracefully
- [ ] Form submissions work and validate input
- [ ] Authentication tokens are properly stored and refreshed
- [ ] CORS headers are properly configured

### Browser & Device Testing

- [ ] Application works in Chrome, Firefox, Safari, Edge
- [ ] Application works on mobile devices (iPhone, Android)
- [ ] Responsive design verified on 320px, 768px, 1024px widths
- [ ] Touch interactions work correctly on mobile
- [ ] Performance is acceptable on slow networks (throttled to 3G)
- [ ] Accessibility verified:
  - [ ] Keyboard navigation works
  - [ ] Screen reader compatible
  - [ ] Color contrast meets WCAG AA

---

## Infrastructure & Configuration

### App Hosting Setup

- [ ] `apphosting.yaml` configured correctly
- [ ] `firebase.json` has apphosting block
- [ ] Backend created: `firebase apphosting:backends:create`
- [ ] Backend region selected appropriately:
  - [ ] Primary region close to users
  - [ ] Data residency requirements met
- [ ] Minimum instances configured:
  - [ ] Set to 1+ if cold starts impact users
  - [ ] Set to 0 if cost is priority
- [ ] Maximum instances configured to handle expected traffic
- [ ] CPU and memory sized appropriately:
  - [ ] CPU: 1-4 vCPU (most apps use 1-2)
  - [ ] Memory: 512MB-2GB (most apps use 512MB-1GB)
- [ ] Concurrency limit set appropriately (default 80 is usually fine)

### Environment Variables

- [ ] All required environment variables configured
- [ ] No hardcoded API keys in code
- [ ] Secrets stored using `apphosting:secrets:set`:
  ```bash
  printf '%s' '<api-key>' | firebase apphosting:secrets:set API_KEY --data-file -
  ```
- [ ] Secrets granted to backend:
  ```bash
  firebase apphosting:secrets:grantaccess API_KEY --backend <backend-id>
  ```
- [ ] Environment variables tested in preview deployment
- [ ] `BUILD` vs `RUNTIME` availability correctly specified

### Database & External Services

- [ ] Database credentials configured via secrets
- [ ] Database connection pooling configured
- [ ] Database has appropriate indexes for common queries
- [ ] Database backups configured and tested
- [ ] Database has sufficient quota for expected load
- [ ] Third-party API credentials configured via secrets
- [ ] Third-party API rate limits understood and handled
- [ ] Error handling for external service failures

### Networking & DNS

- [ ] Custom domain registered (or using Firebase domain)
- [ ] DNS records (CNAME) pointing to App Hosting
- [ ] SSL certificate issued and active (verify with `https://`)
- [ ] API endpoints are accessible from your app
- [ ] CORS is properly configured
- [ ] Rate limiting / DDoS protection considered

---

## Security

### Authentication & Authorization

- [ ] Firebase Authentication enabled and configured
- [ ] Auth providers enabled (Email, Google, etc.)
- [ ] Session tokens properly generated and stored
- [ ] Token refresh mechanism implemented
- [ ] Logout properly clears tokens and sessions
- [ ] Protected routes require authentication
- [ ] User roles/permissions properly enforced
- [ ] CSRF protection implemented for forms

### Data Security

- [ ] Firestore security rules reviewed and tested
- [ ] Cloud Storage security rules reviewed and tested
- [ ] No sensitive data logged to console
- [ ] Database credentials never exposed to frontend
- [ ] API keys limited in scope (Firebase, Restricted Keys)
- [ ] Secrets rotation policy in place
- [ ] Data encryption in transit (HTTPS enforced)
- [ ] Data encryption at rest (Firebase default or custom)

### Input Validation

- [ ] All form inputs validated client-side
- [ ] All API inputs validated server-side
- [ ] SQL injection prevention (use parameterized queries)
- [ ] XSS protection (HTML escaping where needed)
- [ ] File upload validation (type, size, virus scan)

### Monitoring & Logging

- [ ] Error tracking enabled (Sentry, Rollbar, etc.)
- [ ] Sensitive data excluded from logs
- [ ] API response logging configured
- [ ] Request tracing implemented for debugging
- [ ] No debug mode enabled in production

---

## Performance

### Load & Stress Testing

- [ ] Application tested under expected load
- [ ] Stress test completed (2x expected peak load)
- [ ] Database performance verified under load
- [ ] API response times acceptable under load
- [ ] Memory usage stable under sustained load
- [ ] No memory leaks detected
- [ ] CPU usage reasonable (< 80% at peak)

### Performance Optimization

- [ ] Code is minified for production
- [ ] Database queries optimized (no N+1 queries)
- [ ] Images optimized and served with appropriate sizes
- [ ] JavaScript bundles code-split appropriately
- [ ] Caching implemented for static assets (1 year TTL)
- [ ] Database query caching implemented where beneficial
- [ ] API response caching configured (Cache-Control headers)
- [ ] CDN cache headers properly set

### Monitoring Performance

- [ ] Performance monitoring dashboard created
- [ ] Alert set for P95 latency > 500ms
- [ ] Alert set for error rate > 1%
- [ ] Alert set for memory usage > 90%
- [ ] Load testing results documented
- [ ] Expected scalability verified

---

## Operations & Monitoring

### Logging & Analytics

- [ ] Application logs structured and queryable
- [ ] Request logging enabled
- [ ] Error logging implemented
- [ ] Performance metrics tracked
- [ ] User analytics configured (Google Analytics, Mixpanel)
- [ ] Business metrics being tracked

### Alerting

- [ ] Alert configured for failed deployments
- [ ] Alert configured for high error rates (> 1%)
- [ ] Alert configured for high latency (p95 > 500ms)
- [ ] Alert configured for OOM kills
- [ ] Alert channel configured (Slack, email, PagerDuty)
- [ ] Alert tested and verified working

### Deployment & CI/CD

- [ ] Automated deployment from GitHub Actions configured
- [ ] Tests run before deployment
- [ ] Deployment to staging first, then production
- [ ] Rollback procedure tested and documented
- [ ] Deployment can be triggered manually if needed
- [ ] Git tag created for version tracking

### Backup & Disaster Recovery

- [ ] Database backups configured
- [ ] Backup retention policy in place (minimum 7 days)
- [ ] Backup restore procedure tested
- [ ] Disaster recovery plan documented
- [ ] RTO (Recovery Time Objective) defined
- [ ] RPO (Recovery Point Objective) defined
- [ ] Failover procedure tested (if multi-region)

---

## Documentation

- [ ] Architecture documented
- [ ] Deployment procedure documented
- [ ] Troubleshooting guide created
- [ ] API documentation complete
- [ ] Environment variable reference documented
- [ ] Team onboarding guide created
- [ ] Incident response procedure documented
- [ ] README has setup instructions

---

## Final Verification

### 24 Hours Before Production

- [ ] Latest code merged to main
- [ ] Final code review completed
- [ ] CI/CD pipeline all green
- [ ] Database backups verified recent
- [ ] Secrets verified configured correctly
- [ ] Team notified of deployment plan
- [ ] Rollback plan communicated to team

### During Deployment

- [ ] Deploy to production during low-traffic window
- [ ] Monitor logs for errors immediately post-deployment
- [ ] Verify critical user flows work
- [ ] Check response times are acceptable
- [ ] Monitor error rate stays < 1%
- [ ] Team standing by to rollback if issues

### Post-Deployment (First 2 Hours)

- [ ] Monitor error rate closely
- [ ] Monitor latency metrics
- [ ] Check database query performance
- [ ] Verify user sessions working
- [ ] Test auth flows manually
- [ ] Check external API integrations
- [ ] Review logs for warnings
- [ ] All team members notified of successful deployment

---

## Common Gotchas

- ❌ Forgetting to run `firebase deploy --only auth` after updating `firebase.json`
- ❌ Hardcoding API keys in environment variables (use secrets instead)
- ❌ Insufficient `runConfig.minInstances` causing cold starts
- ❌ Not testing `.env.example` and actual environment variables
- ❌ Forgetting to update DNS CNAME when moving domains
- ❌ Not configuring CORS on API endpoints
- ❌ Insufficient database indexes for common queries
- ❌ Not implementing token refresh, causing auth failures mid-session
- ❌ Logging sensitive data (passwords, API keys, tokens)
- ❌ Not testing on actual devices, only desktop browsers

---

## Sign-Off

| Role | Name | Date | Signature |
|---|---|---|---|
| Developer | | | |
| QA Lead | | | |
| DevOps | | | |
| Product Lead | | | |

**Deployment Authorized:** ☐ Yes ☐ No

**Date/Time of Deployment:** __________________

**Deployed By:** __________________

**Post-Deployment Status:** 
- ☐ Successful
- ☐ Partial (describe issues)
- ☐ Rolled back (describe reason)

**Notes:** 
