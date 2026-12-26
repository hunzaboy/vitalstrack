package expo.modules.appupdate

import android.app.Activity
import com.google.android.play.core.appupdate.AppUpdateManager
import com.google.android.play.core.appupdate.AppUpdateManagerFactory
import com.google.android.play.core.appupdate.AppUpdateOptions
import com.google.android.play.core.install.InstallStateUpdatedListener
import com.google.android.play.core.install.model.AppUpdateType
import com.google.android.play.core.install.model.InstallStatus
import com.google.android.play.core.install.model.UpdateAvailability
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

private const val EVENT_STATUS = "onStatusChange"

private class AppUpdateException(cause: Throwable?) :
  CodedException("ERR_APP_UPDATE", "Google Play update request failed: ${cause?.message ?: "update not available"}", cause)

/**
 * Google Play "flexible" in-app updates: the download runs in the background
 * and nothing restarts until JS calls completeAsync(). The app must never
 * restart by itself, because someone may be halfway through typing a reading.
 */
class AppUpdateModule : Module() {
  private val manager: AppUpdateManager by lazy {
    AppUpdateManagerFactory.create(appContext.reactContext ?: throw Exceptions.ReactContextLost())
  }

  private val listener = InstallStateUpdatedListener { state ->
    sendEvent(EVENT_STATUS, mapOf("status" to installStatusName(state.installStatus())))
  }

  override fun definition() = ModuleDefinition {
    Name("AppUpdate")

    Events(EVENT_STATUS)

    OnStartObserving {
      manager.registerListener(listener)
    }

    OnStopObserving {
      manager.unregisterListener(listener)
    }

    // "none" | "available" | "downloading" | "downloaded"
    AsyncFunction("getStatusAsync") { promise: Promise ->
      manager.appUpdateInfo.addOnCompleteListener { task ->
        if (!task.isSuccessful) {
          promise.reject(AppUpdateException(task.exception))
          return@addOnCompleteListener
        }
        val info = task.result
        val installStatus = installStatusName(info.installStatus())
        promise.resolve(
          when {
            installStatus != "none" -> installStatus
            info.updateAvailability() == UpdateAvailability.UPDATE_AVAILABLE &&
              info.isUpdateTypeAllowed(AppUpdateType.FLEXIBLE) -> "available"
            else -> "none"
          }
        )
      }
    }

    // Shows Google's update sheet. Resolves true if the person accepted.
    AsyncFunction("startAsync") { promise: Promise ->
      manager.appUpdateInfo.addOnCompleteListener { task ->
        val activity = appContext.currentActivity
        if (!task.isSuccessful || activity == null) {
          promise.reject(AppUpdateException(task.exception))
          return@addOnCompleteListener
        }
        val info = task.result
        // The offer may have gone since the last check. JS falls back to the store listing.
        if (info.updateAvailability() != UpdateAvailability.UPDATE_AVAILABLE ||
          !info.isUpdateTypeAllowed(AppUpdateType.FLEXIBLE)
        ) {
          promise.reject(AppUpdateException(null))
          return@addOnCompleteListener
        }
        val flow = manager.startUpdateFlow(
          info,
          activity,
          AppUpdateOptions.defaultOptions(AppUpdateType.FLEXIBLE)
        )
        flow.addOnCompleteListener { result ->
          if (result.isSuccessful) {
            promise.resolve(result.result == Activity.RESULT_OK)
          } else {
            promise.reject(AppUpdateException(result.exception))
          }
        }
      }
    }

    // Installs a downloaded update. The app restarts.
    AsyncFunction("completeAsync") { promise: Promise ->
      manager.completeUpdate().addOnCompleteListener { task ->
        if (task.isSuccessful) promise.resolve(null) else promise.reject(AppUpdateException(task.exception))
      }
    }
  }

  private fun installStatusName(status: Int): String = when (status) {
    InstallStatus.PENDING, InstallStatus.DOWNLOADING, InstallStatus.INSTALLING -> "downloading"
    InstallStatus.DOWNLOADED -> "downloaded"
    else -> "none"
  }
}
