#!/bin/sh
set -eu
CONFIG_FILE="$SRCROOT/App/GoogleService-Info.plist"
if [ -f "$CONFIG_FILE" ]; then
  cp "$CONFIG_FILE" "$TARGET_BUILD_DIR/$UNLOCALIZED_RESOURCES_FOLDER_PATH/GoogleService-Info.plist"
elif [ "$CONFIGURATION" = "Release" ]; then
  echo "error: Add GoogleService-Info.plist for com.flexoramind.life and run npm run ios:configure before a release."
  exit 1
else
  echo "warning: Firebase iOS configuration missing. This build is for compilation checks only."
fi
