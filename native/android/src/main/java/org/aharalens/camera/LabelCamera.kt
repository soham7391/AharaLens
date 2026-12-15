package org.aharalens.camera

import android.Manifest
import android.content.Context
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Matrix
import android.os.SystemClock
import android.view.Gravity
import android.widget.*
import androidx.camera.core.*
import androidx.camera.lifecycle.ProcessCameraProvider
import androidx.camera.view.PreviewView
import androidx.core.content.ContextCompat
import androidx.lifecycle.*
import java.util.concurrent.Executors
import kotlin.math.abs
import kotlin.math.max

/** Create on the main thread after CAMERA permission. The host owns the returned bitmap. */
class LabelCamera(context:Context):FrameLayout(context),DefaultLifecycleObserver {
    private val viewer=PreviewView(context).apply { scaleType=PreviewView.ScaleType.FIT_CENTER }
    private val hint=TextView(context).apply {
        setTextColor(-1);setBackgroundColor(0xBB000000.toInt());setPadding(24,24,24,24)
        text="Center the ingredient list"
    }
    private val button=Button(context).apply {
        text="Capture";isEnabled=false;setOnClickListener{capture()}
    }
    init {
        addView(viewer,LayoutParams(-1,-1))
        addView(hint,LayoutParams(-2,-2,Gravity.TOP or Gravity.CENTER_HORIZONTAL))
        addView(button,LayoutParams(-2,-2,Gravity.BOTTOM or Gravity.CENTER_HORIZONTAL))
    }
    private val main=ContextCompat.getMainExecutor(context)
    private val worker=Executors.newSingleThreadExecutor()
    private val preview=Preview.Builder().build()
    private val still=ImageCapture.Builder().setCaptureMode(ImageCapture.CAPTURE_MODE_MINIMIZE_LATENCY).build()
    private val analysis=ImageAnalysis.Builder().setBackpressureStrategy(ImageAnalysis.STRATEGY_KEEP_ONLY_LATEST).build()
    private var provider:ProcessCameraProvider?=null
    private var owner:LifecycleOwner?=null
    private var result:((Bitmap)->Unit)?=null
    @Volatile private var epoch=0
    @Volatile private var paused=false
    @Volatile private var closed=false
    private var automatic=true
    private var goodAt=0L
    private var stableAt=0L
    private var badAt=0L
    private var last=0L
    private var previous=IntArray(768)
    private var current=IntArray(768)
    private val tips=listOf("Hold your phone steady","Move farther if focus is lost","Move closer if text is small","Increase lighting")

    fun start(host:LifecycleOwner,onImage:(Bitmap)->Unit) {
        check(owner==null && !closed)
        check(context.checkSelfPermission(Manifest.permission.CAMERA)==PackageManager.PERMISSION_GRANTED)
        owner=host;result=onImage;host.lifecycle.addObserver(this)
        val future=ProcessCameraProvider.getInstance(context)
        future.addListener({
            if(!closed)try {
                val p=future.get();provider=p
                preview.setSurfaceProvider(viewer.surfaceProvider)
                analysis.setAnalyzer(worker){frame->
                    // Never hold a camera buffer while waiting on the UI.
                    try{inspect(frame)}finally{frame.close()}
                }
                // CameraX maintains continuous picture AF on supporting cameras.
                // Repeated single-shot focus locks would interrupt continuous AF.
                p.bindToLifecycle(host,CameraSelector.DEFAULT_BACK_CAMERA,preview,analysis,still)
            }catch(e:Exception){hint.text="Could not open rear camera. Close and retry."}
        },main)
    }

    private fun inspect(frame:ImageProxy){
        val id=epoch
        val now=SystemClock.elapsedRealtime()
        if(closed||paused||now-last<160)return
        val gap=now-last;last=now
        val plane=frame.planes[0];val bytes=plane.buffer;val offset=bytes.position()
        val rowStride=plane.rowStride;val pixelStride=plane.pixelStride
        val q=quality(frame.width,frame.height,current){x,y->
            bytes.get(offset+y*rowStride+x*pixelStride).toInt() and 255
        }
        var delta=0
        for(i in current.indices)delta+=abs(current[i]-previous[i])
        val swap=current;current=previous;previous=swap
        val steady=gap<450 && delta<10*current.size
        main.execute{
            if(id!=epoch||closed||paused||SystemClock.elapsedRealtime()-now>400)return@execute
            val ok=q==Quality.READY
            button.isEnabled=ok
            if(!ok||!steady||stableAt==0L)stableAt=now
            if(ok)badAt=0 else if(badAt==0L)badAt=now
            if(ok)goodAt=now
            val message=when(q){
                Quality.DARK->"Increase lighting"
                Quality.GLARE->"Tilt away from glare"
                Quality.SOFT->"Image is blurry. Hold steady"
                Quality.READY->if(automatic)"Hold steady for auto-capture" else "Tap Capture to retake"
            }
            hint.text=if(!ok&&now-badAt>=2000)message+" · "+tips[((now-badAt)/2000).toInt()%4] else message
            if(ok&&steady&&automatic&&now-stableAt>=850)capture()
        }
    }

    private fun capture(){
        if(closed||paused||!button.isEnabled||SystemClock.elapsedRealtime()-goodAt>450)return
        paused=true;button.isEnabled=false;hint.text="Checking photo…"
        val id=++epoch
        still.targetRotation=display?.rotation ?: 0
        still.takePicture(main,object:ImageCapture.OnImageCapturedCallback(){
            override fun onError(exception:ImageCaptureException){finish(id,null)}
            override fun onCaptureSuccess(image:ImageProxy){
                if(closed||id!=epoch){image.close();return}
                worker.execute{
                    val processed=try{
                        // Preserve orientation and cap the OCR working set at 1920px.
                        val bitmap=image.toBitmap()
                        val scale=minOf(1f,1920f/max(bitmap.width,bitmap.height))
                        val matrix=Matrix().apply{setScale(scale,scale);postRotate(image.imageInfo.rotationDegrees.toFloat())}
                        val upright=Bitmap.createBitmap(bitmap,0,0,bitmap.width,bitmap.height,matrix,true)
                        if(bitmap!==upright)bitmap.recycle()
                        try{prepare(upright)}finally{upright.recycle()}
                    }catch(e:Exception){null}finally{image.close()}
                    main.execute{finish(id,processed)}
                }
            }
        })
    }

    private fun finish(id:Int,bitmap:Bitmap?){
        if(closed||id!=epoch){bitmap?.recycle();return}
        if(bitmap==null){retake(false);hint.text="Photo unclear. Adjust focus and retake.";return}
        hint.text="Photo ready";result?.invoke(bitmap)
    }
    fun retake(auto:Boolean=true){
        epoch++;stableAt=0;badAt=0;automatic=auto;button.isEnabled=false;paused=false
    }
    override fun onStop(owner:LifecycleOwner){stableAt=0;button.isEnabled=false}
    override fun onDestroy(owner:LifecycleOwner)=close()
    fun close(){
        if(closed)return
        closed=true;epoch++;owner?.lifecycle?.removeObserver(this)
        result=null;analysis.clearAnalyzer();provider?.unbind(preview,analysis,still);worker.shutdown()
    }
}
