#import "DocumentEngineBridge.h"
#include "../cpp/document_engine.hpp"

@implementation DocumentEngineBridge
+ (NSDictionary *)detectCornersAtPath:(NSString *)imagePath {
  studyvault::Corners c = studyvault::detectDocumentCorners(std::string([imagePath UTF8String]));
  if (!c.found) return @{ @"found": @NO, @"reason": [NSString stringWithUTF8String:c.reason.c_str()] };
  return @{ @"found": @YES, @"confidence": @(c.confidence), @"corners": @{ @"tl": @{@"x":@(c.tl.x),@"y":@(c.tl.y)}, @"tr": @{@"x":@(c.tr.x),@"y":@(c.tr.y)}, @"br": @{@"x":@(c.br.x),@"y":@(c.br.y)}, @"bl": @{@"x":@(c.bl.x),@"y":@(c.bl.y)} } };
}
+ (NSString *)correctPerspectiveAtPath:(NSString *)imagePath tlx:(double)tlx tly:(double)tly trx:(double)trx tryY:(double)tryY brx:(double)brx bry:(double)bry blx:(double)blx bly:(double)bly outputPath:(NSString *)outputPath reason:(NSString **)reason {
  studyvault::Corners c; c.found=true; c.tl={tlx,tly}; c.tr={trx,tryY}; c.br={brx,bry}; c.bl={blx,bly};
  std::string why; std::string result = studyvault::correctPerspectiveToFile(std::string([imagePath UTF8String]), c, std::string([outputPath UTF8String]), why);
  if (result.empty()) { if (reason) *reason=[NSString stringWithUTF8String:why.c_str()]; return nil; }
  return [NSString stringWithUTF8String:result.c_str()];
}
@end
