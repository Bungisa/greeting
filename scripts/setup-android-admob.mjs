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
  fs.writeFileSync(manifestPath, manifest, 'utf-8');
  console.log('✓ Patched AndroidManifest.xml with Google AdMob meta-data & AD_ID permission.');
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
