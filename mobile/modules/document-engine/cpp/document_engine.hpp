#pragma once
#include <string>

namespace studyvault {

struct PointD { double x = 0; double y = 0; };
struct Corners {
  PointD tl; PointD tr; PointD br; PointD bl;
  bool found = false;
  double confidence = 0.0;
  std::string reason;
};

Corners detectDocumentCorners(const std::string& imagePath);
std::string correctPerspectiveToFile(const std::string& imagePath, const Corners& corners, const std::string& outputPath, std::string& reason);

} // namespace studyvault
