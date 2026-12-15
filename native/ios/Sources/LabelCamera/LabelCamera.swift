import UIKit
import AVFoundation

// Portrait presentation. AVFoundation rotates both preview and output to match.
public final class LabelCamera: UIViewController, AVCaptureVideoDataOutputSampleBufferDelegate {
    public var onImage: ((CGImage)->Void)?
    private let session = AVCaptureSession()
    private lazy var preview = AVCaptureVideoPreviewLayer(session:session)
    private let frames = AVCaptureVideoDataOutput()
    private let queue = DispatchQueue(label:"org.aharalens.capture",qos:.userInitiated)
    private let renderer = OCRRenderer()
    private let button = UIButton(type:.system)
    private let hint = UILabel()
    // Below this point state is owned by the serial queue, except visible (main only).
    private var meter = QualityMeter()
    private var configured = false, running = false, delivered = false
    private var automatic = true, pending = false
    private var last = -Double.infinity
    private var stable: Double?, blurry: Double?
    private var visible = false
    private let tips = ["Hold your phone steady","Move farther if focus is lost",
                        "Move closer if text is small","Increase lighting"]
    public override var supportedInterfaceOrientations: UIInterfaceOrientationMask { .portrait }

    public override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .black
        preview.videoGravity = .resizeAspect
        view.layer.addSublayer(preview)
        hint.numberOfLines = 0
        hint.textAlignment = .center
        hint.backgroundColor = UIColor.black.withAlphaComponent(0.8)
        hint.textColor = .white
        hint.text = "Center the ingredient list"
        button.configuration = .filled()
        button.setTitle("Capture",for:.normal)
        button.isEnabled = false
        button.addTarget(self,action:#selector(capture),for:.touchUpInside)
        let close = UIButton(type:.system)
        close.configuration = .filled()
        close.setTitle("Close",for:.normal)
        close.addTarget(self,action:#selector(exitCamera),for:.touchUpInside)
        let bar = UIStackView(arrangedSubviews:[close,button])
        bar.distribution = .fillEqually
        bar.spacing = 12
        for control in [hint,bar] as [UIView] {
            control.translatesAutoresizingMaskIntoConstraints = false
            view.addSubview(control)
            NSLayoutConstraint.activate([
                control.leadingAnchor.constraint(equalTo:view.safeAreaLayoutGuide.leadingAnchor,constant:16),
                control.trailingAnchor.constraint(equalTo:view.safeAreaLayoutGuide.trailingAnchor,constant:-16)
            ])
        }
        NSLayoutConstraint.activate([
            bar.bottomAnchor.constraint(equalTo:view.safeAreaLayoutGuide.bottomAnchor,constant:-12),
            bar.heightAnchor.constraint(equalToConstant:50),
            hint.bottomAnchor.constraint(equalTo:bar.topAnchor,constant:-12),
            hint.heightAnchor.constraint(greaterThanOrEqualToConstant:52)
        ])
    }
    public override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        preview.frame = view.bounds
        if let c = preview.connection, c.isVideoOrientationSupported { c.videoOrientation = .portrait }
    }
    @objc private func exitCamera(){ dismiss(animated:true) }
    public override func viewDidAppear(_ animated: Bool){
        super.viewDidAppear(animated)
        visible = true
        AVCaptureDevice.requestAccess(for:.video){ [weak self] allowed in
            DispatchQueue.main.async {
                guard let self = self, self.visible else { return }
                guard allowed else { self.hint.text = "Allow camera access in Settings."; return }
                self.queue.async { self.start() }
            }
        }
    }
    public override func viewWillDisappear(_ animated: Bool){
        super.viewWillDisappear(animated)
        visible = false
        button.isEnabled = false
        queue.async {
            self.running = false
            self.pending = false
            self.stable = nil
            self.session.stopRunning()
        }
    }
    private func configure() throws {
        guard let camera = AVCaptureDevice.default(.builtInWideAngleCamera,for:.video,position:.back)
        else { throw CameraError.unavailable }
        let input = try AVCaptureDeviceInput(device:camera)
        try camera.lockForConfiguration()
        // Continuous AF avoids repeatedly locking the lens during label motion.
        if camera.isFocusModeSupported(.continuousAutoFocus) { camera.focusMode = .continuousAutoFocus }
        if camera.isExposureModeSupported(.continuousAutoExposure) { camera.exposureMode = .continuousAutoExposure }
        camera.unlockForConfiguration()
        session.beginConfiguration()
        defer { session.commitConfiguration() }
        if session.canSetSessionPreset(.hd1920x1080){ session.sessionPreset = .hd1920x1080 }
        guard session.canAddInput(input) else { throw CameraError.unavailable }
        session.addInput(input)
        guard session.canAddOutput(frames) else {session.removeInput(input);throw CameraError.unavailable}
        frames.alwaysDiscardsLateVideoFrames = true
        frames.videoSettings = [kCVPixelBufferPixelFormatTypeKey as String:kCVPixelFormatType_420YpCbCr8BiPlanarFullRange]
        frames.setSampleBufferDelegate(self,queue:queue)
        session.addOutput(frames)
        if let c = frames.connection(with:.video), c.isVideoOrientationSupported { c.videoOrientation = .portrait }
        configured = true
    }
    private enum CameraError:Error {case unavailable}
    private func start(){
        do {
            if !configured {try configure()}
            session.startRunning()
            running = session.isRunning
            if !running {throw CameraError.unavailable}
        } catch { status("Camera unavailable. Close and retry.",false) }
    }
    private func status(_ message:String,_ ready:Bool){
        DispatchQueue.main.async { [weak self] in
            guard let self = self,self.visible else {return}
            self.hint.text = message
            self.button.isEnabled = ready
        }
    }
    @objc private func capture(){
        button.isEnabled = false
        queue.async {self.pending = true}
    }
    public func retake(automatic:Bool = true){
        queue.async {
            self.delivered = false;self.automatic = automatic;self.pending = false
            self.stable = nil;self.blurry = nil
        }
    }
    public func captureOutput(_ output:AVCaptureOutput,didOutput sampleBuffer:CMSampleBuffer,from connection:AVCaptureConnection){
        guard running,!delivered,let pixel = CMSampleBufferGetImageBuffer(sampleBuffer) else {return}
        let now = ProcessInfo.processInfo.systemUptime
        if !pending && now-last<0.16 {return}
        if now-last>0.45 { stable = nil }
        last = now
        let (quality,steady) = meter.inspect(pixel,full:false)
        if quality != .ready {
            stable = nil
            let rejected = pending
            if rejected {automatic = false}
            pending = false
            if blurry == nil {blurry = now}
            let duration = now-(blurry ?? now)
            let msg = quality == .dark ? "Increase lighting" : quality == .glare ? "Tilt away from glare" : "Image is blurry. Hold steady"
            status((automatic ? "" : "Retake photo. ")+(duration>=2 ? msg+" · "+tips[Int(duration/2)%4] : msg),false)
            return
        }
        blurry = nil
        if !steady || stable == nil {stable = now}
        guard pending else {
            if automatic && steady && now-(stable ?? now)>=0.85 {
                // Validate the next independent buffer, not the trigger frame.
                pending = true;status("Checking photo…",false)
            }else{status(automatic ? "Hold steady for auto-capture" : "Tap Capture to retake",true)}
            return
        }
        pending = false
        guard meter.inspect(pixel,full:true).0 == .ready, let image = renderer.render(pixel) else {
            stable = nil;automatic = false;status("Photo unclear. Refocus and retake.",false);return
        }
        delivered = true
        status("Photo ready",false)
        DispatchQueue.main.async { [weak self] in
            guard let self = self,self.visible else {return}
            self.onImage?(image)
        }
    }
}
