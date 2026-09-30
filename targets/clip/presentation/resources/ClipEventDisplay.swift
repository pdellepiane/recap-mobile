import Foundation

enum ClipEventDisplay {
  static func formattedDateTime(_ raw: String) -> String {
    let trimmed = raw.trimmingCharacters(in: .whitespacesAndNewlines)
    guard !trimmed.isEmpty else { return "" }
    guard let date = parse(trimmed) else { return trimmed }
    let formatter = DateFormatter()
    formatter.locale = Locale.current
    formatter.setLocalizedDateFormatFromTemplate("EdMMMHmm")
    return formatter.string(from: date)
  }

  /// Same live window as Recap: event `datetime` through +24h.
  static let liveWindow: TimeInterval = 24 * 60 * 60

  static func isLive(_ datetime: String, now: Date = Date()) -> Bool {
    guard let start = parse(datetime) else { return false }
    let elapsed = now.timeIntervalSince(start)
    return elapsed >= 0 && elapsed <= liveWindow
  }

  static func liveEndDate(_ datetime: String) -> Date? {
    parse(datetime).map { $0.addingTimeInterval(liveWindow) }
  }

  static func placeLine(city: String, location: String) -> String {
    [location, city]
      .map { $0.trimmingCharacters(in: .whitespacesAndNewlines) }
      .filter { !$0.isEmpty }
      .joined(separator: ", ")
  }

  private static func parse(_ raw: String) -> Date? {
    if let date = ISO8601DateFormatter.clip.date(from: raw) {
      return date
    }
    let iso = ISO8601DateFormatter()
    iso.formatOptions = [.withInternetDateTime]
    if let date = iso.date(from: raw) {
      return date
    }
    let sql = DateFormatter()
    sql.locale = Locale(identifier: "en_US_POSIX")
    sql.timeZone = TimeZone(secondsFromGMT: 0)
    sql.dateFormat = "yyyy-MM-dd HH:mm:ss"
    if let date = sql.date(from: raw) {
      return date
    }
    sql.dateFormat = "yyyy-MM-dd'T'HH:mm:ss"
    return sql.date(from: raw)
  }
}
