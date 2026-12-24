import { environment } from '../../../environments/environment';

const LATEST_RELEASE_URL = `${environment.repositoryUrl}/releases/latest/download`;

export const VERSION_URL = `${LATEST_RELEASE_URL}/version.json`;
export const APK_URL = `${LATEST_RELEASE_URL}/app-release.apk`;
