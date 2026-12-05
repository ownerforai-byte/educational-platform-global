# Firebase App Hosting — GitHub Actions CI/CD Workflows

## Prerequisites

1. **Firebase Project** created and configured
2. **GitHub Repository** connected to Firebase
3. **Firebase Service Account** with appropriate permissions

---

## Setup GitHub Secrets

Add these secrets to your GitHub repository settings:

```bash
# Generate and add Firebase credentials
# Settings > Secrets and variables > Actions > New repository secret

# Service Account JSON (from Firebase Console > Project Settings > Service Accounts)
FIREBASE_SERVICE_ACCOUNT_JSON=<entire-json-file-content>

# Or use individual credentials:
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_BACKEND_ID=your-backend-id
```

---

## Basic CI/CD Workflow

### Workflow 1: Deploy on Push to Main

**File:** `.github/workflows/deploy.yml`

```yaml
name: Deploy to Firebase App Hosting

on:
  push:
    branches:
      - main

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v4
      
      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run linter
        run: npm run lint
      
      - name: Build
        run: npm run build
      
      - name: Deploy to App Hosting
        uses: FirebaseExtended/action-hosting-deploy@v0
        with:
          repoToken: '${{ secrets.GITHUB_TOKEN }}'
          firebaseServiceAccount: '${{ secrets.FIREBASE_SERVICE_ACCOUNT_JSON }}'
          projectId: '${{ secrets.FIREBASE_PROJECT_ID }}'
          channelId: live
```

---

### Workflow 2: Test Before Deploy

**File:** `.github/workflows/test-and-deploy.yml`

```yaml
name: Test and Deploy

on:
  push:
    branches:
      - main
  pull_request:
    branches:
      - main

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v4
      
      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run linter
        run: npm run lint
      
      - name: Run tests
        run: npm run test:ci
      
      - name: Build
        run: npm run build
      
      - name: Upload coverage
        uses: codecov/codecov-action@v3
        with:
          files: ./coverage/coverage-final.json
  
  deploy:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    
    steps:
      - uses: actions/checkout@v4
      
      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Build
        run: npm run build
      
      - name: Deploy to App Hosting
        uses: FirebaseExtended/action-hosting-deploy@v0
        with:
          firebaseServiceAccount: '${{ secrets.FIREBASE_SERVICE_ACCOUNT_JSON }}'
          projectId: '${{ secrets.FIREBASE_PROJECT_ID }}'
          channelId: live
```

---

### Workflow 3: Staging Environment

**File:** `.github/workflows/staging.yml`

```yaml
name: Deploy to Staging

on:
  push:
    branches:
      - develop

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v4
      
      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Build for staging
        run: npm run build:staging
        env:
          NODE_ENV: staging
          NEXT_PUBLIC_API_URL: https://staging-api.example.com
      
      - name: Deploy to staging backend
        uses: FirebaseExtended/action-hosting-deploy@v0
        with:
          firebaseServiceAccount: '${{ secrets.FIREBASE_SERVICE_ACCOUNT_JSON }}'
          projectId: '${{ secrets.FIREBASE_PROJECT_ID }}'
          channelId: staging-preview
      
      - name: Comment on PR with preview URL
        if: github.event_name == 'pull_request'
        uses: actions/github-script@v7
        with:
          script: |
            github.rest.issues.createComment({
              issue_number: context.issue.number,
              owner: context.repo.owner,
              repo: context.repo.repo,
              body: 'Preview deployed to: https://staging-preview--${{ secrets.FIREBASE_PROJECT_ID }}.web.app'
            })
```

---

### Workflow 4: Manual Approval Before Production

**File:** `.github/workflows/production-approval.yml`

```yaml
name: Production Deployment (Approval Required)

on:
  workflow_dispatch:  # Manual trigger

jobs:
  build:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v4
      
      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Lint
        run: npm run lint
      
      - name: Test
        run: npm run test:ci
      
      - name: Build
        run: npm run build
      
      - name: Upload build artifact
        uses: actions/upload-artifact@v3
        with:
          name: build
          path: .next/

  approval:
    runs-on: ubuntu-latest
    needs: build
    
    steps:
      - name: Request approval
        uses: actions/github-script@v7
        with:
          script: |
            const issue = await github.rest.issues.create({
              owner: context.repo.owner,
              repo: context.repo.repo,
              title: 'Production Deployment Approval Required',
              body: 'Build successful. Approve to deploy to production.\n\n- Commit: ${{ github.sha }}\n- Branch: ${{ github.ref }}\n\n[View Build](https://github.com/${{ github.repository }}/actions/runs/${{ github.run_id }})',
              labels: ['deployment', 'approval-needed']
            });
            console.log(`Approval issue created: ${issue.data.number}`);

  deploy:
    runs-on: ubuntu-latest
    needs: [build, approval]
    
    steps:
      - uses: actions/checkout@v4
      
      - name: Download build artifact
        uses: actions/download-artifact@v3
        with:
          name: build
          path: .next/
      
      - name: Deploy to production
        uses: FirebaseExtended/action-hosting-deploy@v0
        with:
          firebaseServiceAccount: '${{ secrets.FIREBASE_SERVICE_ACCOUNT_JSON }}'
          projectId: '${{ secrets.FIREBASE_PROJECT_ID }}'
          channelId: live
      
      - name: Notify deployment
        uses: 8398a7/action-slack@v3
        with:
          status: ${{ job.status }}
          text: 'Production deployment ${{ job.status }}'
          webhook_url: ${{ secrets.SLACK_WEBHOOK }}
```

