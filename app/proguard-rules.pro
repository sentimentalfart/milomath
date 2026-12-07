# Add project specific ProGuard rules here.
-keepattributes *Annotation*,InnerClasses
-dontnote kotlinx.serialization.AnnotationsKt

-keepclassmembers class kotlinx.serialization.json.** {
    *** Companion;
}
-keepclasseswithmembers class kotlinx.serialization.json.** {
    kotlinx.serialization.KSerializer serializer(...);
}
-keep,includedescriptorclasses class com.milomath.grade6.**$$serializer { *; }
-keepclassmembers class com.milomath.grade6.** {
    *** Companion;
}
-keepclasseswithmembers class com.milomath.grade6.** {
    kotlinx.serialization.KSerializer serializer(...);
}
