import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const androidDir = path.join(rootDir, 'android');
const manifestPath = path.join(androidDir, 'app', 'src', 'main', 'AndroidManifest.xml');
const stringsPath = path.join(androidDir, 'app', 'src', 'main', 'res', 'values', 'strings.xml');
const appBuildGradlePath = path.join(androidDir, 'app', 'build.gradle');
const proguardRulesPath = path.join(androidDir, 'app', 'proguard-rules.pro');
const gradlePropsPath = path.join(androidDir, 'gradle.properties');

const APP_ID_REGEX = /^ca-app-pub-\d{16}~\d{10}$/;
const envAppId = (process.env.ADMOB_ANDROID_APP_ID || '').trim();
const admobAppId = APP_ID_REGEX.test(envAppId)
  ? envAppId
  : 'ca-app-pub-3940256099942544~3347511713';

function run(cmd) {
  console.log(`\n> ${cmd}`);
  execSync(cmd, { stdio: 'inherit', cwd: rootDir });
}

if (!fs.existsSync(path.join(rootDir, 'dist'))) {
  run('npm run build');
}

const rootBuildGradlePath = path.join(androidDir, 'build.gradle');
const wrapperPropsPath = path.join(androidDir, 'gradle', 'wrapper', 'gradle-wrapper.properties');

if (!fs.existsSync(androidDir) || !fs.existsSync(rootBuildGradlePath)) {
  if (fs.existsSync(androidDir)) {
    console.log('⚠️ Found incomplete android/ directory (missing root build.gradle). Recreating clean Capacitor Android project...');
    fs.rmSync(androidDir, { recursive: true, force: true });
  }
  run('npx cap add android');
}

if (!fs.existsSync(wrapperPropsPath)) {
  fs.mkdirSync(path.dirname(wrapperPropsPath), { recursive: true });
  fs.writeFileSync(
    wrapperPropsPath,
    [
      'distributionBase=GRADLE_USER_HOME',
      'distributionPath=wrapper/dists',
      'distributionUrl=https\\://services.gradle.org/distributions/gradle-8.14.3-all.zip',
      'networkTimeout=10000',
      'validateDistributionUrl=true',
      'zipStoreBase=GRADLE_USER_HOME',
      'zipStorePath=wrapper/dists',
      '',
    ].join('\n'),
    'utf-8'
  );
  console.log('✓ Restored android/gradle/wrapper/gradle-wrapper.properties.');
}

if (fs.existsSync(manifestPath)) {
  let manifest = fs.readFileSync(manifestPath, 'utf-8');
  if (!manifest.includes('com.google.android.gms.ads.APPLICATION_ID')) {
    manifest = manifest.replace(
      '</application>',
      `        <!-- Google AdMob App ID (edit @string/admob_app_id in res/values/strings.xml before Play Store release) -->\n        <meta-data\n            android:name="com.google.android.gms.ads.APPLICATION_ID"\n            android:value="@string/admob_app_id" />\n    </application>`
    );
  }
  if (!manifest.includes('com.google.android.gms.permission.AD_ID')) {
    manifest = manifest.replace(
      '</manifest>',
      `    <uses-permission android:name="com.google.android.gms.permission.AD_ID" />\n</manifest>`
    );
  }
  if (!manifest.includes('android.permission.WRITE_EXTERNAL_STORAGE')) {
    manifest = manifest.replace(
      '</manifest>',
      `    <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" android:maxSdkVersion="28" />\n</manifest>`
    );
  }
  fs.writeFileSync(manifestPath, manifest, 'utf-8');
  console.log('✓ Patched AndroidManifest.xml with Google AdMob meta-data, AD_ID & legacy Downloads permission.');
}

