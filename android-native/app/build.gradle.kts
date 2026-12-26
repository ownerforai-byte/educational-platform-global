import java.util.Properties

/*
 * android-native :app — Kotlin + Jetpack Compose single-activity host.
 *
 * Uses the production applicationId with a monotonic versionCode; the Compose
 * namespace remains separate from the legacy TWA source tree.
 */

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
    id("org.jetbrains.kotlin.plugin.serialization")
    id("com.google.devtools.ksp")
    id("com.google.dagger.hilt.android")
    // Applied only when a real google-services.json is present (same pattern as legacy).
    // Generate via: firebase apps:sdkconfig ANDROID <appId> > app/google-services.json
}

val googleServicesJson = file("google-services.json")
if (googleServicesJson.exists()) {
    apply(plugin = "com.google.gms.google-services")
    apply(plugin = "com.google.firebase.crashlytics")
} else {
    logger.warn("app/google-services.json missing — FCM/config disabled until generated via Firebase CLI.")
}

/**
 * Website origin the embedded WebView loads.
 *
 * Production builds always use the live site. A DEBUG build can point at the local
 * Next.js dev server so website edits show up in the app without a deploy:
 *
 *   1. add  rn.webRoot=http://10.0.2.2:5173   (emulator)  to android-native/local.properties
 *      or  rn.webRoot=http://192.168.1.20:5173  (real device on the same Wi-Fi)
 *   2. npm run dev:frontend:lan
 *   3. ./gradlew :app:assembleDebug
 *
 * Omitting rn.webRoot leaves the debug build on production too.
 */
val prodWebRoot = "https://harindrasah.com.np"
val devWebRoot: String? = run {
    val propsFile = rootProject.file("local.properties")
    val fromFile = if (propsFile.exists()) {
        Properties().apply { propsFile.inputStream().use { load(it) } }.getProperty("rn.webRoot")
    } else {
        null
    }
    (fromFile ?: project.findProperty("rn.webRoot") as String?)
        ?.trim()
        ?.takeIf { it.isNotEmpty() }
        ?: "http://localhost:5173"
}

val notesCdnBaseUrl: String = run {
    val propsFile = rootProject.file("local.properties")
    val fromFile = if (propsFile.exists()) {
        Properties().apply { propsFile.inputStream().use { load(it) } }.getProperty("rn.notesCdnBaseUrl")
    } else {
        null
    }
    (fromFile ?: System.getenv("NOTES_CDN_BASE_URL"))
        ?.trim()
        ?.trimEnd('/')
        ?.takeIf { it.isNotEmpty() }
        ?: "https://notes.harindrasah.com.np"
}

// Mirror published UI assets only. Study notes, PDFs, materials, resources,
// and note images are delivered via Cloudflare R2 + CDN (NOTES_CDN_BASE_URL).
val bundledLibrary = tasks.register<Sync>("bundleLocalStudyLibrary") {
    into(layout.buildDirectory.dir("generated/studyAssets"))
    from(rootProject.file("../frontend/public")) {
        include("avatars/**", "brand/**", "community/**", "css/**")
        exclude("**/*.md", "**/*.csv")
        into("site")
    }
    from(rootProject.file("../content/practice/exams")) {
        include("*.json")
        exclude("manifest.json")
        into("mobile/practice/exams")
    }
}
tasks.named("preBuild").configure { dependsOn(bundledLibrary) }

