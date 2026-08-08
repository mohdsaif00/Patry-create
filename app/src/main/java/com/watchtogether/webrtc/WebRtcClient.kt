package com.watchtogether.webrtc

import android.content.Context
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

/**
 * WebRTC Client abstraction wrapper.
 * Pre-architected to encapsulate org.webrtc.PeerConnectionFactory, AudioSource,
 * VideoCapturer, and WebSocket signaling exchange in Phase 2.
 */
class WebRtcClient(private val context: Context) {

    private val _isConnected = MutableStateFlow(false)
    val isConnected: StateFlow<Boolean> = _isConnected.asStateFlow()

    private val _isScreenSharing = MutableStateFlow(false)
    val isScreenSharing: StateFlow<Boolean> = _isScreenSharing.asStateFlow()

    fun initializePeerFactory() {
        // Phase 2: Initialize WebRTC PeerConnectionFactory with Android hardware video codecs
    }

    fun createOffer(roomCode: String) {
        // Phase 2: Generate SDP Offer and emit to WebSocket signaling server
    }

    fun handleAnswer(sdpAnswer: String) {
        // Phase 2: Process SDP Answer from remote peer
    }

    fun addIceCandidate(sdpMid: String, sdpMLineIndex: Int, sdp: String) {
        // Phase 2: Add remote ICE candidate
    }

    fun startScreenCapture(resultCode: Int, data: android.content.Intent) {
        // Phase 2: Hook MediaProjection into WebRTC VideoSource & AudioPlaybackCapture
        _isScreenSharing.value = true
    }

    fun stopScreenCapture() {
        _isScreenSharing.value = false
    }

    fun disconnect() {
        _isConnected.value = false
        _isScreenSharing.value = false
    }
}
