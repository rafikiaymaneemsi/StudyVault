import ExpoModulesCore

public class DocumentEngineModule: Module {
  public func definition() -> ModuleDefinition {
    Name("DocumentEngine")
    Function("isAvailable") { () -> Bool in return true }
    AsyncFunction("detectDocument") { (imagePath: String) -> [String: Any] in
      return DocumentEngineBridge.detectCorners(atPath: imagePath) as? [String: Any] ?? ["found": false, "reason": "native_error"]
    }
    AsyncFunction("correctPerspective") { (imagePath: String, corners: [String: Any], outputPath: String) -> [String: Any] in
      func p(_ name: String, _ axis: String) -> Double { ((corners[name] as? [String: Any])?[axis] as? NSNumber)?.doubleValue ?? 0 }
      var reason: NSString?
      let result = DocumentEngineBridge.correctPerspective(atPath: imagePath, tlx:p("tl","x"), tly:p("tl","y"), trx:p("tr","x"), tryY:p("tr","y"), brx:p("br","x"), bry:p("br","y"), blx:p("bl","x"), bly:p("bl","y"), outputPath: outputPath, reason: &reason)
      if result == nil { throw NSError(domain: "DocumentEngine", code: 1, userInfo: [NSLocalizedDescriptionKey: reason ?? "warp_failed"]) }
      return ["uri": result ?? outputPath]
    }
  }
}
