package com.watchtogether.presentation.room

import androidx.lifecycle.ViewModel
import com.watchtogether.data.model.CallState
import com.watchtogether.data.model.CallStatus
import com.watchtogether.data.model.ChatMessage
import com.watchtogether.data.model.User
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

class RoomViewModel : ViewModel() {

    private val _callState = MutableStateFlow(
        CallState(
            status = CallStatus.CONNECTED,
            isMicMuted = false,
            isCameraOff = false,
            isScreenSharing = false,
            isSpeakerOn = true,
            activeParticipants = listOf(
                User("u1", "Alex Rivers", "alex@watchtogether.app", isHost = true),
                User("u2", "Sarah Chen", "sarah@watchtogether.app", isHost = false)
            )
        )
    )
    val callState: StateFlow<CallState> = _callState.asStateFlow()

    private val _chatMessages = MutableStateFlow(
        listOf(
            ChatMessage("m1", "system", "System", "Welcome to WatchTogether room!", isSystemMessage = true),
            ChatMessage("m2", "u2", "Sarah Chen", "Hey Alex! Ready to stream?"),
            ChatMessage("m3", "u1", "Alex Rivers", "Yes! Launching the video stream now.")
        )
    )
    val chatMessages: StateFlow<List<ChatMessage>> = _chatMessages.asStateFlow()

    private val _noticeMessage = MutableStateFlow<String?>(null)
    val noticeMessage: StateFlow<String?> = _noticeMessage.asStateFlow()

    fun toggleMicrophone() {
        val current = _callState.value
        _callState.value = current.copy(isMicMuted = !current.isMicMuted)
        _noticeMessage.value = "Microphone hardware capture coming in next phase."
    }

    fun toggleCamera() {
        val current = _callState.value
        _callState.value = current.copy(isCameraOff = !current.isCameraOff)
        _noticeMessage.value = "Camera hardware capture coming in next phase."
    }

    fun toggleScreenShare() {
        val current = _callState.value
        _callState.value = current.copy(isScreenSharing = !current.isScreenSharing)
        _noticeMessage.value = "MediaProjection screen sharing module coming in next phase."
    }

    fun toggleSpeaker() {
        val current = _callState.value
        _callState.value = current.copy(isSpeakerOn = !current.isSpeakerOn)
        _noticeMessage.value = "Audio device routing coming in next phase."
    }

    fun sendChatMessage(text: String) {
        if (text.isBlank()) return
        val list = _chatMessages.value.toMutableList()
        list.add(
            ChatMessage(
                id = "m_" + System.currentTimeMillis(),
                senderId = "u1",
                senderName = "Alex Rivers",
                text = text
            )
        )
        _chatMessages.value = list
    }

    fun clearNotice() {
        _noticeMessage.value = null
    }
}
