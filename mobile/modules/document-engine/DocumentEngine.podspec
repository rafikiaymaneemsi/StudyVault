require "json"
package = JSON.parse(File.read(File.join(__dir__, "package.json")))
Pod::Spec.new do |s|
  s.name = "DocumentEngine"
  s.version = package["version"]
  s.summary = "StudyVault document engine (OpenCV)"
  s.license = { :type => "MIT" }
  s.author = "StudyVault"
  s.homepage = "https://example.invalid/document-engine"
  s.platforms = { :ios => "15.1" }
  s.source = { :git => "" }
  s.static_framework = true
  s.dependency "ExpoModulesCore"
  s.vendored_frameworks = "ios/opencv2.framework"
  s.frameworks = "Accelerate", "CoreGraphics", "CoreImage", "CoreVideo", "QuartzCore"
  s.libraries = "c++"
  s.source_files = "ios/**/*.{h,m,mm,swift}", "cpp/**/*.{hpp,cpp,h}"
  s.preserve_paths = "cpp/**/*.{hpp,cpp,h}", "ios/opencv2.framework"
  s.pod_target_xcconfig = { "CLANG_CXX_LANGUAGE_STANDARD" => "c++17" }
end
