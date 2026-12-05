# Chat History Migration: PostgreSQL → Firestore

This directory contains the migration script for moving chat messages from Supabase PostgreSQL to Firebase Firestore.

## Script: `migrate-chat-history-to-firestore.ts`

Migrates all chat messages from the PostgreSQL `chat_messages` table to Firestore with **zero message loss verification**.

### Prerequisites

- **PostgreSQL connection**: Requires `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` environment variables
- **Firestore connection**: Requires Firebase credentials (via `FIREBASE_SERVICE_ACCOUNT_PATH`, `FIREBASE_SERVICE_ACCOUNT_JSON`, or Application Default Credentials)
- **Backend built**: Compile the backend first with `npm run build`

### Usage

```bash
# Dry-run mode (preview without writing)
npx ts-node scripts/migrate-chat-history-to-firestore.ts --dry-run

# Actual migration
npx ts-node scripts/migrate-chat-history-to-firestore.ts

# Verbose mode (logs per-message details)
npx ts-node scripts/migrate-chat-history-to-firestore.ts --verbose

# Combine flags
npx ts-node scripts/migrate-chat-history-to-firestore.ts --dry-run --verbose
```

### How It Works

**Migration flow:**

1. **Count messages** in PostgreSQL
   - Queries the `chat_messages` table for total row count

2. **Plan batches**
   - Calculates number of batches (50 messages per batch)

3. **Migrate in batches**
   - Fetches messages in 50-message batches, ordered by `created_at` and `id`
   - Groups messages by `(user_id, session)` — session is the conversation ID
   - Writes each group to Firestore at path: `users/{user_id}/conversations/{conversation_id}/messages/{message_id}`
   - Reports progress for each batch

4. **Verify zero message loss**
   - Confirms migrated count matches source count
   - Exits with code 1 if mismatch detected

5. **Report**
   - Outputs migration duration and total messages migrated

### Data Mapping

**PostgreSQL** → **Firestore**

| PostgreSQL | Firestore ChatMessage | Path Component |
|---|---|---|
| `id` (UUID) | `messageId` | `{message_id}` |
| `user_id` (UUID/text) | _(grouping key)_ | `users/{user_id}` |
| `session` (text) | _(grouping key)_ | `conversations/{conversation_id}` |
| `role` (enum) | `role` | document field |
| `content` (text) | `content` | document field |
| `created_at` (timestamptz) | `createdAt` | document field |

**Firestore document structure:**

```json
{
  "messageId": "abc-123",
  "role": "user",
  "content": "Hello, what is photosynthesis?",
  "createdAt": "2024-01-15T10:30:45Z",
  "tokens": null,
  "metadata": null
}
```

### Flags

- `--dry-run`  
  Preview what would be migrated without writing to Firestore. Useful for testing and validation.

- `--verbose`  
  Log detailed per-message information during migration. Helps with debugging and auditing.

### Output Example

```
[2024-01-15T10:00:00.000Z] ╔════════════════════════════════════════════════════════════════╗
[2024-01-15T10:00:00.000Z] ║ Chat History Migration: PostgreSQL → Firestore                ║
[2024-01-15T10:00:00.000Z] ╚════════════════════════════════════════════════════════════════╝

[2024-01-15T10:00:00.100Z] [Step 1/5] Counting messages in PostgreSQL...
[2024-01-15T10:00:00.200Z] ✓ Found 2500 messages in PostgreSQL

[2024-01-15T10:00:00.300Z] [Step 2/5] Planning migration batches...
[2024-01-15T10:00:00.300Z] ✓ Will process 2500 messages in 50 batches of 50

[2024-01-15T10:00:00.400Z] [Step 3/5] Migrating messages...
[2024-01-15T10:00:01.000Z] Batch 1/50: Migrated 50 messages
[2024-01-15T10:00:01.500Z] Batch 2/50: Migrated 50 messages
...
[2024-01-15T10:00:30.000Z] ✓ Migrated 2500/2500 messages

[2024-01-15T10:00:30.100Z] [Step 4/5] Verifying migration...
[2024-01-15T10:00:30.200Z] ✓ Message count verified: all messages migrated

[2024-01-15T10:00:30.300Z] [Step 5/5] Migration complete
[2024-01-15T10:00:30.300Z] ╔════════════════════════════════════════════════════════════════╗
[2024-01-15T10:00:30.300Z] ║ ✓ Successfully migrated 2500 messages in 30.30s              ║
[2024-01-15T10:00:30.300Z] ╚════════════════════════════════════════════════════════════════╝
```

### Error Handling

The script:
- **Gracefully handles connection errors** — logs the error, exits with code 1
- **Verifies zero message loss** — compares source and migrated counts
- **Groups messages correctly** — prevents duplicate entries by conversation
- **Supports partial retries** — Firestore batch writes handle transient failures with exponential backoff

### Exit Codes

- **0**: Migration completed successfully
- **1**: Migration failed (connection error, verification failed, or write error)

### Environment Variables Required

```bash
# Supabase (PostgreSQL backend)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Firebase (Firestore backend)
FIREBASE_SERVICE_ACCOUNT_PATH=/path/to/firebase-key.json
# OR
FIREBASE_SERVICE_ACCOUNT_JSON='{"type":"service_account",...}'
# OR (on Google Cloud)
# Application Default Credentials will be used automatically
```

### Performance Notes

- Processes 50 messages per batch (Firestore atomic batch size)
- Each batch write is atomic — either all messages in the batch write, or none
- For 2500 messages (50 batches): typically completes in 30-60 seconds
- Memory efficient — batches are fetched and processed sequentially

### Verification

To verify the migration after completion:

```typescript
// In any backend route:
import { getChatHistory } from "../services/firestore-chat.service.js";

const history = await getChatHistory(userId, conversationId, { limit: 100 });
console.log(`Retrieved ${history.length} messages from Firestore`);
```

### Rollback Strategy

If migration needs to be rolled back:

1. **Stop using the Firestore messages** — revert your backend routes to use PostgreSQL
2. **Delete Firestore messages** (optional cleanup)
   ```bash
   # Manual: Use Firebase Console → Firestore → select collection → delete
   # Programmatic: Iterate conversations and delete messages collection
   ```
3. **Source data intact** — PostgreSQL `chat_messages` table remains unchanged

### Support

If the migration fails:

1. Check environment variables are set correctly
2. Verify network connectivity to PostgreSQL and Firestore
3. Check Firebase credentials have `firestore.databases.write` permission
4. Run with `--verbose` flag for detailed logging
5. Try `--dry-run` first to verify data can be read

---

**Script location**: `backend/scripts/migrate-chat-history-to-firestore.ts`  
**Last updated**: 2024-01-15
