import Foundation

enum ClipChallengeMapper {
  static func mapList(_ items: [ClipEventChallengeItem]) -> [ClipChallenge] {
    items
      .filter(\.isActive)
      .sorted { $0.position < $1.position }
      .map(mapItem)
  }

  private static func mapItem(_ item: ClipEventChallengeItem) -> ClipChallenge {
    let title = item.title.trimmingCharacters(in: .whitespacesAndNewlines)
    let question = item.question.trimmingCharacters(in: .whitespacesAndNewlines)
    let type = item.type.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
    let kind: ClipChallengeKind =
      type.contains("picture") || type == "photo" ? .photo : .quiz
    let responses = item.responsesCount ?? item.answersCount ?? 0
    return ClipChallenge(
      id: String(item.id),
      kind: kind,
      question: question.isEmpty ? title : question,
      responsesCount: max(0, responses)
    )
  }
}
