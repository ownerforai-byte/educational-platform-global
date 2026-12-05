# Firebase Phone Authentication

## Overview

Phone authentication uses SMS or phone calls to verify user identity:

1. User enters phone number
2. Firebase sends SMS with 6-digit code
3. User enters code to verify
4. User is signed in or linked to account

## Web Implementation

```javascript
import { getAuth, RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';

const auth = getAuth();

// Step 1: Initialize reCAPTCHA verifier
function initializeRecaptcha() {
  window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
    'size': 'invisible',
    'callback': (response) => {
      console.log('reCAPTCHA verified');
    }
  });
}

// Step 2: Send SMS code
async function sendPhoneCode(phoneNumber) {
  try {
    const confirmationResult = await signInWithPhoneNumber(
      auth, 
      phoneNumber, // e.g., "+1 555 123-4567"
      window.recaptchaVerifier
    );
    
    window.confirmationResult = confirmationResult;
    console.log("SMS sent. Waiting for verification code...");
  } catch (error) {
    console.error("Error sending SMS:", error);
    if (error.code === 'auth/invalid-phone-number') {
      alert('Invalid phone number');
    } else if (error.code === 'auth/too-many-requests') {
      alert('Too many attempts. Try later.');
    }
  }
}

// Step 3: Verify SMS code
async function verifyPhoneCode(code) {
  try {
    const result = await window.confirmationResult.confirm(code);
    const user = result.user;
    console.log("User signed in:", user.uid);
  } catch (error) {
    console.error("Verification failed:", error);
    if (error.code === 'auth/invalid-verification-code') {
      alert('Invalid code. Try again.');
    }
  }
}
```

## Android Implementation

```kotlin
import com.google.firebase.auth.*

class PhoneAuthActivity : AppCompatActivity() {
  private lateinit var auth: FirebaseAuth
  private lateinit var callbacks: PhoneAuthProvider.OnVerificationStateChangedCallbacks
  private var savedVerificationId: String? = null
  
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    auth = FirebaseAuth.getInstance()
    setupCallbacks()
  }
  
  private fun setupCallbacks() {
    callbacks = object : PhoneAuthProvider.OnVerificationStateChangedCallbacks() {
      override fun onVerificationCompleted(credential: PhoneAuthCredential) {
        // Auto-retrieve SMS code (Android only)
        signInWithPhoneAuthCredential(credential)
      }
      
      override fun onVerificationFailed(e: FirebaseException) {
        if (e is FirebaseAuthInvalidCredentialsException) {
          Toast.makeText(this@PhoneAuthActivity, "Invalid phone number", Toast.LENGTH_SHORT).show()
        } else if (e is FirebaseTooManyRequestsException) {
          Toast.makeText(this@PhoneAuthActivity, "Too many attempts", Toast.LENGTH_SHORT).show()
        }
      }
      
      override fun onCodeSent(
        verificationId: String,
        token: PhoneAuthProvider.ForceResendingToken
      ) {
        // Save verificationId for later
        savedVerificationId = verificationId
      }
    }
  }
  
  private fun sendPhoneCode(phoneNumber: String) {
    PhoneAuthProvider.getInstance().verifyPhoneNumber(
      phoneNumber,
      60, // Timeout
      TimeUnit.SECONDS,
      this,
      callbacks
    )
  }
  
  private fun verifyPhoneCode(code: String) {
    val credential = PhoneAuthProvider.getCredential(savedVerificationId!!, code)
    signInWithPhoneAuthCredential(credential)
  }
  
  private fun signInWithPhoneAuthCredential(credential: PhoneAuthCredential) {
    auth.signInWithCredential(credential)
      .addOnCompleteListener(this) { task ->
        if (task.isSuccessful) {
          val user = task.result?.user
          Toast.makeText(this, "Signed in: ${user?.phoneNumber}", Toast.LENGTH_SHORT).show()
        } else {
          if (task.exception is FirebaseAuthInvalidCredentialsException) {
            Toast.makeText(this, "Invalid verification code", Toast.LENGTH_SHORT).show()
          }
        }
      }
  }
}
```

