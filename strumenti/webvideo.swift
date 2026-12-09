// Converte un video in H.264 per il web: larghezza e bitrate scelti, fast start.
// Uso: swift webvideo.swift <ingresso> <uscita.mp4> <larghezza> <bitrate_bps> [audio]
// Senza "audio" il video esce muto (va bene per i video che partono da soli).
// Con "audio" tiene la colonna sonora in AAC 128 kbit/s.
import AVFoundation
import Foundation

let args = CommandLine.arguments
guard args.count >= 5, let width = Int(args[3]), let bitrate = Int(args[4]) else {
    print("uso: webvideo <in> <out> <larghezza> <bitrate> [audio]"); exit(1)
}
let conAudio = args.count >= 6 && args[5] == "audio"
let src = URL(fileURLWithPath: args[1]), dst = URL(fileURLWithPath: args[2])
try? FileManager.default.removeItem(at: dst)

let asset = AVURLAsset(url: src)
let sem = DispatchSemaphore(value: 0)
var vtrack: AVAssetTrack?, atrack: AVAssetTrack?
var natural = CGSize.zero
var transform = CGAffineTransform.identity
Task {
    vtrack = try? await asset.loadTracks(withMediaType: .video).first
    atrack = try? await asset.loadTracks(withMediaType: .audio).first
    if let t = vtrack {
        natural = (try? await t.load(.naturalSize)) ?? .zero
        transform = (try? await t.load(.preferredTransform)) ?? .identity
    }
    sem.signal()
}
sem.wait()
guard let vt = vtrack else { print("nessuna traccia video"); exit(1) }

let height = Int((Double(width) * Double(natural.height) / Double(natural.width) / 2).rounded()) * 2
let reader = try AVAssetReader(asset: asset)
let vout = AVAssetReaderTrackOutput(track: vt, outputSettings: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_420YpCbCr8BiPlanarVideoRange])
reader.add(vout)
var aout: AVAssetReaderTrackOutput?
if conAudio, let at = atrack {
    let o = AVAssetReaderTrackOutput(track: at, outputSettings: [AVFormatIDKey: kAudioFormatLinearPCM])
    reader.add(o); aout = o
}

let writer = try AVAssetWriter(outputURL: dst, fileType: .mp4)
writer.shouldOptimizeForNetworkUse = true
let vin = AVAssetWriterInput(mediaType: .video, outputSettings: [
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
vin.transform = transform
vin.expectsMediaDataInRealTime = false
writer.add(vin)
var ain: AVAssetWriterInput?
if aout != nil {
    let i = AVAssetWriterInput(mediaType: .audio, outputSettings: [
        AVFormatIDKey: kAudioFormatMPEG4AAC,
        AVNumberOfChannelsKey: 2,
        AVSampleRateKey: 44100,
        AVEncoderBitRateKey: 128000
    ])
    i.expectsMediaDataInRealTime = false
    writer.add(i); ain = i
}

reader.startReading()
writer.startWriting()
writer.startSession(atSourceTime: .zero)
let gruppo = DispatchGroup()
func pompa(_ input: AVAssetWriterInput, _ output: AVAssetReaderTrackOutput, _ nome: String) {
    gruppo.enter()
    input.requestMediaDataWhenReady(on: DispatchQueue(label: nome)) {
        while input.isReadyForMoreMediaData {
            if let buf = output.copyNextSampleBuffer() { input.append(buf) }
            else { input.markAsFinished(); gruppo.leave(); return }
        }
    }
}
pompa(vin, vout, "video")
if let i = ain, let o = aout { pompa(i, o, "audio") }
gruppo.wait()
writer.finishWriting { sem.signal() }
sem.wait()
print(writer.status == .completed ? "ok \(width)x\(height)\(ain != nil ? " con audio" : " senza audio")" : "errore: \(String(describing: writer.error))")
