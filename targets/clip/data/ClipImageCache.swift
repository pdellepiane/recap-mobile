import CryptoKit
import Foundation
import UIKit

/// Memory + disk cache for remote Clip images (`AsyncImage` re-downloads on every render).
@MainActor
final class ClipImageCache {
  static let shared = ClipImageCache()

  private let memory = NSCache<NSString, UIImage>()
  private var inflight: [String: Task<UIImage?, Never>] = [:]
  private let diskDirectory: URL
  private let session: URLSession

  private init() {
    memory.countLimit = 120
    memory.totalCostLimit = 40 * 1024 * 1024
    let caches = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask).first
    diskDirectory = (caches ?? FileManager.default.temporaryDirectory)
      .appendingPathComponent("clip-images", isDirectory: true)
    try? FileManager.default.createDirectory(at: diskDirectory, withIntermediateDirectories: true)

    let configuration = URLSessionConfiguration.default
    configuration.urlCache = URLCache(
      memoryCapacity: 8 * 1024 * 1024,
      diskCapacity: 32 * 1024 * 1024,
      diskPath: "clip-url-cache"
    )
    configuration.requestCachePolicy = .returnCacheDataElseLoad
    session = URLSession(configuration: configuration)
  }

  func image(for url: URL) -> UIImage? {
    let key = cacheKey(url)
    if let cached = memory.object(forKey: key as NSString) {
      return cached
    }
    guard let data = try? Data(contentsOf: diskURL(for: key)),
          let image = UIImage(data: data)
    else {
      return nil
    }
    memory.setObject(image, forKey: key as NSString, cost: cost(of: image))
    return image
  }

  func load(_ url: URL) async -> UIImage? {
    if let cached = image(for: url) {
      return cached
    }
    let key = cacheKey(url)
    if let existing = inflight[key] {
      return await existing.value
    }
    let session = self.session
    let fileURL = diskURL(for: key)
    let task = Task.detached { () -> UIImage? in
      do {
        let (data, _) = try await session.data(from: url)
        guard let image = UIImage(data: data) else { return nil }
        try? data.write(to: fileURL, options: .atomic)
        return image
      } catch {
        return nil
      }
    }
    inflight[key] = task
    let image = await task.value
    inflight[key] = nil
    if let image {
      memory.setObject(image, forKey: key as NSString, cost: cost(of: image))
    }
    return image
  }

  private func diskURL(for key: String) -> URL {
    diskDirectory.appendingPathComponent(key)
  }

  private func cacheKey(_ url: URL) -> String {
    let digest = SHA256.hash(data: Data(url.absoluteString.utf8))
    return digest.map { String(format: "%02x", $0) }.joined()
  }

  private func cost(of image: UIImage) -> Int {
    let width = Int(image.size.width * image.scale)
    let height = Int(image.size.height * image.scale)
    return max(width * height * 4, 1)
  }
}

/// Decoded asset catalog images so GeometryReader / tab switches do not re-decode PNGs.
enum ClipBundledImage {
  private static let cache = NSCache<NSString, UIImage>()

  static func named(_ name: String) -> UIImage? {
    if let cached = cache.object(forKey: name as NSString) {
      return cached
    }
    guard let image = UIImage(named: name) else { return nil }
    cache.setObject(image, forKey: name as NSString)
    return image
  }
}
