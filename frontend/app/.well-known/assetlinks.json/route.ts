import { NextResponse } from "next/server";

/**
 * Android App Links verification for the Play Store shell.
 *
 * `AndroidManifest.xml` declares `android:autoVerify="true"` for
 * harindrasah.com.np, so Android fetches exactly this URL when the app is
 * installed. Until this route existed the path was an empty directory and 404'd,
 * which means NO https link ever opened the app: every shared
 * /class-11-notes/…, /ai/…, /lab/… URL opened the browser instead of the
 * installed app. That is the whole deep-link design, silently dead.
 *
 * Certificates (SHA-256):
 *  - 5B:F3:92…  upload key — verified with keytool against
 *               android-native/upload-keystore.jks (alias ravikisan-upload).
 *  - C4:7B:ED…  debug keystore (~/.android/debug.keystore) so deep links can be
 *               tested on a debug build before a release exists.
 *  - remaining   Play App Signing / historical keys. Google re-signs the uploaded
 *               bundle, so the Play App Signing fingerprint MUST stay in this
 *               list or installs from Play fail verification. Values come from
 *               Play Console → Setup → App integrity.
 */
const PACKAGE_NAME = "com.ravikisan.platform";

const SHA256_CERT_FINGERPRINTS = [
  // Upload key (verified locally against android-native/upload-keystore.jks).
  "5B:F3:92:1C:D9:9D:C1:E7:EB:31:CD:CB:26:92:38:57:F6:67:33:EA:60:9C:29:D7:47:E1:A7:ED:85:C5:E3:90",
  // Debug keystore — local deep-link testing only.
  "C4:7B:ED:4E:1C:09:02:64:8B:A2:D2:91:BC:F2:5A:92:2A:23:EA:88:23:BC:B5:50:92:1D:5C:77:B5:5E:46:D3",
  // Play App Signing + previously registered certificates.
  "85:1C:CF:EE:75:B9:B6:83:78:10:67:3F:9F:59:0D:AD:B5:FA:CC:1E:67:EA:2F:43:8A:24:CD:8B:8C:02:C4:52",
  "71:44:C2:80:7A:97:D3:3B:1B:A7:E6:AE:17:AD:4D:0F:85:17:82:03:96:47:2C:42:47:65:23:BA:9F:E7:0D:2D",
  "D0:D7:3F:3A:19:CB:17:80:89:95:D9:81:25:73:5E:92:6F:73:4A:22:5B:31:A3:4A:53:6D:C2:30:C0:B2:66:AE",
  "9D:FE:46:80:4D:11:F9:6C:52:15:E1:63:AC:06:3D:E3:9A:54:B0:22:94:07:9E:C0:3F:FB:3E:4A:44:1A:01:69",
];

export function GET() {
  return NextResponse.json(
    [
      {
        relation: [
          "delegate_permission/common.handle_all_urls",
          "delegate_permission/common.get_login_creds",
        ],
        target: {
          namespace: "android_app",
          package_name: PACKAGE_NAME,
          sha256_cert_fingerprints: SHA256_CERT_FINGERPRINTS,
        },
      },
    ],
    {
      status: 200,
      headers: {
        // Store reviewers and Play's verifier both re-fetch this; keep it brief.
        "Cache-Control": "public, max-age=3600",
      },
    },
  );
}