// Patch MainActivity.java to register native ElimikaFileSaver JS bridge & WebView DownloadListener
const mainActivityPath = path.join(
  androidDir,
  'app',
  'src',
  'main',
  'java',
  'online',
  'elimika',
  'ap',
  'MainActivity.java'
);
if (fs.existsSync(mainActivityPath)) {
  const mainActivitySource = `package online.elimika.ap;

import android.app.DownloadManager;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.CookieManager;
import android.webkit.DownloadListener;
import android.webkit.JavascriptInterface;
import android.webkit.URLUtil;
import android.webkit.WebView;
import android.widget.Toast;

import com.getcapacitor.BridgeActivity;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        attachDownloadBridge();
    }

    @Override
    public void onStart() {
        super.onStart();
        attachDownloadBridge();
    }

    private void attachDownloadBridge() {
        if (this.bridge == null || this.bridge.getWebView() == null) {
            return;
        }
        WebView webView = this.bridge.getWebView();
        webView.addJavascriptInterface(new ElimikaFileSaverBridge(this), "ElimikaFileSaver");
        webView.setDownloadListener(new DownloadListener() {
            @Override
            public void onDownloadStart(
                String url,
                String userAgent,
                String contentDisposition,
                String mimetype,
                long contentLength
            ) {
                if (url == null || (!url.startsWith("http://") && !url.startsWith("https://"))) {
                    return;
                }
                try {
                    String fileName = URLUtil.guessFileName(url, contentDisposition, mimetype);
                    DownloadManager.Request request = new DownloadManager.Request(Uri.parse(url));
                    request.setMimeType(mimetype);
                    String cookies = CookieManager.getInstance().getCookie(url);
                    if (cookies != null) {
                        request.addRequestHeader("cookie", cookies);
                    }
                    request.addRequestHeader("User-Agent", userAgent);
                    request.setTitle(fileName);
                    request.setDescription("Downloading from Elimika Tanzania...");
                    request.allowScanningByMediaScanner();
                    request.setNotificationVisibility(
                        DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED
                    );
                    request.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, fileName);

                    DownloadManager dm = (DownloadManager) getSystemService(Context.DOWNLOAD_SERVICE);
                    if (dm != null) {
                        dm.enqueue(request);
                        runOnUiThread(() ->
                            Toast.makeText(MainActivity.this, "Downloading " + fileName, Toast.LENGTH_SHORT).show()
                        );
                    }
                } catch (Exception e) {
                    runOnUiThread(() ->
                        Toast.makeText(MainActivity.this, "Download failed: " + e.getMessage(), Toast.LENGTH_LONG).show()
                    );
                }
            }
        });
    }

    private class ElimikaFileSaverBridge {
        private final Context context;

        ElimikaFileSaverBridge(Context context) {
            this.context = context;
        }

        @JavascriptInterface
        public boolean saveBase64File(String rawFilename, String mimeType, String base64Data) {
            try {
                if (base64Data == null || base64Data.isEmpty()) {
                    return false;
                }
                String safeName = (rawFilename == null || rawFilename.trim().isEmpty())
                    ? "Elimika_Document.pdf"
                    : rawFilename.replaceAll("[^a-zA-Z0-9._\\\\- ]", "_");
                byte[] fileBytes = Base64.decode(base64Data, Base64.DEFAULT);

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    ContentValues values = new ContentValues();
                    values.put(MediaStore.Downloads.DISPLAY_NAME, safeName);
                    values.put(MediaStore.Downloads.MIME_TYPE, mimeType != null ? mimeType : "application/octet-stream");
                    values.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                    values.put(MediaStore.Downloads.IS_PENDING, 1);

                    ContentResolver resolver = context.getContentResolver();
                    Uri uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                    if (uri == null) {
                        return false;
                    }
                    try (OutputStream out = resolver.openOutputStream(uri)) {
                        if (out == null) {
                            return false;
                        }
                        out.write(fileBytes);
                        out.flush();
                    }
                    values.clear();
                    values.put(MediaStore.Downloads.IS_PENDING, 0);
                    resolver.update(uri, values, null, null);
                } else {
                    File downloadsDir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
                    if (!downloadsDir.exists()) {
                        downloadsDir.mkdirs();
                    }
                    File target = new File(downloadsDir, safeName);
                    try (FileOutputStream fos = new FileOutputStream(target)) {
                        fos.write(fileBytes);
                        fos.flush();
                    }
                    MediaScannerConnection.scanFile(
                        context,
                        new String[]{target.getAbsolutePath()},
                        new String[]{mimeType},
                        null
                    );
                }

                runOnUiThread(() ->
                    Toast.makeText(MainActivity.this, "Saved to Downloads: " + safeName, Toast.LENGTH_LONG).show()
                );
                return true;
            } catch (Exception e) {
                runOnUiThread(() ->
                    Toast.makeText(MainActivity.this, "Could not save file: " + e.getMessage(), Toast.LENGTH_LONG).show()
                );
                return false;
            }
        }
    }
}
`;
  fs.writeFileSync(mainActivityPath, mainActivitySource, 'utf-8');
  console.log('✓ Patched MainActivity.java with native ElimikaFileSaver bridge & WebView DownloadListener.');
}

