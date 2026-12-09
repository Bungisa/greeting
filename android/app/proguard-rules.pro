# Elimika Tanzania — R8 DEX Optimization & Obfuscation Rules (Google Play compliant)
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
