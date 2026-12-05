# Firebase Authentication Error Handling

## Error Code Reference

### Authentication Errors (auth/*)

#### Email/Password Errors

| Code | Message | Cause | Fix |
|---|---|---|---|
| `auth/email-already-in-use` | "The email address is already in use." | User tried to create account with existing email | Check if email exists before `createUserWithEmailAndPassword()` or handle catch |
| `auth/invalid-email` | "The email address is badly formatted." | Invalid email syntax | Validate email format client-side before submission |
| `auth/weak-password` | "The password must be 6 characters long." | Password too short | Enforce min 8 characters; show strength meter |
| `auth/operation-not-allowed` | "Password account creation is disabled." | Email/password auth not enabled | Enable Email/Password in Firebase Console |
| `auth/user-not-found` | "There is no user record for this email." | Tried to sign in with non-existent account | Show "No account found. Create one?" |
| `auth/wrong-password` | "The password is invalid or the user does not have a password." | Wrong password | Show "Invalid email or password" (don't reveal which) |

#### OAuth/Federated Provider Errors

| Code | Message | Cause | Fix |
|---|---|---|---|
| `auth/unauthorized-domain` | "This domain is not authorized." | Domain not in Firebase Console Authorized Domains | Add domain to Firebase Console > Auth > Settings > Authorized Domains (WITHOUT protocol/port) |
| `auth/account-exists-with-different-credential` | "Email already associated with another provider" | User tried different provider for same email | Offer account linking or sign in with different provider |
| `auth/credential-already-in-use` | "This credential is already associated with an account" | Tried to link already-linked credential | Check if credential linked before attempting |
| `auth/invalid-credential` | "The credential is malformed or has expired." | OAuth token expired or invalid | Retry the OAuth flow; request fresh tokens |
| `auth/operation-not-supported-in-this-environment` | "Operation not supported in this environment." | Tried signInWithPopup in unsupported context | Use signInWithRedirect or redirect flow instead |
| `auth/popup-blocked` | "Popup has been blocked by the browser." | Browser blocked OAuth popup | Show message: "Please allow popups and try again" |
| `auth/popup-closed-by-user` | "The popup has been closed by the user." | User closed OAuth popup mid-flow | Offer retry with clear UX |

#### Rate Limiting & Security

| Code | Message | Cause | Fix |
|---|---|---|---|
| `auth/too-many-requests` | "Too many unsuccessful sign-in attempts. Try again later." | Brute-force protection triggered | Show cooldown timer; optionally show "Forgot password?" link |
| `auth/operation-not-allowed` | "Account disabled by administrator." | User account manually disabled | Show "Contact support" message |

#### Phone & SMS Errors

| Code | Message | Cause | Fix |
|---|---|---|---|
| `auth/invalid-phone-number` | "The phone number is invalid." | Phone format wrong | Show: "+1 555-123-4567" format |
| `auth/too-many-sms-sent` | "SMS quota exceeded." | Sent too many SMS codes | Rate limit user; show retry timer |
| `auth/session-expired` | "SMS session expired." | Took too long to verify code | Trigger new SMS request |
| `auth/invalid-verification-code` | "The SMS verification code is invalid." | Wrong verification code | Allow user to request new code |

#### Network & Timeout Errors

| Code | Meaning | Fix |
|---|---|---|
| `auth/network-request-failed` | Network error (no internet) | Show "Check your connection" message |
| Timeout/Promise rejection | Server took too long | Implement 10-second timeout; show retry option |

## Implementation Patterns

### Error Code Mapping Strategy

```javascript
// Web example
const getErrorMessage = (errorCode) => {
  const errorMap = {
    'auth/email-already-in-use': 'This email is already in use. Try signing in.',
    'auth/invalid-email': 'Enter a valid email address.',
    'auth/weak-password': 'Password must be at least 8 characters.',
    'auth/user-not-found': 'No account found with this email.',
    'auth/wrong-password': 'Invalid email or password.',
    'auth/too-many-requests': 'Too many failed attempts. Try again later.',
    'auth/unauthorized-domain': 'This app domain is not authorized.',
    'auth/network-request-failed': 'Network error. Check your connection.',
  };
  return errorMap[errorCode] || 'Authentication failed. Try again.';
};
```

### Kotlin (Android) Pattern

```kotlin
fun handleAuthError(exception: FirebaseAuthException) {
  val message = when (exception.errorCode) {
    "ERROR_EMAIL_ALREADY_IN_USE" -> "This email is already in use."
    "ERROR_WEAK_PASSWORD" -> "Password must be at least 8 characters."
    "ERROR_WRONG_PASSWORD" -> "Invalid email or password."
    "ERROR_USER_NOT_FOUND" -> "No account found."
    "ERROR_INVALID_EMAIL" -> "Invalid email format."
    "ERROR_TOO_MANY_REQUESTS" -> "Too many attempts. Try later."
    else -> "Authentication failed: ${exception.message}"
  }
  Toast.makeText(context, message, Toast.LENGTH_SHORT).show()
}
```

### Swift (iOS) Pattern

```swift
func handleAuthError(_ error: NSError) {
  let message: String
  
  if let errorCode = AuthErrorCode(rawValue: error.code) {
    switch errorCode {
    case .emailAlreadyInUse:
      message = "This email is already in use."
    case .weakPassword:
      message = "Password must be at least 8 characters."
    case .wrongPassword:
      message = "Invalid email or password."
    case .userNotFound:
      message = "No account found."
    case .invalidEmail:
      message = "Invalid email format."
    case .tooManyRequests:
      message = "Too many attempts. Try later."
    default:
      message = "Authentication failed: \(error.localizedDescription)"
    }
  }
  
  // Show error to user
  print(message)
}
```

### Flutter Pattern

```dart
void handleAuthError(FirebaseAuthException e) {
  String message;
  
  switch (e.code) {
    case 'email-already-in-use':
      message = 'This email is already in use.';
      break;
    case 'weak-password':
      message = 'Password must be at least 8 characters.';
      break;
    case 'wrong-password':
      message = 'Invalid email or password.';
      break;
    case 'user-not-found':
      message = 'No account found.';
      break;
    case 'invalid-email':
      message = 'Invalid email format.';
      break;
    case 'too-many-requests':
      message = 'Too many attempts. Try later.';
      break;
    case 'network-request-failed':
      message = 'Network error. Check your connection.';
      break;
    default:
      message = 'Authentication failed: ${e.message}';
  }
  
  ScaffoldMessenger.of(context).showSnackBar(
    SnackBar(content: Text(message)),
  );
}
```

## Network Error Handling

```javascript
// Web
createUserWithEmailAndPassword(auth, email, password)
  .then(...)
  .catch((error) => {
    if (error.code === 'auth/network-request-failed') {
      showError('No internet connection. Check and try again.');
    } else if (error.message?.includes('timeout')) {
      showError('Request took too long. Try again.');
    } else {
      showError(getErrorMessage(error.code));
    }
  });
```

## User-Facing Error Messages Strategy

✗ BAD: Show raw error codes to users
✓ GOOD: Map to friendly, actionable messages

```javascript
// ❌ Don't do this
Toast.makeText(context, error.code, Toast.LENGTH_SHORT).show();

// ✅ Do this
val userMessage = getErrorMessage(error.code);
Toast.makeText(context, userMessage, Toast.LENGTH_SHORT).show();
```