## iOS Implementation

```swift
import FirebaseAuth

class PhoneAuthViewController: UIViewController {
  var verificationID: String?
  
  func sendPhoneCode(phoneNumber: String) {
    PhoneAuthProvider.provider()
      .verifyPhoneNumber(phoneNumber, uiDelegate: nil) { verificationID, error in
        if let error = error {
          print("Error sending SMS: \(error.localizedDescription)")
          return
        }
        
        self.verificationID = verificationID
        print("SMS sent. Waiting for code...")
      }
  }
  
  func verifyPhoneCode(_ code: String) {
    guard let verificationID = verificationID else { return }
    
    let credential = PhoneAuthProvider.provider()
      .credential(withVerificationID: verificationID, verificationCode: code)
    
    Auth.auth().signIn(with: credential) { authResult, error in
      if let error = error {
        print("Verification failed: \(error.localizedDescription)")
        return
      }
      
      print("User signed in: \(authResult?.user.phoneNumber ?? "Unknown")")
    }
  }
}
```

## Flutter Implementation

```dart
import 'package:firebase_auth/firebase_auth.dart';

class PhoneAuthService {
  final FirebaseAuth _auth = FirebaseAuth.instance;
  String? _verificationId;
  int? _resendToken;
  
  Future<void> sendPhoneCode(String phoneNumber) async {
    try {
      await _auth.verifyPhoneNumber(
        phoneNumber: phoneNumber, // e.g., "+1 555-123-4567"
        verificationCompleted: (PhoneAuthCredential credential) {
          // Auto-retrieve code on Android
          _signInWithCredential(credential);
        },
        verificationFailed: (FirebaseAuthException e) {
          if (e.code == 'invalid-phone-number') {
            print('Invalid phone number');
          } else if (e.code == 'too-many-requests') {
            print('Too many attempts');
          } else {
            print('Verification failed: $e');
          }
        },
        codeSent: (String verificationId, int? resendToken) {
          _verificationId = verificationId;
          _resendToken = resendToken;
          print('SMS sent. Waiting for code...');
        },
        codeAutoRetrievalTimeout: (String verificationId) {
          _verificationId = verificationId;
          print('Auto-retrieve timeout');
        },
      );
    } catch (e) {
      print('Error sending phone code: $e');
    }
  }
  
  Future<void> verifyPhoneCode(String code) async {
    try {
      final credential = PhoneAuthProvider.credential(
        verificationId: _verificationId!,
        smsCode: code,
      );
      
      await _signInWithCredential(credential);
    } catch (e) {
      print('Verification failed: $e');
    }
  }
  
  Future<void> _signInWithCredential(PhoneAuthCredential credential) async {
    try {
      final user = await _auth.signInWithCredential(credential);
      print('Signed in: ${user.user?.phoneNumber}');
    } catch (e) {
      print('Sign-in failed: $e');
    }
  }
  
  // Resend code
  Future<void> resendPhoneCode() async {
    if (_resendToken == null) return;
    
    try {
      await _auth.verifyPhoneNumber(
        phoneNumber: '', // Need to store original phone number
        forceResendingToken: _resendToken,
        verificationCompleted: (_) {},
        verificationFailed: (e) => print('Resend failed: $e'),
        codeSent: (verificationId, resendToken) {
          _verificationId = verificationId;
          _resendToken = resendToken;
        },
        codeAutoRetrievalTimeout: (_) {},
      );
    } catch (e) {
      print('Error resending code: $e');
    }
  }
}
```

## Common Issues

| Issue | Cause | Fix |
|---|---|---|
| "Invalid phone number" | Format incorrect | Use format "+1 555-123-4567" (with country code) |
| "Too many attempts" | Brute-force protection | Show cooldown timer (usually 5 minutes) |
| "SMS not received" | Network issue or carrier block | Offer phone call alternative or resend |
| "Quota exceeded" | Firebase SMS quota hit | Upgrade billing or wait for quota reset |
| reCAPTCHA fails (Web) | Invalid domain | Ensure domain in Firebase Console authorized |
