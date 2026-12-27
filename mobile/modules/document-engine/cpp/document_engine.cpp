#include "document_engine.hpp"
#include <algorithm>
#include <cmath>
#include <vector>
#include <opencv2/core.hpp>
#include <opencv2/imgcodecs.hpp>
#include <opencv2/imgproc.hpp>

namespace studyvault {
namespace {
static bool validCorner(const PointD& p, int w, int h) { return p.x >= 0 && p.y >= 0 && p.x <= w - 1 && p.y <= h - 1; }
static double dist(const PointD& a, const PointD& b) { const double dx=a.x-b.x, dy=a.y-b.y; return std::sqrt(dx*dx+dy*dy); }
static std::vector<PointD> orderCorners(const std::vector<PointD>& pts) {
  std::vector<PointD> out = pts;
  std::sort(out.begin(), out.end(), [](const PointD& a, const PointD& b){ return (a.x+a.y) < (b.x+b.y); });
  PointD tl = out.front(), br = out.back();
  std::vector<PointD> mid; for (auto& p: out) if (!((p.x==tl.x&&p.y==tl.y)||(p.x==br.x&&p.y==br.y))) mid.push_back(p);
  if (mid.size()!=2) return pts;
  PointD tr = (mid[0].x > mid[1].x) ? mid[0] : mid[1];
  PointD bl = (mid[0].x > mid[1].x) ? mid[1] : mid[0];
  if (tr.y > bl.y && tr.x < bl.x) std::swap(tr, bl);
  return {tl,tr,br,bl};
}
static bool isConvexQuad(const std::vector<cv::Point2f>& pts){ std::vector<cv::Point> ip; for(auto&p:pts) ip.emplace_back((int)p.x,(int)p.y); return cv::isContourConvex(ip); }
}

Corners detectDocumentCorners(const std::string& imagePath) {
  Corners result; cv::Mat src = cv::imread(imagePath, cv::IMREAD_COLOR);
  if (src.empty()) { result.reason = "image_not_readable"; return result; }
  const int origW=src.cols, origH=src.rows; cv::Mat resized=src; double scale=1.0; const int maxDim=std::max(origW,origH);
  if (maxDim>1280) { scale = 1280.0/maxDim; cv::resize(src,resized,cv::Size(),scale,scale,cv::INTER_AREA); }
  cv::Mat gray, blur, edges; cv::cvtColor(resized,gray,cv::COLOR_BGR2GRAY); cv::GaussianBlur(gray,blur,cv::Size(5,5),0);
  cv::Canny(blur,edges,50,150); cv::dilate(edges,edges,cv::getStructuringElement(cv::MORPH_RECT,cv::Size(3,3)));
  std::vector<std::vector<cv::Point>> contours; cv::findContours(edges,contours,cv::RETR_EXTERNAL,cv::CHAIN_APPROX_SIMPLE);
  if (contours.empty()) { result.reason="no_contours"; return result; }
  std::sort(contours.begin(),contours.end(),[](auto&a,auto&b){return cv::contourArea(a)>cv::contourArea(b);});
  const double imageArea = (double)resized.cols*resized.rows; double bestScore=0; std::vector<cv::Point2f> bestQuad;
  for (size_t i=0;i<std::min<size_t>(contours.size(),8);i++){
    double area=cv::contourArea(contours[i]); if(area < imageArea*0.15) continue;
    double peri=cv::arcLength(contours[i],true); std::vector<cv::Point> approx; cv::approxPolyDP(contours[i],approx,0.02*peri,true);
    if (approx.size()!=4) continue; std::vector<cv::Point2f> quad; for(auto&p:approx) quad.emplace_back((float)p.x,(float)p.y);
    if(!isConvexQuad(quad)) continue; double score=area/imageArea; if(score>bestScore){bestScore=score; bestQuad=quad;}
  }
  if (bestQuad.size()!=4) { result.reason="no_document_quad"; return result; }
  std::vector<PointD> pts; for(auto&p:bestQuad) pts.push_back({p.x/scale,p.y/scale}); pts=orderCorners(pts);
  for(auto&p:pts) if(!validCorner(p,origW,origH)){ result.reason="corner_out_of_bounds"; return result; }
  result.found=true; result.confidence=std::min(1.0,bestScore); result.tl=pts[0]; result.tr=pts[1]; result.br=pts[2]; result.bl=pts[3]; return result;
}

std::string correctPerspectiveToFile(const std::string& imagePath, const Corners& corners, const std::string& outputPath, std::string& reason) {
  cv::Mat src=cv::imread(imagePath,cv::IMREAD_COLOR); if(src.empty()){reason="image_not_readable"; return "";}
  if(!corners.found){reason="corners_not_found"; return "";}
  const std::vector<PointD> pts={corners.tl,corners.tr,corners.br,corners.bl}; for(auto&p:pts) if(!validCorner(p,src.cols,src.rows)){reason="corner_out_of_bounds"; return "";}
  const double wTop=dist(corners.tl,corners.tr), wBottom=dist(corners.bl,corners.br), hLeft=dist(corners.tl,corners.bl), hRight=dist(corners.tr,corners.br);
  const int dstW=(int)std::max(wTop,wBottom), dstH=(int)std::max(hLeft,hRight); if(dstW<100||dstH<100){reason="target_too_small"; return "";}
  std::vector<cv::Point2f> srcPts={{(float)corners.tl.x,(float)corners.tl.y},{(float)corners.tr.x,(float)corners.tr.y},{(float)corners.br.x,(float)corners.br.y},{(float)corners.bl.x,(float)corners.bl.y}};
  std::vector<cv::Point2f> dstPts={{0,0},{(float)dstW-1,0},{(float)dstW-1,(float)dstH-1},{0,(float)dstH-1}};
  cv::Mat M=cv::getPerspectiveTransform(srcPts,dstPts); if(M.empty()){reason="homography_failed"; return "";}
  cv::Mat warped; cv::warpPerspective(src,warped,M,cv::Size(dstW,dstH)); if(warped.empty()){reason="warp_failed"; return "";}
  if(!cv::imwrite(outputPath,warped)){reason="write_failed"; return "";} return outputPath;
}
} // namespace studyvault
