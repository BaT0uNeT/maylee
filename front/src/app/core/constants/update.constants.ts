import { Capacitor } from '@capacitor/core';

import { environment } from '../../../environments/environment';

export const RELEASES_URL = `${environment.repositoryUrl}/releases`;
const LATEST_RELEASE_URL = `${RELEASES_URL}/latest/download`;
const IS_IOS = Capacitor.getPlatform() === 'ios';

// L'IPA est ajouté à la release après l'APK : l'iPhone a son propre fichier de version, publié avec lui
export const VERSION_URL = `${LATEST_RELEASE_URL}/${IS_IOS ? 'version-ios.json' : 'version.json'}`;
export const INSTALLER_URL = `${LATEST_RELEASE_URL}/${IS_IOS ? 'Maylee.ipa' : 'app-release.apk'}`;

export const FAILED_VERSION_KEY = 'failed-version';
