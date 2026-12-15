# AharaLens label camera

These native libraries plug into a host app. The existing web app uses the separate TypeScript implementation in src/components/scan. No native bridge is required for the browser. Neither native library makes a network request. Only send the processed image to OCR after the user reviews it.

## Android

Add the android directory as a local library in a Kotlin Android project with Google and Maven Central repositories, Android SDK 35, a compatible Android Gradle Plugin 8.x and the Kotlin Android plugin. Use a FragmentActivity or AppCompatActivity with a lifecycle. The library declares CAMERA. Request runtime permission from the activity before calling start.

~~~kotlin
// settings.gradle.kts, adjust the path relative to the host project
include(":labelcamera")
project(":labelcamera").projectDir = file("native/android")
// app/build.gradle.kts, inside dependencies
implementation(project(":labelcamera"))
~~~

Example host activity with a local review step. Import your own OCR function or replace the indicated line with the existing review flow.

~~~kotlin
import android.Manifest
import android.os.Bundle
import android.widget.ImageView
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import org.aharalens.camera.LabelCamera

class ScanActivity : AppCompatActivity() {
    private lateinit var camera:LabelCamera
    private val request = registerForActivityResult(ActivityResultContracts.RequestPermission()) { ok ->
        if (!ok) finish() else camera.start(this) { bitmap ->
            val image = ImageView(this).apply { setImageBitmap(bitmap); adjustViewBounds=true }
            AlertDialog.Builder(this).setView(image).setCancelable(false)
                .setNegativeButton("Retake") { _,_ -> bitmap.recycle();camera.retake() }
                .setPositiveButton("Use photo") { _,_ ->
                    camera.close()
                    // Pass bitmap to your OCR client and release it when the client finishes.
                }.show()
        }
    }
    override fun onCreate(savedInstanceState:Bundle?) {
        super.onCreate(savedInstanceState)
        camera=LabelCamera(this)
        setContentView(camera)
        request.launch(Manifest.permission.CAMERA)
    }
}
~~~

Register ScanActivity in the host manifest. Use camera.close() when removing a view before lifecycle destruction. CameraX manages continuous picture AF subject to device hardware. This module uses the default back camera and captures JPEG stills. It passes a processed, oriented Bitmap up to 1920 pixels on its longest side.

## iOS

Add the ios directory as a local Swift package in Xcode. Link LabelCamera. Add NSCameraUsageDescription to the host Info.plist with a clear explanation such as “Read the ingredient list on a food packet.” Present full screen in portrait on iOS 15 or later.

~~~swift
import UIKit
import LabelCamera

extension UIViewController {
    func scanLabel(review: @escaping (UIImage) -> Void) {
        let scanner = LabelCamera()
        scanner.modalPresentationStyle = .fullScreen
        scanner.onImage = { [weak scanner] bitmap in
            let image = UIImage(cgImage: bitmap)
            scanner?.dismiss(animated:true) { review(image) }
        }
        present(scanner, animated:true)
    }
}
~~~

Pass the upright UIImage to the app's review screen. Present the scanner again on rejection, or call retake() for an inline review. The module acquires the next independent video frame at the session resolution, targeting 1080p. It uses Core Image noise reduction, unsharp masking and contrast adjustment.

## Calibration and acceptance

The central area should contain printed text. Neither focus score nor motion detection recognizes individual words. The defaults are empirical starting points. Each implementation samples approximately 5–6 times a second and requires 850 ms of stable detail for automatic capture. The manual button checks sharpness and lighting without waiting for stability. The software does not estimate physical distance. It cycles suggestions after two seconds.

1. Run the Android host on a physical rear-camera device and build the Swift package with an iOS destination in Xcode. Test permission denial and reopen after backgrounding.
2. Try a blank sheet, a dark packet, reflective foil, a curved label, tiny print, then a sharply printed flat packet. Check that motion interrupts automatic capture and that rejected frames never reach the callback.
3. Move the package during the shutter delay. Verify the retake prompt, then accept exactly one clear photo. Repeat with the camera held close and then farther away.
4. Compare OCR transcripts with manually checked text, especially percentages, allergens and additive numbers. Report missed captures and false accepts by device. Tune the Laplacian cutoff (95), brightness range (48–247) and motion threshold (10) for each pipeline. Native luma ranges and capture resolutions vary.

The native modules have English controls. The web interface also supports Hindi and Marathi. No hardware accuracy score has been established.
