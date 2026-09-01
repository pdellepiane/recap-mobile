import Foundation

enum ClipEventMapper {
  static func map(_ data: ClipEventData, invitationCode: String) -> ClipEvent {
    let code = ClipURLParser.normalize(data.invitationCode ?? "") ?? invitationCode
    return ClipEvent(
      id: String(data.id),
      numericId: data.id,
      title: data.name.trimmingCharacters(in: .whitespacesAndNewlines),
      coverImageUrl: ClipAPIConfig.resolveAssetURL(data.cover),
      datetime: data.datetime,
      city: data.city.trimmingCharacters(in: .whitespacesAndNewlines),
      location: data.location.trimmingCharacters(in: .whitespacesAndNewlines),
      invitationCode: code
    )
  }

  static func mapSession(
    from data: ClipStartResponseData,
    name: String,
    invitationCode: String,
    event: ClipEvent
  ) -> ClipGuestSession {
    ClipGuestSession(
      eventId: event.id,
      token: data.token,
      tokenType: data.tokenType,
      name: name,
      invitationCode: invitationCode
    )
  }
}
