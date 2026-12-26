import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { AppState } from 'react-native';
import AppUpdate from '../modules/app-update';
import type { UpdateStatus } from '../modules/app-update';
import { useSnackbar } from '../components/Snackbar';
import { getAppState, setAppState } from './db';
import { openStoreListing } from './review';
import { shouldPromptForUpdate } from './updatePolicy';

const RESTART_SNACKBAR_MS = 15000;

interface AppUpdateValue {
  status: UpdateStatus;
  /** Opens Google's update sheet, or the Play Store listing if that fails. */
  startUpdate: () => Promise<void>;
  /** Installs the downloaded update. The app restarts. */
  restartToUpdate: () => Promise<void>;
}

const AppUpdateContext = createContext<AppUpdateValue>({
  status: 'none',
  startUpdate: async () => {},
  restartToUpdate: async () => {},
});

/** Fails on sideloaded builds and phones without Google Play: treat as no update. */
async function readStatus(): Promise<UpdateStatus> {
  try {
    return (await AppUpdate?.getStatusAsync()) ?? 'none';
  } catch {
    return 'none';
  }
}

/**
 * Offers Play Store updates. Checks on launch and when the app comes back to
 * the foreground; the sheet itself only opens on launch, so it can't interrupt
 * someone who switched away to read a number off their meter.
 */
export function AppUpdateProvider({ children }: { children: ReactNode }) {
  const snackbar = useSnackbar();
  const [status, setStatus] = useState<UpdateStatus>('none');

  const restartToUpdate = useCallback(async () => {
    try {
      await AppUpdate?.completeAsync();
    } catch {
      snackbar.show('Could not install the update. Please try again.', { kind: 'error' });
      setStatus(await readStatus());
    }
  }, [snackbar]);

  const startUpdate = useCallback(async () => {
    try {
      if (await AppUpdate?.startAsync()) setStatus('downloading');
    } catch {
      if (!(await openStoreListing())) snackbar.show('Could not open the Play Store.', { kind: 'error' });
    }
  }, [snackbar]);

  useEffect(() => {
    if (!AppUpdate) return;

    const checkOnLaunch = async () => {
      const next = await readStatus();
      setStatus(next);
      try {
        const now = new Date();
        if (!shouldPromptForUpdate(next, await getAppState('update_last_prompted_at'), now)) return;
        await setAppState('update_last_prompted_at', now.toISOString());
        if (await AppUpdate?.startAsync()) setStatus('downloading');
      } catch {
        // Nobody asked for this prompt, so failing quietly is right. Settings still offers it.
      }
    };
    void checkOnLaunch();

    const progress = AppUpdate.addListener('onStatusChange', ({ status: next }) => {
      // "none" may be a failed or cancelled download, so ask Play what is still on offer.
      if (next === 'none') void readStatus().then(setStatus);
      else setStatus(next);
    });
    const foreground = AppState.addEventListener('change', (state) => {
      if (state === 'active') void readStatus().then(setStatus);
    });
    return () => {
      progress.remove();
      foreground.remove();
    };
  }, []);

  useEffect(() => {
    if (status !== 'downloaded') return;
    snackbar.show('Update ready. Restart when you are done.', {
      kind: 'info',
      action: { label: 'Restart', onPress: () => void restartToUpdate() },
      durationMs: RESTART_SNACKBAR_MS,
    });
  }, [status, snackbar, restartToUpdate]);

  const value = useMemo(() => ({ status, startUpdate, restartToUpdate }), [status, startUpdate, restartToUpdate]);

  return <AppUpdateContext.Provider value={value}>{children}</AppUpdateContext.Provider>;
}

export function useAppUpdate(): AppUpdateValue {
  return useContext(AppUpdateContext);
}
