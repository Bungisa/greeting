# Elimika Online — Android Capacitor + Google AdMob Build Guide

Your project is pre-configured with **Capacitor** (`online.elimika.ap`) and **`@capacitor-community/admob`**, loading **`https://elimika.online`** in fullscreen (zero Chrome address bar) while serving **Google AdMob** natively on Android and **Google AdSense** only in web browsers.

*(To keep GitHub uploads small and fast, the generated `android/` folder is excluded from Git and created automatically on your PC in one command.)*

---

## 1. Prerequisites on Your PC
- **Node.js 20+**
- **Android Studio** (with Android SDK 34/35 installed)
- Your **Google Play Upload Keystore** (the `.keystore` / `.jks` file from PWABuilder for `online.elimika.ap`)

---

## 2. Generate & Open the Android Project (One Command!)
From the project folder on your PC:

```bash
npm install
npm run android:setup
npm run cap:open:android
```

`npm run android:setup` automatically creates the `android/` project, replaces the default Capacitor app icon & splash screen with the official **Elimika Online** adaptive icon and splash screen, wires `@capacitor-community/admob`, adds the `APPLICATION_ID` meta-data tag + `AD_ID` permission to `AndroidManifest.xml`, adds `admob_app_id` to `strings.xml`, and enables **R8 DEX code optimization & obfuscation** (`minifyEnabled true`, `shrinkResources true`, `proguard-android-optimize.txt`, and `proguard-rules.pro`) so Google Play Console's DEX Obfuscation check passes well above 25%.

---

## 3. Paste Your Real AdMob App ID (One Line!)
Open `android/app/src/main/res/values/strings.xml` and replace the Google Test App ID with your real Android App ID from **AdMob → Apps → Elimika Online → App settings**:

```xml
<string name="admob_app_id">ca-app-pub-7814843623545511~YOUR_APP_ID_SUFFIX</string>
```

---

## 4. Bump `versionCode` for Google Play
Open `android/app/build.gradle` and set `versionCode` to a number **higher** than your current PWABuilder version on Google Play (e.g., if Play Console shows `versionCode 5`, change it to `versionCode 6` and `versionName "2.0.0"`).

Confirm your `release` block in `android/app/build.gradle` has R8 enabled (already patched automatically by `npm run android:setup`):

```groovy
buildTypes {
    release {
        minifyEnabled true
        shrinkResources true
        proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
    }
}
```

---

## 5. Paste Your Ad Unit IDs in Elimika Admin
1. Open `https://elimika.online` and unlock your Admin **Google Ads** tab.
2. Paste your **Android AdMob App ID**, **Banner Ad Unit ID**, and **Interstitial Ad Unit ID**.
3. Keep **Google Test Ads Mode ON** while testing on your own phone, then turn it **OFF** and click **Save AdMob Config & Update `/app-ads.txt`** right before releasing to Google Play.

---

## 6. Build & Upload Your Signed `.aab`
In **Android Studio**:
1. Test first on your Android phone (**Run ▶**) — verify zero Chrome bar and Google Test Ads appearing cleanly at the bottom.
2. When ready to publish: **Build → Generate Signed App Bundle / APK → Android App Bundle (`.aab`)** and choose the **`release`** build variant (Android Studio automatically includes the R8 `mapping.txt` deobfuscation file inside the `.aab`).
3. Sign with your existing **PWABuilder keystore** so Google Play accepts it as an update to `online.elimika.ap`.
4. Upload the new `.aab` to **Google Play Console → Production → Create new release** — this resolves the **DEX code optimization / Obfuscation (0%)** warning.
5. In **Google Play Console → App content → Advertising ID**, select **Yes (Advertising or marketing)**.
