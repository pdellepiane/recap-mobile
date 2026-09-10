import Foundation

/// JSON GET/POST against `RecapAPIBaseURL`. After `POST /api/clip/start`, call Recap event
/// endpoints with `authenticated: true` so the clip token is sent as `Authorization`.
actor ClipHTTPClient {
  static let shared = ClipHTTPClient()

  private let session: URLSession
  private let baseURL: URL
  private var accessToken: String?
  private var tokenType: String = "Bearer"

  init(baseURL: URL = ClipAPIConfig.baseURL, session: URLSession = ClipHTTPClient.makeSession()) {
    self.baseURL = baseURL
    self.session = session
  }

  func setCredentials(token: String, tokenType: String) {
    accessToken = token
    let trimmed = tokenType.trimmingCharacters(in: .whitespacesAndNewlines)
    self.tokenType = trimmed.isEmpty ? "Bearer" : trimmed
  }

  func hasAccessToken() -> Bool {
    !(accessToken ?? "").isEmpty
  }

  func get<T: Decodable>(_ path: String, authenticated: Bool = false) async throws -> T {
    try await send(path: path, method: "GET", body: nil, authenticated: authenticated)
  }

  func post<T: Decodable, Body: Encodable>(
    _ path: String,
    body: Body,
    authenticated: Bool = false
  ) async throws -> T {
    let data = try JSONEncoder().encode(body)
    return try await send(path: path, method: "POST", body: data, authenticated: authenticated)
  }

  func postEmpty<T: Decodable>(_ path: String, authenticated: Bool = true) async throws -> T {
    try await send(path: path, method: "POST", body: Data("{}".utf8), authenticated: authenticated)
  }

  func postMultipart<T: Decodable>(
    _ path: String,
    fileName: String,
    mimeType: String,
    fileData: Data,
    fieldName: String = "file",
    extraFields: [String: String] = [:],
    authenticated: Bool = true
  ) async throws -> T {
    let boundary = "Boundary-\(UUID().uuidString)"
    var body = Data()
    for (key, value) in extraFields {
      body.appendString("--\(boundary)\r\n")
      body.appendString("Content-Disposition: form-data; name=\"\(key)\"\r\n\r\n")
      body.appendString("\(value)\r\n")
    }
    body.appendString("--\(boundary)\r\n")
    body.appendString(
      "Content-Disposition: form-data; name=\"\(fieldName)\"; filename=\"\(fileName)\"\r\n"
    )
    body.appendString("Content-Type: \(mimeType)\r\n\r\n")
    body.append(fileData)
    body.appendString("\r\n--\(boundary)--\r\n")

    var request = URLRequest(url: try url(for: path))
    request.httpMethod = "POST"
    request.setValue("application/json", forHTTPHeaderField: "Accept")
    request.setValue("multipart/form-data; boundary=\(boundary)", forHTTPHeaderField: "Content-Type")
    applyAuth(&request, authenticated: authenticated)
    request.httpBody = body
    return try await perform(request)
  }

  private func send<T: Decodable>(
    path: String,
    method: String,
    body: Data?,
    authenticated: Bool
  ) async throws -> T {
    var request = URLRequest(url: try url(for: path))
    request.httpMethod = method
    request.setValue("application/json", forHTTPHeaderField: "Accept")
    if let body {
      request.setValue("application/json", forHTTPHeaderField: "Content-Type")
      request.httpBody = body
    }
    applyAuth(&request, authenticated: authenticated)
    return try await perform(request)
  }

  private func applyAuth(_ request: inout URLRequest, authenticated: Bool) {
    if authenticated, let accessToken {
      request.setValue("\(tokenType) \(accessToken)", forHTTPHeaderField: "Authorization")
    }
  }

  private func perform<T: Decodable>(_ request: URLRequest) async throws -> T {
    let (data, response) = try await session.data(for: request)

    guard let http = response as? HTTPURLResponse else {
      throw ClipAPIError.invalidResponse
    }

    switch http.statusCode {
    case 401:
      throw ClipAPIError.unauthorized
    case 404:
      throw ClipAPIError.notFound
    case 200...299:
      break
    default:
      throw ClipAPIError.requestFailed(
        statusCode: http.statusCode,
        message: ClipAPIError.message(from: data)
      )
    }

    do {
      return try JSONDecoder().decode(T.self, from: data)
    } catch {
      throw ClipAPIError.decodingFailed
    }
  }

  private func url(for path: String) throws -> URL {
    let base = baseURL.absoluteString.trimmingCharacters(in: CharacterSet(charactersIn: "/"))
    let suffix = path.hasPrefix("/") ? path : "/\(path)"
    guard let url = URL(string: base + suffix) else {
      throw ClipAPIError.invalidResponse
    }
    return url
  }

  private static func makeSession() -> URLSession {
    let configuration = URLSessionConfiguration.ephemeral
    configuration.timeoutIntervalForRequest = 30
    configuration.waitsForConnectivity = true
    return URLSession(configuration: configuration)
  }
}

private extension Data {
  mutating func appendString(_ value: String) {
    if let data = value.data(using: .utf8) {
      append(data)
    }
  }
}
