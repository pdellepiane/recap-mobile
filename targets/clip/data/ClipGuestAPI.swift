import Foundation
import UIKit

/// Mock + future HTTP surface matching `mockClipApi.ts` / `ClipGuestRepository`.
actor ClipGuestAPI {
  static let shared = ClipGuestAPI()

  private var photosByEvent: [String: [ClipPhoto]] = [
    "clip-live-1": [],
    "clip-finished-1": [
      .init(
        id: "photo_fin_1", eventId: "clip-finished-1", guestId: "guest_mock_a", guestName: "Carla",
        imageUrl: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=600",
        approved: true, createdAt: ClipGuestAPI.hoursFromNow(-30)
      ),
      .init(
        id: "photo_fin_2", eventId: "clip-finished-1", guestId: "guest_mock_b", guestName: "Diego",
        imageUrl: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600",
        approved: false, createdAt: ClipGuestAPI.hoursFromNow(-28)
      ),
      .init(
        id: "photo_fin_3", eventId: "clip-finished-1", guestId: "guest_mock_c", guestName: "Elena",
        imageUrl: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=600",
        approved: true, createdAt: ClipGuestAPI.hoursFromNow(-26)
      ),
      .init(
        id: "photo_fin_4", eventId: "clip-finished-1", guestId: "guest_mock_d", guestName: "Marco",
        imageUrl: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=600",
        approved: false, createdAt: ClipGuestAPI.hoursFromNow(-25)
      ),
    ],
  ]

  private let events: [String: ClipEvent] = [
    "clip-live-1": .init(
      id: "clip-live-1",
      title: "Boda Ana & Luis",
      startsAt: hoursFromNow(-2),
      endsAt: hoursFromNow(6),
      coverImageUrl: "https://images.unsplash.com/photo-1519741497674-611481863552?w=800",
      owners: [
        .init(id: "owner_ana", name: "Ana García"),
        .init(id: "owner_luis", name: "Luis Pérez"),
      ]
    ),
    "clip-finished-1": .init(
      id: "clip-finished-1",
      title: "Cumpleaños Sofía",
      startsAt: hoursFromNow(-48),
      endsAt: hoursFromNow(-24),
      coverImageUrl: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=800",
      owners: [.init(id: "owner_sofia", name: "Sofía Ruiz")]
    ),
  ]

  func getEvent(id: String) async throws -> ClipEvent? {
    try await Task.sleep(nanoseconds: 250_000_000)
    return events[id.trimmingCharacters(in: .whitespacesAndNewlines)]
  }

  func join(eventId: String, name: String) async throws -> ClipGuestSession {
    try await Task.sleep(nanoseconds: 300_000_000)
    let trimmed = name.trimmingCharacters(in: .whitespacesAndNewlines)
    guard trimmed.count >= 2 else { throw ClipAPIError.nameRequired }
    guard events[eventId] != nil else { throw ClipAPIError.notFound }

    let deviceId = ClipKeychainStore.deviceGuestId()
    let guestId = "\(deviceId.prefix(8))_g_\(UUID().uuidString.prefix(8).lowercased())"
    let session = ClipGuestSession(
      eventId: eventId,
      guestId: guestId,
      guestToken: "clip_tok_\(UUID().uuidString.prefix(10).lowercased())",
      name: trimmed
    )
    ClipKeychainStore.saveSession(session)
    return session
  }

  func listPhotos(eventId: String) async throws -> [ClipPhoto] {
    try await Task.sleep(nanoseconds: 200_000_000)
    return photosByEvent[eventId] ?? []
  }

  func listMyPhotos(eventId: String, session: ClipGuestSession) async throws -> [ClipPhoto] {
    try await Task.sleep(nanoseconds: 200_000_000)
    return (photosByEvent[eventId] ?? []).filter { $0.guestId == session.guestId }
  }

  func uploadPhoto(eventId: String, session: ClipGuestSession, image: UIImage) async throws -> ClipPhoto {
    try await Task.sleep(nanoseconds: 400_000_000)
    // Keep payload tiny: store as data-URI placeholder in mock; real API will POST multipart.
    let photo = ClipPhoto(
      id: "photo_\(UUID().uuidString.prefix(8).lowercased())",
      eventId: eventId,
      guestId: session.guestId,
      guestName: session.name,
      imageUrl: "local://\(UUID().uuidString)",
      approved: false,
      createdAt: ISO8601DateFormatter.clip.string(from: Date())
    )
    var list = photosByEvent[eventId] ?? []
    list.insert(photo, at: 0)
    photosByEvent[eventId] = list
    _ = image
    return photo
  }

  private static func hoursFromNow(_ hours: Double) -> String {
    let date = Date().addingTimeInterval(hours * 3600)
    return ISO8601DateFormatter.clip.string(from: date)
  }
}

enum ClipAPIError: Error {
  case notFound
  case nameRequired
  case unauthorized
}
