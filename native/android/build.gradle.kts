plugins {
    id("com.android.library")
    id("org.jetbrains.kotlin.android")
}
android {
    namespace = "org.aharalens.camera"
    compileSdk = 35
    defaultConfig { minSdk = 23 }
}
dependencies {
    for (part in listOf("camera-camera2","camera-lifecycle","camera-view")) {
        implementation("androidx.camera:$part:1.4.2")
    }
    implementation("androidx.lifecycle:lifecycle-common-java8:2.8.7")
}
