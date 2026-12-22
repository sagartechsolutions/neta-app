import java.util.Properties

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val site = providers.gradleProperty("netaSite").get().trimEnd('/')
// The signing key is never in the repository: android/keystore.properties names it (see android/README.md).
val key = rootProject.file("keystore.properties").takeIf { it.exists() }?.let { f -> Properties().apply { f.inputStream().use { load(it) } } }

android {
    namespace = "com.sagartechsolutions.neta"
    compileSdk = 36

    defaultConfig {
        applicationId = "in.sagartechsolutions.neta"
        minSdk = 26
        targetSdk = 36
        versionCode = 4
        versionName = "1.0.3"
        buildConfigField("String", "SITE", "\"$site\"")
        manifestPlaceholders["siteHost"] = uri(site).host
        androidResources { localeFilters += listOf("en", "mr", "hi") }
    }

    signingConfigs {
        if (key != null) create("release") {
            storeFile = file(key.getProperty("storeFile"))
            storePassword = key.getProperty("storePassword")
            keyAlias = key.getProperty("keyAlias")
            keyPassword = key.getProperty("keyPassword")
        }
    }

    // direct: the .apk given to people. play: the same app for the Play Store, but Neta App's own plan is not shown or sold in it
    // (Google asks for its own billing when an app sells a software subscription), and Razorpay is not in it.
    flavorDimensions += "channel"
    productFlavors {
        create("direct") { dimension = "channel"; buildConfigField("boolean", "PLAN_IN_APP", "true"); proguardFile("proguard-razorpay.pro") }
        create("play") { dimension = "channel"; buildConfigField("boolean", "PLAN_IN_APP", "false") }
    }

    buildTypes {
        // Can sit next to the real app on one phone, and may open a test copy of the website on this computer (http).
        debug {
            applicationIdSuffix = ".test"
            manifestPlaceholders["cleartext"] = "true"
        }
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            signingConfig = signingConfigs.findByName("release")
            manifestPlaceholders["cleartext"] = "false"
        }
    }

    buildFeatures { buildConfig = true }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
    lint { warningsAsErrors = false; abortOnError = true }
    testOptions { unitTests.isIncludeAndroidResources = true }
}

kotlin { compilerOptions { jvmTarget.set(org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17) } }

dependencies {
    implementation("androidx.appcompat:appcompat:1.7.1")
    implementation("androidx.activity:activity-ktx:1.11.0")
    implementation("androidx.core:core-ktx:1.17.0")
    implementation("androidx.webkit:webkit:1.14.0")
    implementation("androidx.browser:browser:1.9.0")
    implementation("androidx.biometric:biometric:1.1.0")
    implementation("androidx.work:work-runtime-ktx:2.10.5")
    "directImplementation"("com.razorpay:checkout:1.6.40")
    testImplementation("junit:junit:4.13.2")
    testImplementation("org.robolectric:robolectric:4.16")
    testImplementation("androidx.test:core-ktx:1.7.0")
    testImplementation("androidx.work:work-testing:2.10.5")
}
