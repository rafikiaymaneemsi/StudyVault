cmake_minimum_required(VERSION 3.22.1)
project(document_engine)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# OpenCV Android SDK path must be provided by CI/local env.
# Example: -DOpenCV_DIR=/opt/opencv-android-sdk/sdk/native/jni
if(NOT DEFINED OpenCV_DIR)
  set(OpenCV_DIR $ENV{OpenCV_DIR})
endif()
find_package(OpenCV REQUIRED)

add_library(
  document_engine
  SHARED
  ../cpp/document_engine.cpp
  src/main/cpp/document_engine_jni.cpp
)

target_include_directories(document_engine PRIVATE ../cpp ${OpenCV_INCLUDE_DIRS})
target_link_libraries(document_engine ${OpenCV_LIBS} log)
