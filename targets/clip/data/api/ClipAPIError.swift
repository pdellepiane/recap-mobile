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

  var analyticsKind: String {
    switch self {
    case .notFound: return "not_found"
    case .nameRequired: return "name_required"
    case .unauthorized: return "unauthorized"
    case .invalidResponse: return "invalid_response"
    case .decodingFailed: return "decoding_failed"
    case .missingInvitationCode: return "missing_invitation_code"
    case .requestFailed(let statusCode, _): return "http_\(statusCode)"
    }
  }

  var analyticsMessage: String {
    switch self {
    case .requestFailed(_, let message):
      return message?.nilIfEmpty ?? analyticsKind
    default:
      return analyticsKind
    }
  }
}
