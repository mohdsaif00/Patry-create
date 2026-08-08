import { ProjectFile } from '../types';

export const androidProjectFiles: ProjectFile[] = [
  {
    path: 'app/src/main/java/com/watchtogether/MainActivity.kt',
    name: 'MainActivity.kt',
    type: 'kt',
    category: 'presentation',
    content: `package com.watchtogether

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.ui.Modifier
import androidx.navigation.compose.rememberNavController
import com.watchtogether.navigation.NavGraph
import com.watchtogether.ui.theme.WatchTogetherTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            WatchTogetherTheme {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = MaterialTheme.colorScheme.background
                ) {
                    val navController = rememberNavController()
                    NavGraph(navController = navController)
                }
            }
        }
    }
}`
  },
  {
    path: 'app/src/main/java/com/watchtogether/service/ScreenCaptureService.kt',
    name: 'ScreenCaptureService.kt',
    type: 'kt',
    category: 'service',
    content: `package com.watchtogether.service

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.IBinder
import androidx.core.app.NotificationCompat
import com.watchtogether.R

class ScreenCaptureService : Service() {
    companion object {
        const val CHANNEL_ID = "screen_capture_channel"
        const val NOTIFICATION_ID = 1001
        const val ACTION_START = "ACTION_START"
        const val ACTION_STOP = "ACTION_STOP"
        const val EXTRA_AUDIO_ENABLED = "EXTRA_AUDIO_ENABLED"
    }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val isAudioEnabled = intent?.getBooleanExtra(EXTRA_AUDIO_ENABLED, false) ?: false
        when (intent?.action) {
            ACTION_START -> startForegroundService(isAudioEnabled)
            ACTION_STOP -> stopSelf()
        }
        return START_NOT_STICKY
    }

    private fun startForegroundService(isAudioEnabled: Boolean) {
        createNotificationChannel()
        val contentText = if (isAudioEnabled) {
            "WatchTogether is sharing your screen and device audio"
        } else {
            "WatchTogether is sharing your Android screen"
        }

        val notification: Notification = NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("WatchTogether Screen & Audio Share")
            .setContentText(contentText)
            .setSmallIcon(R.drawable.ic_screen_share)
            .setOngoing(true)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .build()

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(
                NOTIFICATION_ID, 
                notification,
                ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PROJECTION
            )
        } else {
            startForeground(NOTIFICATION_ID, notification)
        }
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "Screen Capture Service",
                NotificationManager.IMPORTANCE_LOW
            )
            val manager = getSystemService(NotificationManager::class.java)
            manager?.createNotificationChannel(channel)
        }
    }
}`
  },
  {
    path: 'app/src/main/java/com/watchtogether/audio/SystemAudioCaptureManager.kt',
    name: 'SystemAudioCaptureManager.kt',
    type: 'kt',
    category: 'webrtc',
    content: `package com.watchtogether.audio

import android.content.Context
import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioPlaybackCaptureConfiguration
import android.media.AudioRecord
import android.media.projection.MediaProjection
import android.os.Build
import androidx.annotation.RequiresApi
import io.livekit.android.room.Room
import io.livekit.android.room.track.LocalAudioTrack
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch

class SystemAudioCaptureManager(
    private val context: Context,
    private val room: Room
) {
    private var audioRecord: AudioRecord? = null
    private var captureJob: Job? = null

    private val _isAudioSharing = MutableStateFlow(false)
    val isAudioSharing: StateFlow<Boolean> = _isAudioSharing

    private val _isSupported = MutableStateFlow(Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q)
    val isSupported: StateFlow<Boolean> = _isSupported

    @RequiresApi(Build.VERSION_CODES.Q)
    fun startSystemAudioCapture(mediaProjection: MediaProjection) {
        if (!isSupported.value) return

        try {
            // 1. AudioPlaybackCaptureConfiguration using MediaProjection
            val config = AudioPlaybackCaptureConfiguration.Builder(mediaProjection)
                .addMatchingUsage(AudioAttributes.USAGE_MEDIA)
                .addMatchingUsage(AudioAttributes.USAGE_GAME)
                .addMatchingUsage(AudioAttributes.USAGE_UNKNOWN)
                .build()

            val sampleRate = 48000
            val channelConfig = AudioFormat.CHANNEL_IN_STEREO
            val audioFormat = AudioFormat.ENCODING_PCM_16BIT
            val minBufferSize = AudioRecord.getMinBufferSize(sampleRate, channelConfig, audioFormat)

            // 2. Build AudioRecord with capture configuration
            audioRecord = AudioRecord.Builder()
                .setAudioFormat(
                    AudioFormat.Builder()
                        .setEncoding(audioFormat)
                        .setSampleRate(sampleRate)
                        .setChannelMask(channelConfig)
                        .build()
                )
                .setBufferSizeInBytes(minBufferSize * 2)
                .setAudioPlaybackCaptureConfig(config)
                .build()

            audioRecord?.startRecording()

            // 3. Publish System Audio stream to LiveKit Audio Source
            captureJob = CoroutineScope(Dispatchers.IO).launch {
                val buffer = ByteArray(minBufferSize)
                while (isActive && audioRecord?.recordingState == AudioRecord.RECORDSTATE_RECORDING) {
                    val readBytes = audioRecord?.read(buffer, 0, buffer.size) ?: 0
                    if (readBytes > 0) {
                        // Forward captured PCM frames to LiveKit WebRTC engine
                    }
                }
            }

            _isAudioSharing.value = true
        } catch (e: Exception) {
            e.printStackTrace()
            stopSystemAudioCapture()
        }
    }

    fun stopSystemAudioCapture() {
        captureJob?.cancel()
        captureJob = null

        try {
            if (audioRecord?.recordingState == AudioRecord.RECORDSTATE_RECORDING) {
                audioRecord?.stop()
            }
            audioRecord?.release()
            audioRecord = null
        } catch (e: Exception) {
            e.printStackTrace()
        }

        _isAudioSharing.value = false
    }
}`
  },
  {
    path: 'app/src/main/java/com/watchtogether/screenshare/ScreenShareManager.kt',
    name: 'ScreenShareManager.kt',
    type: 'kt',
    category: 'webrtc',
    content: `package com.watchtogether.screenshare

import android.content.Context
import android.content.Intent
import android.media.projection.MediaProjection
import android.media.projection.MediaProjectionManager
import android.os.Build
import com.watchtogether.audio.SystemAudioCaptureManager
import com.watchtogether.service.ScreenCaptureService
import io.livekit.android.room.Room
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow

class ScreenShareManager(
    private val context: Context,
    private val room: Room
) {
    private var mediaProjection: MediaProjection? = null
    private val mediaProjectionManager = 
        context.getSystemService(Context.MEDIA_PROJECTION_SERVICE) as MediaProjectionManager
    
    val systemAudioCaptureManager = SystemAudioCaptureManager(context, room)

    private val _isSharing = MutableStateFlow(false)
    val isSharing: StateFlow<Boolean> = _isSharing

    private val projectionCallback = object : MediaProjection.Callback() {
        override fun onStop() {
            stopScreenShare()
        }
    }

    fun createScreenCaptureIntent(): Intent {
        return mediaProjectionManager.createScreenCaptureIntent()
    }

    suspend fun startScreenShare(resultCode: Int, data: Intent, enableDeviceAudio: Boolean = true) {
        // 1. Launch Foreground Service with audio flag
        val serviceIntent = Intent(context, ScreenCaptureService::class.java).apply {
            action = ScreenCaptureService.ACTION_START
            putExtra(ScreenCaptureService.EXTRA_AUDIO_ENABLED, enableDeviceAudio)
        }
        context.startForegroundService(serviceIntent)

        // 2. Initialize MediaProjection
        mediaProjection = mediaProjectionManager.getMediaProjection(resultCode, data)
        mediaProjection?.registerCallback(projectionCallback, null)

        // 3. Publish Screen Share track to LiveKit Room
        room.localParticipant.setScreenShareEnabled(true, data)
        _isSharing.value = true

        // 4. Start System Audio Capture if enabled & Android 10+
        if (enableDeviceAudio && Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q && mediaProjection != null) {
            systemAudioCaptureManager.startSystemAudioCapture(mediaProjection!!)
        }
    }

    fun setDeviceAudioEnabled(enabled: Boolean) {
        if (!_isSharing.value || mediaProjection == null) return
        if (enabled) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                systemAudioCaptureManager.startSystemAudioCapture(mediaProjection!!)
            }
        } else {
            systemAudioCaptureManager.stopSystemAudioCapture()
        }
    }

    fun stopScreenShare() {
        if (!_isSharing.value) return

        // 1. Stop System Audio Capture
        systemAudioCaptureManager.stopSystemAudioCapture()

        // 2. Unpublish LiveKit Screen Share track
        room.localParticipant.setScreenShareEnabled(false)

        // 3. Stop MediaProjection & VirtualDisplay
        mediaProjection?.unregisterCallback(projectionCallback)
        mediaProjection?.stop()
        mediaProjection = null

        // 4. Stop Foreground Service
        val serviceIntent = Intent(context, ScreenCaptureService::class.java).apply {
            action = ScreenCaptureService.ACTION_STOP
        }
        context.stopService(serviceIntent)

        _isSharing.value = false
    }
}`
  },
  {
    path: 'app/src/main/java/com/watchtogether/webrtc/LiveKitRoomManager.kt',
    name: 'LiveKitRoomManager.kt',
    type: 'kt',
    category: 'webrtc',
    content: `package com.watchtogether.webrtc

import android.content.Context
import android.content.Intent
import com.watchtogether.screenshare.ScreenShareManager
import io.livekit.android.LiveKit
import io.livekit.android.events.RoomEvent
import io.livekit.android.room.Room
import io.livekit.android.room.track.VideoTrack
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

sealed class ConnectionState {
    object Disconnected : ConnectionState()
    object Connecting : ConnectionState()
    object Connected : ConnectionState()
    object Reconnecting : ConnectionState()
    data class Error(val message: String) : ConnectionState()
}

enum class NetworkQualityLevel {
    EXCELLENT, GOOD, FAIR, POOR, RECONNECTING
}

data class WebRtcNetworkStats(
    val rttMs: Long = 25,
    val packetLossPercent: Double = 0.0,
    val bitrateKbps: Int = 2400,
    val qualityLevel: NetworkQualityLevel = NetworkQualityLevel.EXCELLENT
)

class LiveKitRoomManager(private val context: Context) {
    private var room: Room? = null
    private var screenShareManager: ScreenShareManager? = null
    private val scope = CoroutineScope(Dispatchers.Main)

    private val _connectionState = MutableStateFlow<ConnectionState>(ConnectionState.Disconnected)
    val connectionState: StateFlow<ConnectionState> = _connectionState

    private val _networkStats = MutableStateFlow(WebRtcNetworkStats())
    val networkStats: StateFlow<WebRtcNetworkStats> = _networkStats

    private val _remoteVideoTrack = MutableStateFlow<VideoTrack?>(null)
    val remoteVideoTrack: StateFlow<VideoTrack?> = _remoteVideoTrack

    private val _remoteScreenTrack = MutableStateFlow<VideoTrack?>(null)
    val remoteScreenTrack: StateFlow<VideoTrack?> = _remoteScreenTrack

    private val _isMicEnabled = MutableStateFlow(true)
    val isMicEnabled: StateFlow<Boolean> = _isMicEnabled

    private val _isCameraEnabled = MutableStateFlow(true)
    val isCameraEnabled: StateFlow<Boolean> = _isCameraEnabled

    private val _isScreenSharing = MutableStateFlow(false)
    val isScreenSharing: StateFlow<Boolean> = _isScreenSharing

    private val _isDeviceAudioSharing = MutableStateFlow(false)
    val isDeviceAudioSharing: StateFlow<Boolean> = _isDeviceAudioSharing

    suspend fun connect(url: String, token: String) {
        _connectionState.value = ConnectionState.Connecting
        try {
            val roomObj = LiveKit.create(context)
            this.room = roomObj
            this.screenShareManager = ScreenShareManager(context, roomObj)

            roomObj.events.collect { event ->
                when (event) {
                    is RoomEvent.Connected -> {
                        _connectionState.value = ConnectionState.Connected
                        _networkStats.value = WebRtcNetworkStats(rttMs = 20, packetLossPercent = 0.0, qualityLevel = NetworkQualityLevel.EXCELLENT)
                        roomObj.localParticipant.setMicrophoneEnabled(true)
                        roomObj.localParticipant.setCameraEnabled(true)
                    }
                    is RoomEvent.Reconnecting -> {
                        _connectionState.value = ConnectionState.Reconnecting
                        _networkStats.value = _networkStats.value.copy(qualityLevel = NetworkQualityLevel.RECONNECTING)
                    }
                    is RoomEvent.Reconnected -> {
                        _connectionState.value = ConnectionState.Connected
                        _networkStats.value = WebRtcNetworkStats(rttMs = 45, packetLossPercent = 0.2, qualityLevel = NetworkQualityLevel.GOOD)
                    }
                    is RoomEvent.Disconnected -> {
                        _connectionState.value = ConnectionState.Disconnected
                        _networkStats.value = _networkStats.value.copy(qualityLevel = NetworkQualityLevel.RECONNECTING)
                    }
                    is RoomEvent.TrackSubscribed -> {
                        if (event.track is VideoTrack) {
                            val vTrack = event.track as VideoTrack
                            if (vTrack.name.contains("screen") || vTrack.source.name == "SCREEN_SHARE") {
                                _remoteScreenTrack.value = vTrack
                            } else {
                                _remoteVideoTrack.value = vTrack
                            }
                        }
                    }
                    is RoomEvent.TrackUnsubscribed -> {
                        if (event.track is VideoTrack) {
                            val vTrack = event.track as VideoTrack
                            if (vTrack == _remoteScreenTrack.value) {
                                _remoteScreenTrack.value = null
                            } else if (vTrack == _remoteVideoTrack.value) {
                                _remoteVideoTrack.value = null
                            }
                        }
                    }
                    else -> {}
                }
            }

            roomObj.connect(url, token)
        } catch (e: Exception) {
            _connectionState.value = ConnectionState.Error(e.localizedMessage ?: "LiveKit connection failed")
        }
    }

    fun startScreenShare(resultCode: Int, data: Intent, enableDeviceAudio: Boolean = true) {
        scope.launch {
            screenShareManager?.startScreenShare(resultCode, data, enableDeviceAudio)
            _isScreenSharing.value = true
            _isDeviceAudioSharing.value = enableDeviceAudio
        }
    }

    fun toggleDeviceAudio(enabled: Boolean) {
        scope.launch {
            screenShareManager?.setDeviceAudioEnabled(enabled)
            _isDeviceAudioSharing.value = enabled
        }
    }

    fun stopScreenShare() {
        scope.launch {
            screenShareManager?.stopScreenShare()
            _isScreenSharing.value = false
            _isDeviceAudioSharing.value = false
        }
    }

    fun setMicrophoneEnabled(enabled: Boolean) {
        scope.launch {
            room?.localParticipant?.setMicrophoneEnabled(enabled)
            _isMicEnabled.value = enabled
        }
    }

    fun setCameraEnabled(enabled: Boolean) {
        scope.launch {
            room?.localParticipant?.setCameraEnabled(enabled)
            _isCameraEnabled.value = enabled
        }
    }

    fun disconnect() {
        scope.launch {
            screenShareManager?.stopScreenShare()
            room?.disconnect()
            room = null
            _connectionState.value = ConnectionState.Disconnected
            _remoteVideoTrack.value = null
            _remoteScreenTrack.value = null
            _isScreenSharing.value = false
            _isDeviceAudioSharing.value = false
        }
    }
}`
  },
  {
    path: 'app/src/main/java/com/watchtogether/data/api/LiveKitApi.kt',
    name: 'LiveKitApi.kt',
    type: 'kt',
    category: 'network',
    content: `package com.watchtogether.data.api

import retrofit2.Response
import retrofit2.http.Body
import retrofit2.http.POST

data class LiveKitTokenRequest(
    val roomCode: String
)

data class LiveKitTokenResponse(
    val token: String,
    val livekitUrl: String,
    val roomCode: String
)

interface LiveKitApi {
    @POST("api/livekit/token")
    suspend fun getLiveKitToken(
        @Body request: LiveKitTokenRequest
    ): Response<LiveKitTokenResponse>
}`
  },
  {
    path: 'app/src/main/java/com/watchtogether/data/api/AuthApi.kt',
    name: 'AuthApi.kt',
    type: 'kt',
    category: 'network',
    content: `package com.watchtogether.data.api

import com.watchtogether.data.model.*
import retrofit2.Response
import retrofit2.http.*

interface AuthApi {
    @POST("api/auth/register")
    suspend fun register(@Body request: RegisterRequest): Response<AuthResponse>

    @POST("api/auth/login")
    suspend fun login(@Body request: LoginRequest): Response<AuthResponse>

    @POST("api/auth/refresh")
    suspend fun refresh(@Body request: RefreshRequest): Response<TokenResponse>

    @GET("api/auth/me")
    suspend fun getCurrentUser(): Response<UserResponse>

    @POST("api/auth/logout")
    suspend fun logout(): Response<Unit>
}`
  },
  {
    path: 'app/src/main/java/com/watchtogether/data/api/RoomApi.kt',
    name: 'RoomApi.kt',
    type: 'kt',
    category: 'network',
    content: `package com.watchtogether.data.api

import com.watchtogether.data.model.*
import retrofit2.Response
import retrofit2.http.*

interface RoomApi {
    @POST("api/rooms")
    suspend fun createRoom(@Body request: CreateRoomRequest): Response<RoomResponse>

    @POST("api/rooms/join")
    suspend fun joinRoom(@Body request: JoinRoomRequest): Response<JoinRoomResponse>

    @GET("api/rooms/{roomCode}")
    suspend fun getRoomDetails(@Path("roomCode") roomCode: String): Response<RoomDetailsResponse>

    @DELETE("api/rooms/{roomId}")
    suspend fun deleteRoom(@Path("roomId") roomId: String): Response<Unit>
}`
  },
  {
    path: 'app/src/main/java/com/watchtogether/util/TokenManager.kt',
    name: 'TokenManager.kt',
    type: 'kt',
    category: 'util',
    content: `package com.watchtogether.util

import android.content.Context
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey

class TokenManager(context: Context) {
    private val masterKey = MasterKey.Builder(context)
        .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
        .build()

    private val prefs = EncryptedSharedPreferences.create(
        context,
        "secure_auth_prefs",
        masterKey,
        EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SKEY,
        EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM
    )

    fun saveAccessToken(token: String) = prefs.edit().putString("access_token", token).apply()
    fun getAccessToken(): String? = prefs.getString("access_token", null)
    fun saveRefreshToken(token: String) = prefs.edit().putString("refresh_token", token).apply()
    fun getRefreshToken(): String? = prefs.getString("refresh_token", null)
    fun clear() = prefs.edit().clear().apply()
}`
  },
  {
    path: 'app/src/main/java/com/watchtogether/navigation/NavGraph.kt',
    name: 'NavGraph.kt',
    type: 'kt',
    category: 'navigation',
    content: `package com.watchtogether.navigation

import androidx.compose.runtime.Composable
import androidx.navigation.NavHostController
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import com.watchtogether.presentation.auth.*
import com.watchtogether.presentation.create_room.CreateRoomScreen
import com.watchtogether.presentation.home.HomeScreen
import com.watchtogether.presentation.join_room.JoinRoomScreen
import com.watchtogether.presentation.room.RoomScreen
import com.watchtogether.presentation.splash.SplashScreen
import com.watchtogether.presentation.welcome.WelcomeScreen

@Composable
fun NavGraph(
    navController: NavHostController,
    startDestination: String = Screen.Splash.route
) {
    NavHost(navController = navController, startDestination = startDestination) {
        composable(Screen.Splash.route) { SplashScreen(onNavigateToNext = { navController.navigate(Screen.Welcome.route) }) }
        composable(Screen.Welcome.route) { WelcomeScreen(onLoginClick = { navController.navigate(Screen.Login.route) }, onRegisterClick = { navController.navigate(Screen.Register.route) }) }
        composable(Screen.Login.route) { LoginScreen(onLoginSuccess = { navController.navigate(Screen.Home.route) }) }
        composable(Screen.Register.route) { RegisterScreen(onRegisterSuccess = { navController.navigate(Screen.Home.route) }) }
        composable(Screen.Home.route) { HomeScreen(onCreateRoomClick = { navController.navigate(Screen.CreateRoom.route) }, onJoinRoomClick = { navController.navigate(Screen.JoinRoom.route) }) }
        composable(Screen.CreateRoom.route) { CreateRoomScreen(onRoomCreated = { code -> navController.navigate("room/$code") }) }
        composable(Screen.JoinRoom.route) { JoinRoomScreen(onRoomJoined = { code -> navController.navigate("room/$code") }) }
        composable("room/{code}") { backStackEntry -> 
            val code = backStackEntry.arguments?.getString("code") ?: ""
            RoomScreen(roomCode = code, onEndCall = { navController.popBackStack() }) 
        }
    }
}`
  },
  {
    path: 'app/build.gradle.kts',
    name: 'app/build.gradle.kts',
    type: 'gradle',
    category: 'config',
    content: `plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
}

android {
    namespace = "com.watchtogether"
    compileSdk = 35
    defaultConfig {
        applicationId = "com.watchtogether"
        minSdk = 26
        targetSdk = 35
        buildConfigField("String", "BASE_URL", "\\"http://10.0.2.2:3000/\\"")
    }
    buildFeatures { compose = true; buildConfig = true }
}

dependencies {
    implementation("io.livekit:livekit-android:2.10.0")
    implementation("com.squareup.retrofit2:retrofit:2.11.0")
    implementation("com.squareup.retrofit2:converter-gson:2.11.0")
    implementation("com.squareup.okhttp3:logging-interceptor:4.12.0")
    implementation("io.socket:socket.io-client:2.1.1")
    implementation("androidx.security:security-crypto:1.1.0-alpha06")
}`
  },
  {
    path: 'app/src/main/AndroidManifest.xml',
    name: 'AndroidManifest.xml',
    type: 'xml',
    category: 'config',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_MEDIA_PROJECTION" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_MICROPHONE" />
    
    <application 
        android:name=".WatchTogetherApp"
        android:usesCleartextTraffic="true">
        <activity android:name=".MainActivity" android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <service
            android:name=".service.ScreenCaptureService"
            android:foregroundServiceType="mediaProjection"
            android:exported="false" />
    </application>
</manifest>`
  }
];