---

## Advanced Patterns

### Pattern 1: Performance Benchmarking

```yaml
name: Performance Benchmarks

on:
  pull_request:
    branches:
      - main

jobs:
  benchmark:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      
      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Build
        run: npm run build
      
      - name: Run performance tests
        run: npm run perf:test
      
      - name: Compare with main
        run: |
          git checkout main
          npm ci
          npm run build
          npm run perf:compare
      
      - name: Comment with results
        uses: actions/github-script@v7
        with:
          script: |
            const fs = require('fs');
            const results = JSON.parse(fs.readFileSync('perf-results.json', 'utf8'));
            
            github.rest.issues.createComment({
              issue_number: context.issue.number,
              owner: context.repo.owner,
              repo: context.repo.repo,
              body: `## Performance Impact\n\n${results.summary}`
            })
```

### Pattern 2: Security Scanning

```yaml
name: Security Checks

on:
  push:
    branches:
      - main
  pull_request:

jobs:
  security:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v4
      
      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run npm audit
        run: npm audit --audit-level=moderate
      
      - name: Run SAST scan
        uses: securecode11/github-action-codeql@main
        with:
          language: javascript
      
      - name: Upload to security dashboard
        uses: github/codeql-action/upload-sarif@v2
        with:
          sarif_file: results.sarif
```

### Pattern 3: Automatic Rollback on Failure

```yaml
name: Deploy with Auto-Rollback

on:
  push:
    branches:
      - main

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      
      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install and build
        run: |
          npm ci
          npm run build
      
      - name: Deploy
        id: deploy
        uses: FirebaseExtended/action-hosting-deploy@v0
        with:
          firebaseServiceAccount: '${{ secrets.FIREBASE_SERVICE_ACCOUNT_JSON }}'
          projectId: '${{ secrets.FIREBASE_PROJECT_ID }}'
          channelId: live
      
      - name: Health check
        id: health
        run: |
          sleep 10  # Wait for deployment
          curl -f https://your-app.com/health || exit 1
      
      - name: Rollback on failure
        if: failure() && steps.deploy.outcome == 'success'
        run: |
          # Get previous deployment
          PREV_SHA=$(git rev-parse HEAD~1)
          npx firebase-tools@latest apphosting:rollouts:create \
            ${{ secrets.FIREBASE_BACKEND_ID }} \
            --git-commit $PREV_SHA
      
      - name: Notify on failure
        if: failure()
        uses: 8398a7/action-slack@v3
        with:
          status: 'failure'
          text: 'Deployment failed and was rolled back'
          webhook_url: ${{ secrets.SLACK_WEBHOOK }}
```

---

## Troubleshooting CI/CD

### Issue: Build timeout in GitHub Actions

**Solution:** Increase timeout and optimize build

```yaml
jobs:
  deploy:
    runs-on: ubuntu-latest
    timeout-minutes: 30  # Increase from default 360
    
    steps:
      # ... steps
      - name: Build
        run: npm run build -- --maxWorkers=2  # Limit parallelization
```

### Issue: Deployment credentials not working

**Solution:** Verify service account has correct permissions

```bash
# Generate new service account
firebase projects:serviceAccounts:keys:create --project=<project-id>

# Add to GitHub secrets as FIREBASE_SERVICE_ACCOUNT_JSON
```

### Issue: Tests failing in CI but passing locally

**Solution:** Use `npm ci` instead of `npm install` for exact versions

```yaml
- name: Install dependencies
  run: npm ci  # Uses package-lock.json
```

---

## Best Practices

1. **Use `npm ci` instead of `npm install`** — Ensures exact versions
2. **Cache dependencies** — Use `cache: 'npm'` to speed up runs
3. **Test before deploy** — Always run lint + tests before deploy
4. **Use different branches for different environments** — `main` → prod, `develop` → staging
5. **Add approval gates** — Require manual approval for production
6. **Monitor deployments** — Send alerts on failure
7. **Keep workflow simple** — Easier to debug
8. **Document your workflow** — Add comments explaining each step
