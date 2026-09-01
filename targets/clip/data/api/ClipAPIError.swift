import Foundation

enum ClipAPIError: Error {
  case notFound
  case nameRequired
  case unauthorized
  case invalidResponse
  case decodingFailed
  case missingInvitationCode
  case requestFailed(statusCode: Int, message: String?)
}

extension ClipAPIError {
  static func message(from data: Data) -> String? {
    guard
      let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any]
    else {
      let raw = String(data: data, encoding: .utf8)?.trimmingCharacters(in: .whitespacesAndNewlines)
      return raw?.isEmpty == false ? raw : nil
    }
    if let error = json["error"] as? String, !error.isEmpty {
      return error
    }
    if let message = json["message"] as? String, !message.isEmpty {
      return message
    }
    return nil
  }
}