android {
    sourceSets.getByName("main").assets.srcDir(layout.buildDirectory.dir("generated/studyAssets"))
    namespace = "com.ravikisan.platform.compose"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.ravikisan.platform"
        minSdk = 24
        targetSdk = 36
        versionCode = 91
        versionName = "1.0.032"
        buildConfigField("String", "API_BASE", "\"https://harindrasah.com.np\"")
        buildConfigField("String", "NOTES_CDN_BASE_URL", "\"$notesCdnBaseUrl\"")
        resourceConfigurations += listOf("en", "ne")
    }

    val keyPropsFile = rootProject.file("key.properties")
    if (keyPropsFile.exists()) {
        val kp = Properties().apply { keyPropsFile.inputStream().use { load(it) } }
        signingConfigs {
            create("release") {
                storeFile = rootProject.file(kp.getProperty("storeFile"))
                storePassword = kp.getProperty("storePassword")
                keyAlias = kp.getProperty("keyAlias")
                keyPassword = kp.getProperty("keyPassword")
            }
        }
    } else {
        logger.warn("key.properties missing — release bundle will be unsigned until configured.")
    }

    buildTypes {
        debug {
            val localProps = Properties().apply {
                val f = rootProject.file("local.properties")
                if (f.exists()) f.inputStream().use { load(it) }
            }
            val fpnvTestToken = localProps.getProperty("FPNV_TEST_TOKEN")
                ?: System.getenv("FPNV_TEST_TOKEN")
                ?: ""
            buildConfigField("String", "FPNV_TEST_TOKEN", "\"$fpnvTestToken\"")
            // Optional debug-only chat bridge (local.properties rn.aiChatFallback
            // or env RN_AI_CHAT_FALLBACK): when the production /api/ai endpoint
            // still rejects the account's tier, Verner chat retries the stream
            // against this base URL. Empty in normal builds.
            val aiChatFallback = (localProps.getProperty("rn.aiChatFallback")
                ?: System.getenv("RN_AI_CHAT_FALLBACK")
                ?: "").trim().trimEnd('/')
            buildConfigField("String", "AI_CHAT_FALLBACK_BASE", "\"$aiChatFallback\"")
            buildConfigField("String", "WEB_ROOT", "\"${devWebRoot ?: prodWebRoot}\"")
            buildConfigField("boolean", "WEB_LIVE_RELOAD", "${devWebRoot != null}")
            // AdMob: real production ad units on debug builds as well (owner request).
            buildConfigField("String", "BANNER_AD_UNIT_ID", "\"ca-app-pub-7796341640674810/7105807583\"")
            buildConfigField("String", "REWARDED_AD_UNIT_ID", "\"ca-app-pub-7796341640674810/5253949103\"")
            buildConfigField("String", "REWARDED_INTERSTITIAL_AD_UNIT_ID", "\"ca-app-pub-7796341640674810/1398464579\"")
            buildConfigField("String", "APP_OPEN_AD_UNIT_ID", "\"ca-app-pub-7796341640674810/3946725963\"")
        }
        release {
            buildConfigField("String", "FPNV_TEST_TOKEN", "\"\"")
            buildConfigField("String", "AI_CHAT_FALLBACK_BASE", "\"\"")
            buildConfigField("String", "WEB_ROOT", "\"$prodWebRoot\"")
            buildConfigField("boolean", "WEB_LIVE_RELOAD", "false")
            buildConfigField("String", "BANNER_AD_UNIT_ID", "\"ca-app-pub-7796341640674810/7105807583\"")
            buildConfigField("String", "REWARDED_AD_UNIT_ID", "\"ca-app-pub-7796341640674810/5253949103\"")
            buildConfigField("String", "REWARDED_INTERSTITIAL_AD_UNIT_ID", "\"ca-app-pub-7796341640674810/1398464579\"")
            buildConfigField("String", "APP_OPEN_AD_UNIT_ID", "\"ca-app-pub-7796341640674810/3946725963\"")
            signingConfigs.findByName("release")?.let { signingConfig = it }
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
        }
    }

    buildFeatures {
        compose = true
        buildConfig = true
    }

    compileOptions {
        isCoreLibraryDesugaringEnabled = true
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    packaging {
        resources.excludes += "/META-INF/{AL2.0,LGPL2.1}"
    }

    // PR CI (.github/workflows/android-native.yml) already runs `lintDebug`.
    // Skipping lintVitalAnalyzeRelease avoids running UAST lint concurrently
    // with R8 minification during release AAB/APK builds (prevents OOM).
    lint {
        checkReleaseBuilds = false
    }
}

