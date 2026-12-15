import CoreVideo
import CoreImage
import CoreImage.CIFilterBuiltins

enum Quality { case dark, glare, soft, ready }

// Called only on the serial capture queue. Read plane zero without copying RGB.
struct QualityMeter {
    var previous = [Int](repeating: 0, count: 768)
    mutating func inspect(_ pixel: CVPixelBuffer, full: Bool) -> (Quality, Bool) {
        guard CVPixelBufferLockBaseAddress(pixel, .readOnly) == kCVReturnSuccess else { return (.soft,false) }
        defer { CVPixelBufferUnlockBaseAddress(pixel,.readOnly) }
        guard CVPixelBufferGetPlaneCount(pixel) > 0,
              let base = CVPixelBufferGetBaseAddressOfPlane(pixel,0) else { return (.soft,false) }
        let y = base.assumingMemoryBound(to: UInt8.self)
        let w = CVPixelBufferGetWidthOfPlane(pixel,0)
        let h = CVPixelBufferGetHeightOfPlane(pixel,0)
        let pitch = CVPixelBufferGetBytesPerRowOfPlane(pixel,0)
        guard min(w,h) >= 32 else { return (.soft,false) }
        var sum = 0, squares = 0, total = 0, count = 0, motion = 0
        // Sparse preview samples keep cost bounded. Inspect every pixel on capture.
        let step = full ? 1 : max(2,max(w,h)/480)
        for row in stride(from:h/5,to:h-h/5,by:step) {
            for x in stride(from:w/8,to:w-w/8,by:step) {
                let i = row*pitch+x
                let v = Int(y[i])
                let dx = 2*v-Int(y[i-1])-Int(y[i+1])
                let dy = 2*v-Int(y[i-pitch])-Int(y[i+pitch])
                let d = dx+dy
                if abs(d)>24 { sum += d; squares += d*d }
                total += v; count += 1
            }
        }
        for i in previous.indices {
            let x = (2*(i%32)+1)*w/64
            let row = (2*(i/32)+1)*h/48
            let v = Int(y[row*pitch+x])
            motion += abs(previous[i]-v)
            previous[i] = v
        }
        let mean = Double(sum)/Double(count)
        let variance = Double(squares)/Double(count)-mean*mean
        if total < 48*count { return (.dark,false) }
        if total > 247*count { return (.glare,false) }
        return (variance < 95 ? .soft : .ready, motion < 10*previous.count)
    }
}

// Reuse one GPU-backed CIContext. Denoise before boosting local text contrast.
final class OCRRenderer {
    private let context = CIContext(options:[.cacheIntermediates:false])
    func render(_ pixel: CVPixelBuffer) -> CGImage? {
        let input = CIImage(cvPixelBuffer:pixel)
        let noise = CIFilter.noiseReduction()
        noise.inputImage = input.clampedToExtent()
        noise.noiseLevel = 0.015
        noise.sharpness = 0.3
        let mask = CIFilter.unsharpMask()
        mask.inputImage = noise.outputImage
        mask.radius = 1.6
        mask.intensity = 0.75
        let contrast = CIFilter.colorControls()
        contrast.inputImage = mask.outputImage
        contrast.contrast = 1.07
        guard let output = contrast.outputImage else { return nil }
        return context.createCGImage(output,from:input.extent)
    }
}
