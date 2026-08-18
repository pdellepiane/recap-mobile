import Foundation

struct ClipOwner: Codable, Hashable, Identifiable {
  let id: String
  let name: String
}

struct ClipEvent: Codable, Hashable, Identifiable {
  let id: String
  let title: String
  let startsAt: String
  let endsAt: String
  let coverImageUrl: String?
  let owners: [ClipOwner]

  var isFinished: Bool {
    guard let end = ISO8601DateFormatter.clip.date(from: endsAt) else { return false }
    return Date() >= end
  }

  var ownerNames: [String] {
    owners.map(\.name)
  }
}

struct ClipGuestSession: Codable, Hashable {
  let eventId: String
  let guestId: String
  let guestToken: String
  let name: String
}

struct ClipPhoto: Codable, Hashable, Identifiable {
  let id: String
  let eventId: String
  let guestId: String
  let guestName: String
  let imageUrl: String
  let approved: Bool
  let createdAt: String
}

extension ISO8601DateFormatter {
  static let clip: ISO8601DateFormatter = {
    let f = ISO8601DateFormatter()
    f.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
    return f
  }()
}
