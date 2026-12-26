import { NativeModule, requireOptionalNativeModule } from 'expo';

export type UpdateStatus = 'none' | 'available' | 'downloading' | 'downloaded';

type AppUpdateEvents = {
  /** Download progress. "none" means it failed, was cancelled or was installed. */
  onStatusChange: (event: { status: Exclude<UpdateStatus, 'available'> }) => void;
};

declare class AppUpdateModule extends NativeModule<AppUpdateEvents> {
  getStatusAsync(): Promise<UpdateStatus>;
  startAsync(): Promise<boolean>;
  completeAsync(): Promise<void>;
}

/** Null on iOS, web, and builds made before this module was added. */
export default requireOptionalNativeModule<AppUpdateModule>('AppUpdate');
