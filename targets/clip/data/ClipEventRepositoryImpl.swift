import Foundation

final class ClipEventRepositoryImpl: ClipEventRepository, @unchecked Sendable {
  private let client: ClipHTTPClient

  init(client: ClipHTTPClient = .shared) {
    self.client = client
  }

  func fetchEvent(invitationCode: String) async throws -> ClipEvent {
    let response: ClipEventResponse = try await client.get(
      ClipAPIPaths.event(invitationCode: invitationCode)
    )
    guard response.status, let data = response.data else {
      throw ClipAPIError.notFound
    }
    return ClipEventMapper.map(data, invitationCode: invitationCode)
  }

  func start(name: String, invitationCode: String, event: ClipEvent) async throws -> ClipStartResult {
    let request = ClipStartRequest(
      name: name,
      invitationCode: invitationCode,
      eventId: event.numericId
    )
    let response: ClipStartResponse = try await client.post(ClipAPIPaths.start, body: request)
    guard response.status, let payload = response.data, !payload.token.isEmpty else {
      throw ClipAPIError.requestFailed(statusCode: 200, message: nil)
    }
    await client.setCredentials(token: payload.token, tokenType: payload.tokenType)

    let resolvedEvent: ClipEvent
    if let eventPayload = payload.event {
      resolvedEvent = ClipEventMapper.map(eventPayload, invitationCode: invitationCode)
    } else {
      resolvedEvent = event
    }

    let session = ClipEventMapper.mapSession(
      from: payload,
      name: name,
      invitationCode: invitationCode,
      event: resolvedEvent
    )
    ClipKeychainStore.saveSession(session)
    return ClipStartResult(session: session, event: resolvedEvent)
  }

  func fetchEventDetail(eventId: String, invitationCode: String) async throws -> ClipEvent {
    let response: ClipEventDetailResponse = try await client.get(
      ClipAPIPaths.detail(eventId: eventId),
      authenticated: true
    )
    guard response.status, let data = response.data else {
      throw ClipAPIError.notFound
    }
    return ClipEventMapper.map(data, invitationCode: invitationCode)
  }

  func fetchEventMedia(eventId: String, page: Int) async throws -> ClipMediaPage {
    let response: ClipEventMediaListResponse = try await client.get(
      ClipAPIPaths.media(eventId: eventId, page: page),
      authenticated: true
    )
    guard response.status, let payload = response.data else {
      return ClipMediaPage(items: [], hasMore: false, currentPage: page)
    }
    return ClipMediaMapper.mapPage(payload, eventId: eventId)
  }

  func fetchAllEventMedia(eventId: String) async throws -> [ClipPhoto] {
    var page = 1
    var all: [ClipPhoto] = []
    var seen = Set<String>()
    while page <= 30 {
      let result = try await fetchEventMedia(eventId: eventId, page: page)
      for photo in result.items where seen.insert(photo.id).inserted {
        all.append(photo)
      }
      if !result.hasMore { break }
      page += 1
    }
    return all
  }

  func fetchEventMediaById(eventId: String, mediaId: String) async throws -> ClipPhoto? {
    var page = 1
    while page <= 30 {
      let result = try await fetchEventMedia(eventId: eventId, page: page)
      if let found = result.items.first(where: { $0.id == mediaId }) {
        return found
      }
      if !result.hasMore { break }
      page += 1
    }
    return nil
  }

  func postEventMediaLike(eventId: String, mediaId: String) async throws -> ClipMediaLikeResult {
    let response: ClipEventMediaLikeResponse = try await client.postEmpty(
      ClipAPIPaths.mediaLike(eventId: eventId, mediaId: mediaId),
      authenticated: true
    )
    guard response.status, let data = response.data else {
      throw ClipAPIError.invalidResponse
    }
    return ClipMediaMapper.mapLike(data)
  }

  func uploadEventMedia(
    eventId: String,
    jpegData: Data,
    fileName: String,
    guestName: String
  ) async throws -> ClipPhoto {
    let response: ClipEventMediaPostResponse = try await client.postMultipart(
      ClipAPIPaths.media(eventId: eventId),
      fileName: fileName,
      mimeType: "image/jpeg",
      fileData: jpegData,
      authenticated: true
    )
    guard response.status, let data = response.data,
      let photo = ClipMediaMapper.mapUpload(data, eventId: eventId, guestName: guestName)
    else {
      throw ClipAPIError.invalidResponse
    }
    return photo
  }

  func fetchEventChallenges(eventId: String) async throws -> [ClipChallenge] {
    let response: ClipEventChallengesListResponse = try await client.get(
      ClipAPIPaths.challenges(eventId: eventId),
      authenticated: true
    )
    guard response.status else {
      return []
    }
    return ClipChallengeMapper.mapList(response.data ?? [])
  }
}
