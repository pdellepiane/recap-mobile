import SwiftUI

struct ClipGalleryScreen: View {
  @EnvironmentObject private var session: ClipSessionController
  @State private var photos: [ClipPhoto] = []
  @State private var isLoading = true

  private let columns = [GridItem(.flexible(), spacing: 8), GridItem(.flexible(), spacing: 8)]

  var body: some View {
    VStack(alignment: .leading, spacing: 12) {
      HStack {
        Button {
          session.goToEvent()
        } label: {
          Image(systemName: "chevron.left")
            .foregroundStyle(.white)
            .padding(10)
        }
        Text(ClipStrings.galleryTitle)
          .font(.headline)
          .foregroundStyle(.white)
        Spacer()
      }

      Text(ClipStrings.gallerySubtitle)
        .font(.footnote)
        .foregroundStyle(.white.opacity(0.65))
        .padding(.horizontal, 16)

      if isLoading {
        ProgressView().tint(.white).frame(maxWidth: .infinity, maxHeight: .infinity)
      } else if photos.isEmpty {
        Text(ClipStrings.galleryEmpty)
          .foregroundStyle(.white.opacity(0.7))
          .frame(maxWidth: .infinity, maxHeight: .infinity)
      } else {
        ScrollView {
          LazyVGrid(columns: columns, spacing: 8) {
            ForEach(photos) { photo in
              AsyncImage(url: URL(string: photo.imageUrl)) { phase in
                switch phase {
                case .success(let image):
                  image
                    .resizable()
                    .scaledToFill()
                    .blur(radius: photo.approved ? 0 : 24)
                case .failure:
                  Color.white.opacity(0.1)
                default:
                  Color.white.opacity(0.08)
                }
              }
              .frame(minHeight: 140)
              .clipped()
              .clipShape(RoundedRectangle(cornerRadius: 10))
              .overlay(alignment: .bottomLeading) {
                if !photo.approved {
                  Text(ClipStrings.pendingApproval)
                    .font(.caption2.weight(.semibold))
                    .padding(6)
                    .background(.black.opacity(0.55), in: Capsule())
                    .foregroundStyle(.white)
                    .padding(8)
                }
              }
            }
          }
          .padding(.horizontal, 16)
          .padding(.bottom, 24)
        }
      }
    }
    .task { await load() }
  }

  private func load() async {
    guard let event = session.event else { return }
    isLoading = true
    defer { isLoading = false }
    photos = (try? await ClipGuestAPI.shared.listPhotos(eventId: event.id)) ?? []
  }
}
