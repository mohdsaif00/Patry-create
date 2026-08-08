package com.watchtogether.data.model

data class User(
    val id: String = "",
    val name: String = "",
    val email: String = "",
    val avatarUrl: String? = null,
    val isHost: Boolean = false
)

data class Room(
    val id: String = "",
    val name: String = "",
    val code: String = "",
    val hostId: String = "",
    val hostName: String = "",
    val inviteUrl: String = "",
    val participantCount: Int = 1,
    val createdAt: Long = System.currentTimeMillis(),
    val isScreenSharing: Boolean = false,
    val activeSharerName: String? = null
)

enum class CallStatus {
    CONNECTING,
    CONNECTED,
    DISCONNECTED,
    RECONNECTING,
    ERROR
}

data class CallState(
    val status: CallStatus = CallStatus.CONNECTING,
    val isMicMuted: Boolean = false,
    val isCameraOff: Boolean = false,
    val isScreenSharing: Boolean = false,
    val isSpeakerOn: Boolean = true,
    val activeParticipants: List<User> = emptyList(),
    val currentRoomCode: String = "",
    val errorMessage: String? = null
)

data class ChatMessage(
    val id: String = "",
    val senderId: String = "",
    val senderName: String = "",
    val text: String = "",
    val timestamp: Long = System.currentTimeMillis(),
    val isSystemMessage: Boolean = false
)
