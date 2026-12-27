package expo.modules.documentengine

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class DocumentEngineModule : Module() {
  companion object {
    init {
      try { System.loadLibrary("document_engine") } catch (_: Throwable) { }
    }
  }

  private external fun detectCornersNative(imagePath: String): DoubleArray
  private external fun correctPerspectiveNative(
    imagePath: String,
    tlx: Double, tly: Double, trx: Double, try_: Double,
    brx: Double, bry: Double, blx: Double, bly: Double,
    outPath: String
  ): String

  override fun definition() = ModuleDefinition {
    Name("DocumentEngine")

    Function("isAvailable") {
      return@Function try { System.loadLibrary("document_engine"); true } catch (_: Throwable) { false }
    }

    AsyncFunction("detectDocument") { imagePath: String ->
      val arr = detectCornersNative(imagePath)
      val found = arr.getOrNull(0)?.toInt() == 1
      if (!found) {
        return@AsyncFunction mapOf("found" to false, "reason" to "no_document_quad")
      }
      return@AsyncFunction mapOf(
        "found" to true,
        "confidence" to (arr.getOrNull(9) ?: 0.0),
        "corners" to mapOf(
          "tl" to mapOf("x" to arr[1], "y" to arr[2]),
          "tr" to mapOf("x" to arr[3], "y" to arr[4]),
          "br" to mapOf("x" to arr[5], "y" to arr[6]),
          "bl" to mapOf("x" to arr[7], "y" to arr[8])
        )
      )
    }

    AsyncFunction("correctPerspective") { imagePath: String, corners: Map<String, Any?>, outputPath: String ->
      fun p(name: String, axis: String): Double {
        val pt = corners[name] as? Map<*, *> ?: throw IllegalArgumentException("missing_corner_$name")
        val v = pt[axis] ?: throw IllegalArgumentException("missing_${name}_$axis")
        return (v as Number).toDouble()
      }
      val result = correctPerspectiveNative(
        imagePath,
        p("tl","x"), p("tl","y"),
        p("tr","x"), p("tr","y"),
        p("br","x"), p("br","y"),
        p("bl","x"), p("bl","y"),
        outputPath
      )
      if (result.startsWith("ERROR:")) throw IllegalStateException(result.removePrefix("ERROR:"))
      return@AsyncFunction mapOf("uri" to result)
    }
  }
}
