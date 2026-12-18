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

// Patch MainActivity.java & create Capacitor plugin ElimikaFileSaverPlugin.java for reliable Android Downloads saving
const javaPackageDir = path.join(
  androidDir,
  'app',
  'src',
  'main',
  'java',
  'online',
  'elimika',
  'ap'
);
const fileSaverPluginPath = path.join(javaPackageDir, 'ElimikaFileSaverPlugin.java');
const mainActivityPath = path.join(javaPackageDir, 'MainActivity.java');

if (fs.existsSync(javaPackageDir)) {
  const fileSaverPluginSource = `package online.elimika.ap;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.provider.MediaStore;
import android.util.Base64;
import android.widget.Toast;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;

@CapacitorPlugin(name = "ElimikaFileSaver")
public class ElimikaFileSaverPlugin extends Plugin {
    private static final int MAX_BASE64_LENGTH = 28 * 1024 * 1024; // ~20MB binary cap

    public static String sanitizeFilename(String rawFilename) {
        if (rawFilename == null || rawFilename.trim().isEmpty()) {
            return "Elimika_Document.pdf";
        }
        String baseName = rawFilename.replace("\\\\", "/");
        int lastSlash = baseName.lastIndexOf('/');
        if (lastSlash >= 0) {
            baseName = baseName.substring(lastSlash + 1);
        }
        String cleaned = baseName
            .replaceAll("[^a-zA-Z0-9._\\\\- ]", "_")
            .replaceAll("\\\\.{2,}", ".")
            .trim();
        if (cleaned.isEmpty() || cleaned.equals(".") || cleaned.equals("..")) {
            return "Elimika_Document.pdf";
        }
        return cleaned.length() > 140 ? cleaned.substring(0, 140) : cleaned;
    }

    public static String sanitizeMimeType(String rawMimeType) {
        if (rawMimeType == null) {
            return "application/octet-stream";
        }
        String lower = rawMimeType.trim().toLowerCase();
        if (
            lower.equals("application/pdf") ||
            lower.equals("application/msword") ||
            lower.equals("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
        ) {
            return lower;
        }
        return "application/octet-stream";
    }

    public static String saveFileToDownloads(
        Context context,
        String rawFilename,
        String rawMimeType,
        String base64Data
    ) throws Exception {
        if (context == null || base64Data == null || base64Data.isEmpty()) {
            throw new IllegalArgumentException("File content is empty");
        }
        if (base64Data.length() > MAX_BASE64_LENGTH) {
            throw new IllegalArgumentException("File exceeds maximum allowed download size");
        }

        String safeName = sanitizeFilename(rawFilename);
        String safeMime = sanitizeMimeType(rawMimeType);
        byte[] fileBytes = Base64.decode(base64Data, Base64.DEFAULT);
        if (fileBytes == null || fileBytes.length == 0) {
            throw new IllegalArgumentException("Decoded file content is empty");
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            ContentValues values = new ContentValues();
            values.put(MediaStore.Downloads.DISPLAY_NAME, safeName);
            values.put(MediaStore.Downloads.MIME_TYPE, safeMime);
            values.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
            values.put(MediaStore.Downloads.IS_PENDING, 1);

            ContentResolver resolver = context.getContentResolver();
            Uri uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
            if (uri == null) {
                throw new IllegalStateException("Could not create entry in Downloads");
            }
            try (OutputStream out = resolver.openOutputStream(uri)) {
                if (out == null) {
                    throw new IllegalStateException("Could not open Downloads output stream");
                }
                out.write(fileBytes);
                out.flush();
            } catch (Exception writeErr) {
                resolver.delete(uri, null, null);
                throw writeErr;
            }
            values.clear();
            values.put(MediaStore.Downloads.IS_PENDING, 0);
            resolver.update(uri, values, null, null);
        } else {
            File downloadsDir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
            if (!downloadsDir.exists() && !downloadsDir.mkdirs()) {
                throw new IllegalStateException("Could not create Downloads directory");
            }
            File target = new File(downloadsDir, safeName);
            try (FileOutputStream fos = new FileOutputStream(target)) {
                fos.write(fileBytes);
                fos.flush();
            }
            MediaScannerConnection.scanFile(
                context,
                new String[]{target.getAbsolutePath()},
                new String[]{safeMime},
                null
            );
        }

        new Handler(Looper.getMainLooper()).post(() ->
            Toast.makeText(context.getApplicationContext(), "Saved to Downloads: " + safeName, Toast.LENGTH_LONG).show()
        );
        return safeName;
    }

    @PluginMethod
    public void saveBase64File(PluginCall call) {
        String filename = call.getString("filename");
        String mimeType = call.getString("mimeType");
        String base64Data = call.getString("base64Data");
        try {
            String savedName = saveFileToDownloads(getContext(), filename, mimeType, base64Data);
            JSObject result = new JSObject();
            result.put("saved", true);
            result.put("filename", savedName);
            call.resolve(result);
        } catch (Exception e) {
            call.reject("Could not save file: " + e.getMessage(), e);
        }
    }
}
`;
  fs.writeFileSync(fileSaverPluginPath, fileSaverPluginSource, 'utf-8');
  console.log('✓ Created ElimikaFileSaverPlugin.java Capacitor native plugin.');
}

