package com.watchtogether.utils

sealed class NetworkResult<T>(
    val data: T? = null,
    val message: String? = null
) {
    class Success<T>(data: T) : NetworkResult<T>(data)
    class Error<T>(message: String, data: T? = null) : NetworkResult<T>(data, message)
    class Loading<T> : NetworkResult<T>()
}

object Constants {
    const val BASE_URL = "https://api.watchtogether.app/v1/"
    const val SIGNALING_SERVER_URL = "wss://signaling.watchtogether.app/ws"
    const val DEFAULT_STUN_SERVER = "stun:stun.l.google.com:19302"
    
    // WebRTC / MediaProjection Service Intent Actions (Phase 2)
    const val ACTION_START_SCREEN_SHARE = "com.watchtogether.action.START_SCREEN_SHARE"
    const val ACTION_STOP_SCREEN_SHARE = "com.watchtogether.action.STOP_SCREEN_SHARE"
    const val NOTIFICATION_CHANNEL_ID = "screen_share_channel"
    const val NOTIFICATION_ID = 1001
}