dependencies {
    coreLibraryDesugaring("com.android.tools:desugar_jdk_libs:2.1.4")
    val composeBom = platform("androidx.compose:compose-bom:2025.01.00")
    implementation(composeBom)

    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.activity:activity-compose:1.9.3")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.7")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.8.7")

    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-tooling-preview")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-extended")
    implementation("androidx.navigation:navigation-compose:2.8.5")
    implementation("io.coil-kt:coil-compose:2.7.0")
    implementation("io.coil-kt:coil-svg:2.7.0")
    implementation("ru.noties:jlatexmath-android:0.2.0")

    // DI (plan §4 stack default)
    implementation("com.google.dagger:hilt-android:2.57.1")
    ksp("com.google.dagger:hilt-android-compiler:2.57.1")
    implementation("androidx.hilt:hilt-navigation-compose:1.2.0")

    // Agent 3 data layer (integration batch A — Supervisor §7 / STATUS §8)
    implementation("com.squareup.okhttp3:okhttp:4.12.0")
    implementation("com.squareup.okhttp3:logging-interceptor:4.12.0")
    implementation("com.squareup.retrofit2:retrofit:2.11.0")
    implementation("com.squareup.retrofit2:converter-kotlinx-serialization:2.11.0")
    implementation("org.jetbrains.kotlinx:kotlinx-serialization-json:1.7.3")
    implementation("androidx.room:room-runtime:2.7.1")
    implementation("androidx.room:room-ktx:2.7.1")
    ksp("androidx.room:room-compiler:2.7.1")
    implementation("androidx.work:work-runtime-ktx:2.10.0")
    implementation("androidx.hilt:hilt-work:1.2.0")
    ksp("androidx.hilt:hilt-compiler:1.2.0")
    implementation("androidx.lifecycle:lifecycle-runtime-compose:2.8.7")
    implementation(platform("com.google.firebase:firebase-bom:33.7.0"))
    implementation("com.google.firebase:firebase-messaging")
    implementation("com.google.firebase:firebase-auth")
    implementation("com.google.firebase:firebase-firestore")
    implementation("com.google.firebase:firebase-appcheck-playintegrity")
    debugImplementation("com.google.firebase:firebase-appcheck-debug")
    implementation("com.google.firebase:firebase-crashlytics")
    implementation("com.google.firebase:firebase-analytics")
    // NOTE (Agent 5 security review): BOM 35.2.0 + firebase-pnv from a later
    // session were REVERTED. firebase-pnv is not a published Google artifact
    // (supply-chain risk); BOM 35.2.0 pulls firebase-auth 25.0.0 compiled with
    // Kotlin 2.4 metadata, incompatible with this project's Kotlin 2.1.0.
    // firebase-perf removed too — unused telemetry SDK; re-add with the perf
    // plugin when performance monitoring is actually wired.
    implementation("com.google.android.gms:play-services-auth:21.3.0")
    implementation("androidx.credentials:credentials:1.5.0")
    implementation("androidx.credentials:credentials-play-services-auth:1.5.0")
    implementation("com.google.android.libraries.identity.googleid:googleid:1.1.1")
    implementation("androidx.browser:browser:1.8.0")
    // AdMob banner (docked above the bottom bar).
    implementation("com.google.android.gms:play-services-ads:23.6.0")

    debugImplementation("androidx.compose.ui:ui-tooling")
    debugImplementation("androidx.compose.ui:ui-test-manifest")

    testImplementation("junit:junit:4.13.2")
    testImplementation("org.jetbrains.kotlinx:kotlinx-coroutines-test:1.9.0")
    androidTestImplementation(composeBom)
    androidTestImplementation("androidx.compose.ui:ui-test-junit4")
    androidTestImplementation("androidx.test.ext:junit:1.2.1")
    androidTestImplementation("androidx.test.espresso:espresso-core:3.6.1")
}