if (fs.existsSync(mainActivityPath)) {
  const mainActivitySource = `package online.elimika.ap;

import android.app.DownloadManager;
import android.content.Context;
import android.net.Uri;
import android.os.Bundle;
import android.os.Environment;
import android.webkit.CookieManager;
import android.webkit.DownloadListener;
import android.webkit.JavascriptInterface;
import android.webkit.URLUtil;
import android.webkit.WebView;
import android.widget.Toast;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private boolean downloadBridgeAttached = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // Register native Capacitor plugin BEFORE super.onCreate so it is available on initial page load
        registerPlugin(ElimikaFileSaverPlugin.class);
        super.onCreate(savedInstanceState);
        attachDownloadBridge();
    }

    @Override
    protected void load() {
        super.load();
        attachDownloadBridge();
    }

    @Override
    public void onStart() {
        super.onStart();
        attachDownloadBridge();
    }

    private void attachDownloadBridge() {
        if (downloadBridgeAttached || this.bridge == null || this.bridge.getWebView() == null) {
            return;
        }
        downloadBridgeAttached = true;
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
                    String guessed = URLUtil.guessFileName(url, contentDisposition, mimetype);
                    String fileName = ElimikaFileSaverPlugin.sanitizeFilename(guessed);
                    DownloadManager.Request request = new DownloadManager.Request(Uri.parse(url));
                    request.setMimeType(mimetype);
                    String cookies = CookieManager.getInstance().getCookie(url);
                    if (cookies != null) {
                        request.addRequestHeader("cookie", cookies);
                    }
                    if (userAgent != null) {
                        request.addRequestHeader("User-Agent", userAgent);
                    }
                    request.setTitle(fileName);
                    request.setDescription("Downloading from Elimika Online...");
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
                ElimikaFileSaverPlugin.saveFileToDownloads(context, rawFilename, mimeType, base64Data);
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
  console.log('✓ Patched MainActivity.java with ElimikaFileSaverPlugin registration, JS bridge & WebView DownloadListener.');
}

if (fs.existsSync(stringsPath)) {
  let stringsXml = fs.readFileSync(stringsPath, 'utf-8');
  stringsXml = stringsXml.replace(
    /<string name="app_name">[^<]*<\/string>/,
    '<string name="app_name">Elimika Online</string>'
  );
  stringsXml = stringsXml.replace(
    /<string name="title_activity_main">[^<]*<\/string>/,
    '<string name="title_activity_main">Elimika Online</string>'
  );
  if (!stringsXml.includes('name="admob_app_id"')) {
    stringsXml = stringsXml.replace(
      '</resources>',
      `    <!-- Replace with your real AdMob App ID (ca-app-pub-7814843623545511~XXXXXXXXXX) before Play Store release -->\n    <string name="admob_app_id">${admobAppId}</string>\n</resources>`
    );
  }
  fs.writeFileSync(stringsPath, stringsXml, 'utf-8');
  console.log(`✓ Updated strings.xml with app_name="Elimika Online" and admob_app_id (${admobAppId}).`);
}

// Replace default Capacitor launcher icons & splash screens with official Elimika Online branding
const androidResSrcDir = path.join(rootDir, 'resources', 'android', 'res');
const androidResDestDir = path.join(androidDir, 'app', 'src', 'main', 'res');

function copyDirRecursive(srcDir, destDir) {
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

if (fs.existsSync(androidResDestDir)) {
  // Remove Capacitor's default vector icons so Android 8+ always picks our Elimika drawables
  for (const relPath of [
    path.join('drawable-v24', 'ic_launcher_foreground.xml'),
    path.join('drawable', 'ic_launcher_background.xml'),
  ]) {
    const target = path.join(androidResDestDir, relPath);
    if (fs.existsSync(target)) {
      fs.rmSync(target, { force: true });
    }
  }

  // Remove Capacitor's default splash.png files across all drawable* folders so AAPT2 never conflicts with drawable/splash.xml
  for (const entry of fs.readdirSync(androidResDestDir, { withFileTypes: true })) {
    if (entry.isDirectory() && entry.name.startsWith('drawable')) {
      const legacySplash = path.join(androidResDestDir, entry.name, 'splash.png');
      if (fs.existsSync(legacySplash)) {
        fs.rmSync(legacySplash, { force: true });
      }
    }
  }

  // Overwrite ALL legacy Capacitor mipmap PNGs with official Elimika Online icons from public/
  const icon512 = path.join(rootDir, 'public', 'pwa-512x512.png');
  const icon192 = path.join(rootDir, 'public', 'pwa-192x192.png');
  const mipmapDensities = ['mipmap-mdpi', 'mipmap-hdpi', 'mipmap-xhdpi', 'mipmap-xxhdpi', 'mipmap-xxxhdpi'];
  if (fs.existsSync(icon512)) {
    for (const density of mipmapDensities) {
      const destMipmapDir = path.join(androidResDestDir, density);
      fs.mkdirSync(destMipmapDir, { recursive: true });
      const srcPng =
        (density === 'mipmap-mdpi' || density === 'mipmap-hdpi') && fs.existsSync(icon192)
          ? icon192
          : icon512;
      for (const fileName of ['ic_launcher.png', 'ic_launcher_round.png', 'ic_launcher_foreground.png']) {
        fs.copyFileSync(srcPng, path.join(destMipmapDir, fileName));
      }
    }
  }

  if (fs.existsSync(androidResSrcDir)) {
    copyDirRecursive(androidResSrcDir, androidResDestDir);
  }
  console.log('✓ Installed Elimika Online Android vector adaptive icons, mipmap PNGs & splash screen (zero Capacitor icons remaining).');
}

const stylesPath = path.join(androidResDestDir, 'values', 'styles.xml');
if (fs.existsSync(stylesPath)) {
  let stylesXml = fs.readFileSync(stylesPath, 'utf-8');
  const launchThemeBlock = [
    '<style name="AppTheme.NoActionBarLaunch" parent="Theme.SplashScreen">',
    '        <item name="android:background">@drawable/splash</item>',
    '        <item name="windowSplashScreenBackground">@color/ic_launcher_background</item>',
    '        <item name="windowSplashScreenAnimatedIcon">@drawable/ic_launcher_foreground</item>',
    '        <item name="postSplashScreenTheme">@style/AppTheme.NoActionBar</item>',
    '    </style>',
  ].join('\n');

  if (/<style\s+name="AppTheme\.NoActionBarLaunch"[\s\S]*?<\/style>/.test(stylesXml)) {
    stylesXml = stylesXml.replace(
      /<style\s+name="AppTheme\.NoActionBarLaunch"[\s\S]*?<\/style>/,
      launchThemeBlock
    );
    fs.writeFileSync(stylesPath, stylesXml, 'utf-8');
    console.log('✓ Updated values/styles.xml with Elimika Online splash screen theme.');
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
  const r8Rules = `# Elimika Online — R8 DEX Optimization & Obfuscation Rules (Google Play compliant)
# Keep only reflection entry points required by Capacitor & WebView JS bridge so R8 obfuscates the rest.

-keepattributes RuntimeVisibleAnnotations,RuntimeInvisibleAnnotations,*Annotation*,Signature,InnerClasses,EnclosingMethod

# Keep Android app entry Activity, inner JS bridge class & native file saver Capacitor plugin
-keep public class online.elimika.ap.MainActivity { *; }
-keep class online.elimika.ap.MainActivity$* { *; }
-keep public class online.elimika.ap.ElimikaFileSaverPlugin { *; }

# Keep Capacitor annotations, bridge classes, plugin classes and @PluginMethod / @JavascriptInterface methods
-keep class com.getcapacitor.annotation.** { *; }
-keep @com.getcapacitor.annotation.CapacitorPlugin class * {
    public <init>(...);
    @com.getcapacitor.PluginMethod <methods>;
}
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
-keep class com.getcapacitor.BridgeActivity { *; }
-keep class com.getcapacitor.Bridge { *; }
-keep class com.getcapacitor.Plugin { *; }
-keep class com.getcapacitor.PluginHandle { *; }
-keep class com.getcapacitor.PluginCall { *; }
-keep class com.getcapacitor.JSObject { *; }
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
