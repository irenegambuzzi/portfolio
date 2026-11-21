// Converte un video in H.264 per il web: larghezza e bitrate scelti, senza audio, fast start.
// Uso: swift webvideo.swift <ingresso> <uscita.mp4> <larghezza> <bitrate_bps>
import AVFoundation
import Foundation

let args = CommandLine.arguments
guard args.count == 5, let width = Int(args[3]), let bitrate = Int(args[4]) else {
    print("uso: webvideo <in> <out> <larghezza> <bitrate>"); exit(1)
}
let src = URL(fileURLWithPath: args[1]), dst = URL(fileURLWithPath: args[2])
try? FileManager.default.removeItem(at: dst)

let asset = AVURLAsset(url: src)
let sem = DispatchSemaphore(value: 0)
var track: AVAssetTrack?
var natural = CGSize.zero
var transform = CGAffineTransform.identity
Task {
    track = try? await asset.loadTracks(withMediaType: .video).first
    if let t = track {
        natural = (try? await t.load(.naturalSize)) ?? .zero
        transform = (try? await t.load(.preferredTransform)) ?? .identity
    }
    sem.signal()
}
sem.wait()
guard let vt = track else { print("nessuna traccia video"); exit(1) }

let height = Int((Double(width) * Double(natural.height) / Double(natural.width) / 2).rounded()) * 2
let reader = try AVAssetReader(asset: asset)
let out = AVAssetReaderTrackOutput(track: vt, outputSettings: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_420YpCbCr8BiPlanarVideoRange])
reader.add(out)

let writer = try AVAssetWriter(outputURL: dst, fileType: .mp4)
writer.shouldOptimizeForNetworkUse = true
let input = AVAssetWriterInput(mediaType: .video, outputSettings: [
    AVVideoCodecKey: AVVideoCodecType.h264,
    AVVideoWidthKey: width,
    AVVideoHeightKey: height,
    AVVideoScalingModeKey: AVVideoScalingModeResizeAspectFill,
    AVVideoCompressionPropertiesKey: [
        AVVideoAverageBitRateKey: bitrate,
        AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel,
        AVVideoMaxKeyFrameIntervalKey: 48
    ]
])
input.transform = transform
input.expectsMediaDataInRealTime = false
writer.add(input)

reader.startReading()
writer.startWriting()
writer.startSession(atSourceTime: .zero)
let q = DispatchQueue(label: "enc")
input.requestMediaDataWhenReady(on: q) {
    while input.isReadyForMoreMediaData {
        if let buf = out.copyNextSampleBuffer() { input.append(buf) }
        else { input.markAsFinished(); writer.finishWriting { sem.signal() }; return }
    }
}
sem.wait()
print(writer.status == .completed ? "ok \(width)x\(height)" : "errore: \(String(describing: writer.error))")
