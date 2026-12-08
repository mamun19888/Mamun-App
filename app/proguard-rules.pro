# KOTHON Release ProGuard & R8 Rules
-keepattributes *Annotation*,Signature,InnerClasses,EnclosingMethod

# Keep PJSIP / PJSUA2 JNI native classes and callback methods
-keep class org.pjsip.pjsua2.** { *; }
-keep class com.kothon.sip.sip.pjsip.** { *; }

# Keep Room entities & DAOs
-keep class com.kothon.sip.data.local.** { *; }
