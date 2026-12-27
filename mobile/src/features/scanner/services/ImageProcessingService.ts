import * as ImageManipulator from 'expo-image-manipulator';

type CropPixels = { originX: number; originY: number; width: number; height: number };
type ProcessOptions = {
  rotation?: number; // 0/90/180/270
  cropPixels?: CropPixels;
};

export const ImageProcessingService = {
  async rotate(uri: string): Promise<string> {
    const result = await ImageManipulator.manipulateAsync(uri, [{ rotate: 90 }], { compress: 0.9, format: ImageManipulator.SaveFormat.JPEG });
    return result.uri;
  },

  async flip(uri: string, horizontal: boolean): Promise<string> {
    const result = await ImageManipulator.manipulateAsync(
      uri,
      [{ flip: horizontal ? ImageManipulator.FlipType.Horizontal : ImageManipulator.FlipType.Vertical }],
      { compress: 0.9, format: ImageManipulator.SaveFormat.JPEG }
    );
    return result.uri;
  },

  async process(uri: string, opts: ProcessOptions): Promise<string> {
    const actions: ImageManipulator.Action[] = [];
    if (opts.cropPixels) actions.push({ crop: opts.cropPixels });
    if (opts.rotation) actions.push({ rotate: opts.rotation });
    if (actions.length === 0) return uri;
    const result = await ImageManipulator.manipulateAsync(uri, actions, { compress: 0.9, format: ImageManipulator.SaveFormat.JPEG });
    return result.uri;
  },
};
