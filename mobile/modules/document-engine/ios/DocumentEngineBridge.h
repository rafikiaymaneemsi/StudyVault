#import <Foundation/Foundation.h>
@interface DocumentEngineBridge : NSObject
+ (NSDictionary *)detectCornersAtPath:(NSString *)imagePath;
+ (NSString *)correctPerspectiveAtPath:(NSString *)imagePath
                                   tlx:(double)tlx tly:(double)tly trx:(double)trx tryY:(double)tryY
                                   brx:(double)brx bry:(double)bry blx:(double)blx bly:(double)bly
                              outputPath:(NSString *)outputPath reason:(NSString **)reason;
@end
