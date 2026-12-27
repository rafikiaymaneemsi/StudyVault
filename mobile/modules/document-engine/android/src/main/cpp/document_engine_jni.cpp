#include <jni.h>
#include <string>
#include "document_engine.hpp"

extern "C" JNIEXPORT jdoubleArray JNICALL
Java_expo_modules_documentengine_DocumentEngineModule_detectCornersNative(
    JNIEnv* env, jobject /*thiz*/, jstring imagePath) {
  const char* pathChars = env->GetStringUTFChars(imagePath, nullptr);
  std::string path = pathChars ? pathChars : "";
  env->ReleaseStringUTFChars(imagePath, pathChars);
  studyvault::Corners c = studyvault::detectDocumentCorners(path);
  jdoubleArray out = env->NewDoubleArray(10);
  double vals[10] = { c.found ? 1.0 : 0.0, c.tl.x, c.tl.y, c.tr.x, c.tr.y, c.br.x, c.br.y, c.bl.x, c.bl.y, c.confidence };
  env->SetDoubleArrayRegion(out, 0, 10, vals);
  return out;
}

extern "C" JNIEXPORT jstring JNICALL
Java_expo_modules_documentengine_DocumentEngineModule_correctPerspectiveNative(
    JNIEnv* env, jobject /*thiz*/, jstring imagePath,
    jdouble tlx, jdouble tly, jdouble trx, jdouble try_, jdouble brx, jdouble bry, jdouble blx, jdouble bly,
    jstring outPath) {
  const char* pathChars = env->GetStringUTFChars(imagePath, nullptr);
  const char* outChars = env->GetStringUTFChars(outPath, nullptr);
  std::string path = pathChars ? pathChars : "";
  std::string out = outChars ? outChars : "";
  env->ReleaseStringUTFChars(imagePath, pathChars);
  env->ReleaseStringUTFChars(outPath, outChars);

  studyvault::Corners c; c.found = true; c.tl={tlx,tly}; c.tr={trx,try_}; c.br={brx,bry}; c.bl={blx,bly};
  std::string reason; std::string result = studyvault::correctPerspectiveToFile(path, c, out, reason);
  if (result.empty()) return env->NewStringUTF((std::string("ERROR:") + reason).c_str());
  return env->NewStringUTF(result.c_str());
}
