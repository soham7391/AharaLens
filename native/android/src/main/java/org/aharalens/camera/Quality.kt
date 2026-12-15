package org.aharalens.camera

import android.graphics.Bitmap
import kotlin.math.abs

internal enum class Quality { DARK, GLARE, SOFT, READY }

// The caller supplies luma from either the Y plane or a scaled still.
// Analyze a central region to keep background edges out of the focus score.
internal inline fun quality(w:Int,h:Int,grid:IntArray,at:(Int,Int)->Int):Quality {
    if(w<32 || h<32) return Quality.SOFT
    var sum=0.0; var lap=0.0; var square=0.0; var count=0
    for(y in h/5 until h-h/5 step 2) for(x in w/8 until w-w/8 step 2) {
        val v=at(x,y)
        val d=4*v-at(x-1,y)-at(x+1,y)-at(x,y-1)-at(x,y+1)
        sum+=v; count++
        if(abs(d)>24){ lap+=d; square+=d*d }
    }
    for(i in grid.indices) grid[i]=at((2*(i%32)+1)*w/64,(2*(i/32)+1)*h/48)
    val mean=sum/count
    val variance=square/count-(lap/count)*(lap/count)
    return when {
        mean<48 -> Quality.DARK
        mean>247 -> Quality.GLARE
        variance<95 -> Quality.SOFT
        else -> Quality.READY
    }
}

internal fun luma(p:Int)=((p shr 16 and 255)*77+(p shr 8 and 255)*150+(p and 255)*29) shr 8

// Destructive only on our private pixel copy. Return opaque grayscale for OCR.
internal fun prepare(bitmap:Bitmap):Bitmap? {
    val w=bitmap.width; val h=bitmap.height
    val p=IntArray(w*h)
    bitmap.getPixels(p,0,w,0,0,w,h)
    val gray=ByteArray(p.size){luma(p[it]).toByte()}
    fun y(i:Int)=gray[i].toInt() and 255
    // Recheck the actual captured still before any artificial edge boost.
    if(quality(w,h,IntArray(768)){x,row->y(row*w+x)}!=Quality.READY)return null
    for(row in 1 until h-1) for(i in row*w+1 until (row+1)*w-1){
        val v=y(i)
        val blur=(4*v+2*(y(i-1)+y(i+1)+y(i-w)+y(i+w))+y(i-w-1)+y(i-w+1)+y(i+w-1)+y(i+w+1))/16
        val edge=v-blur
        // Smooth sensor noise, then use a bounded unsharp mask on text edges.
        val delta=if(abs(edge)<7) -edge*2/3 else (edge*7/10+(v-128)/14).coerceIn(-32,32)
        p[i]=-0x1000000 or ((v+delta).coerceIn(0,255)*0x010101)
    }
    return Bitmap.createBitmap(p,w,h,Bitmap.Config.ARGB_8888)
}
