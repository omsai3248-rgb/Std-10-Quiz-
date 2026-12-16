# Keep WebView JavascriptInterface methods and bridge classes
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
-keepattributes JavascriptInterface, *Annotation*, Signature, InnerClasses, EnclosingMethod
-keep class com.aistudio.std10quiz.kqxmtv.NativeFirebaseBridge { *; }
-keep class com.aistudio.std10quiz.kqxmtv.AndroidTtsBridge { *; }
-keep class com.aistudio.std10quiz.kqxmtv.AndroidExportBridge { *; }
-keep class com.aistudio.std10quiz.kqxmtv.AndroidDisplayBridge { *; }
-keep class com.aistudio.std10quiz.kqxmtv.ApkInspectionResult { *; }

# Keep WorkManager worker, BroadcastReceiver, and Firebase Messaging service
-keep class com.aistudio.std10quiz.kqxmtv.AdminBackgroundNotificationWorker { *; }
-keep class com.aistudio.std10quiz.kqxmtv.BootAndUpdateReceiver { *; }
-keep class com.aistudio.std10quiz.kqxmtv.QuizFirebaseMessagingService { *; }

# Keep WindowManager, Credential Manager, and Google Identity reflection targets
-keep class androidx.window.** { *; }
-keep class androidx.credentials.** { *; }
-keep class com.google.android.libraries.identity.googleid.** { *; }

# Keep Firebase / Firestore / Storage / AI reflection classes
-keepattributes Exceptions, InnerClasses, Signature, Deprecated, SourceFile, LineNumberTable, *Annotation*, EnclosingMethod
-dontwarn com.google.firebase.**
-dontwarn com.google.android.gms.**
-dontwarn org.codehaus.mojo.animal_sniffer.IgnoreJRERequirement