if (fs.existsSync(stringsPath)) {
  let stringsXml = fs.readFileSync(stringsPath, 'utf-8');
  if (!stringsXml.includes('name="admob_app_id"')) {
    stringsXml = stringsXml.replace(
      '</resources>',
      `    <!-- Replace with your real AdMob App ID (ca-app-pub-7814843623545511~XXXXXXXXXX) before Play Store release -->\n    <string name="admob_app_id">${admobAppId}</string>\n</resources>`
    );
    fs.writeFileSync(stringsPath, stringsXml, 'utf-8');
    console.log(`✓ Added admob_app_id (${admobAppId}) to strings.xml.`);
  }
}

// Enable R8 DEX shrinking, optimization & obfuscation for Google Play Console compliance (>25% obfuscation)
if (fs.existsSync(appBuildGradlePath)) {
  let buildGradle = fs.readFileSync(appBuildGradlePath, 'utf-8');
  buildGradle = buildGradle.replace(/minifyEnabled\s+false/g, 'minifyEnabled true');
  if (!buildGradle.includes('shrinkResources')) {
    buildGradle = buildGradle.replace(
      /minifyEnabled\s+true/,
      'minifyEnabled true\n            shrinkResources true'
    );
  }
  buildGradle = buildGradle.replace(
    /getDefaultProguardFile\(['"]proguard-android\.txt['"]\)/g,
    "getDefaultProguardFile('proguard-android-optimize.txt')"
  );
  fs.writeFileSync(appBuildGradlePath, buildGradle, 'utf-8');
  console.log('✓ Enabled R8 minifyEnabled, shrinkResources & proguard-android-optimize.txt in android/app/build.gradle.');
}

if (fs.existsSync(proguardRulesPath)) {
  const r8Rules = `# Elimika Tanzania — R8 DEX Optimization & Obfuscation Rules (Google Play compliant)
# Keep only reflection entry points required by Capacitor & WebView JS bridge so R8 obfuscates the rest.

-keepattributes *Annotation*,Signature,InnerClasses,EnclosingMethod

# Keep Android app entry Activity
-keep public class online.elimika.ap.MainActivity { *; }

# Keep Capacitor plugin classes and @PluginMethod / @JavascriptInterface methods
-keep @com.getcapacitor.annotation.CapacitorPlugin class * {
    public <init>(...);
    @com.getcapacitor.PluginMethod <methods>;
}
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
-keep class com.getcapacitor.BridgeActivity { *; }
-keep class com.getcapacitor.Plugin { *; }
-keep class com.getcapacitor.community.admob.AdMob {
    public <init>(...);
    @com.getcapacitor.PluginMethod <methods>;
}

# Repackage obfuscated classes cleanly for stronger DEX optimization
-repackageclasses 'o'
-allowaccessmodification
`;
  fs.writeFileSync(proguardRulesPath, r8Rules, 'utf-8');
  console.log('✓ Updated android/app/proguard-rules.pro with R8 DEX obfuscation & Capacitor keep rules.');
}

// Redirect Gradle build outputs outside OneDrive (into Windows Local Temp) so OneDrive never locks build directories
if (fs.existsSync(rootBuildGradlePath)) {
  let rootGradle = fs.readFileSync(rootBuildGradlePath, 'utf-8');
  if (!rootGradle.includes('elimika-android-build')) {
    rootGradle = rootGradle.replace(
      /allprojects\s*\{/,
      'allprojects {\n    layout.buildDirectory.set(new File(System.getProperty("java.io.tmpdir"), "elimika-android-build/" + project.name))'
    );
    fs.writeFileSync(rootBuildGradlePath, rootGradle, 'utf-8');
    console.log('✓ Redirected Gradle build directories outside OneDrive in android/build.gradle.');
  }
}

if (fs.existsSync(gradlePropsPath)) {
  let props = fs.readFileSync(gradlePropsPath, 'utf-8');
  if (/android\.enableR8\.fullMode\s*=\s*false/.test(props)) {
    props = props.replace(/android\.enableR8\.fullMode\s*=\s*false/g, 'android.enableR8.fullMode=true');
  } else if (!props.includes('android.enableR8.fullMode')) {
    props = `${props.trimEnd()}\nandroid.enableR8.fullMode=true\n`;
  }
  if (!props.includes('org.gradle.vfs.watch')) {
    props = `${props.trimEnd()}\norg.gradle.vfs.watch=false\n`;
  }
  fs.writeFileSync(gradlePropsPath, props, 'utf-8');
  console.log('✓ Verified android.enableR8.fullMode=true & org.gradle.vfs.watch=false in android/gradle.properties.');
}

run('npx cap sync android');
console.log('\n✅ Android Capacitor + AdMob + R8 DEX Obfuscation project is ready! Run: npm run cap:open:android');
