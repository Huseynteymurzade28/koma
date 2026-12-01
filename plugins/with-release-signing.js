// Signs release builds with Koma's own upload key when one is configured,
// so every APK on GitHub carries the same signature and installs over the
// last one. The key is never in the repo: Gradle reads it from properties,
// which CI passes as ORG_GRADLE_PROJECT_KOMA_* environment variables and a
// local build can set in ~/.gradle/gradle.properties:
//   KOMA_UPLOAD_STORE_FILE=/path/to/koma-upload.jks
//   KOMA_UPLOAD_STORE_PASSWORD=...
//   KOMA_UPLOAD_KEY_ALIAS=koma
//   KOMA_UPLOAD_KEY_PASSWORD=...
// Without them, release builds fall back to the debug key as before.
const { withAppBuildGradle } = require('expo/config-plugins');

const RELEASE_CONFIG = `
        release {
            if (findProperty('KOMA_UPLOAD_STORE_FILE')) {
                storeFile file(findProperty('KOMA_UPLOAD_STORE_FILE'))
                storePassword findProperty('KOMA_UPLOAD_STORE_PASSWORD')
                keyAlias findProperty('KOMA_UPLOAD_KEY_ALIAS')
                keyPassword findProperty('KOMA_UPLOAD_KEY_PASSWORD')
            }
        }`;

module.exports = function withReleaseSigning(config) {
  return withAppBuildGradle(config, (cfg) => {
    let src = cfg.modResults.contents;
    if (src.includes('KOMA_UPLOAD_STORE_FILE')) return cfg;
    const debugConfig = /(signingConfigs\s*\{\s*debug\s*\{[^}]*\})/;
    if (!debugConfig.test(src)) throw new Error('with-release-signing: signingConfigs block not found in app/build.gradle');
    src = src.replace(debugConfig, `$1${RELEASE_CONFIG}`);
    const releaseType = /(buildTypes\s*\{[\s\S]*?release\s*\{[\s\S]*?)signingConfig signingConfigs\.debug/;
    if (!releaseType.test(src)) throw new Error('with-release-signing: release build type not found in app/build.gradle');
    src = src.replace(
      releaseType,
      "$1signingConfig findProperty('KOMA_UPLOAD_STORE_FILE') ? signingConfigs.release : signingConfigs.debug",
    );
    cfg.modResults.contents = src;
    return cfg;
  });
};
