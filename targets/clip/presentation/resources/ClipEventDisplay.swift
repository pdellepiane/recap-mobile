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

  /// Same live window as Recap: from event `datetime` through 23:59:59.999 of the next local calendar day.
  static func isLive(_ datetime: String, now: Date = Date()) -> Bool {
    guard let start = parse(datetime), let end = liveEndDate(datetime) else { return false }
    return now >= start && now <= end
  }

  static func liveEndDate(_ datetime: String) -> Date? {
    guard let start = parse(datetime) else { return nil }
    let calendar = Calendar.current
    let eventDayStart = calendar.startOfDay(for: start)
    guard let nextDay = calendar.date(byAdding: .day, value: 1, to: eventDayStart) else {
      return nil
    }
    var components = calendar.dateComponents([.year, .month, .day], from: nextDay)
    components.hour = 23
    components.minute = 59
    components.second = 59
    components.nanosecond = 999_000_000
    return calendar.date(from: components)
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
