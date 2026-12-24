import { environment } from '../../../environments/environment';

export const RELEASES_URL = `${environment.repositoryUrl}/releases`;
const LATEST_RELEASE_URL = `${RELEASES_URL}/latest/download`;

export const VERSION_URL = `${LATEST_RELEASE_URL}/version.json`;
export const APK_URL = `${LATEST_RELEASE_URL}/app-release.apk`;

export const FAILED_VERSION_KEY = 'failed-version';
