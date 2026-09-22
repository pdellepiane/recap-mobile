import ExpoModulesCore

public class RecapStoryVideoModule: Module {
  public func definition() -> ModuleDefinition {
    Name("RecapStoryVideo")

    AsyncFunction("createSlideshow") {
      (imagePaths: [String], outputPath: String, width: Int, height: Int, frameDurationMs: Int) -> String in
      try RecapStoryVideoEncoder.write(
        imagePaths: imagePaths,
        outputPath: outputPath,
        width: width,
        height: height,
        frameDurationMs: frameDurationMs
      )
      return outputPath
    }
  }
}
