package com.watchtogether.data.repository

import com.watchtogether.data.model.Room
import com.watchtogether.data.model.User
import com.watchtogether.utils.NetworkResult
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import java.util.UUID

class AuthRepository {

    private val _currentUser = MutableStateFlow<User?>(
        User(id = "user_001", name = "Alex Rivers", email = "alex@watchtogether.app")
    )
    val currentUser: Flow<User?> = _currentUser.asStateFlow()

    suspend fun login(email: String, pass: String): NetworkResult<User> {
        delay(1000) // Simulating network latency for authenticating
        if (email.isBlank() || pass.length < 6) {
            return NetworkResult.Error("Invalid credentials. Password must be at least 6 characters.")
        }
        val user = User(
            id = UUID.randomUUID().toString().take(8),
            name = email.substringBefore("@").capitalizeWords(),
            email = email
        )
        _currentUser.value = user
        return NetworkResult.Success(user)
    }

    suspend fun register(name: String, email: String, pass: String): NetworkResult<User> {
        delay(1200)
        if (name.isBlank() || email.isBlank() || pass.length < 6) {
            return NetworkResult.Error("Please fill out all fields with valid information.")
        }
        val user = User(
            id = UUID.randomUUID().toString().take(8),
            name = name,
            email = email
        )
        _currentUser.value = user
        return NetworkResult.Success(user)
    }

    fun logout() {
        _currentUser.value = null
    }

    private fun String.capitalizeWords(): String {
        return split(" ").joinToString(" ") { it.replaceFirstChar { char -> char.uppercase() } }
    }
}

class RoomRepository {

    private val _recentRooms = MutableStateFlow(
        listOf(
            Room(
                id = "room_1",
                name = "Late Night Cinema",
                code = "WT-9821",
                hostName = "Sarah Chen",
                participantCount = 2,
                createdAt = System.currentTimeMillis() - 3600000
            ),
            Room(
                id = "room_2",
                name = "Anime Marathon",
                code = "WT-4412",
                hostName = "Jordan Miller",
                participantCount = 4,
                createdAt = System.currentTimeMillis() - 86400000
            ),
            Room(
                id = "room_3",
                name = "Tech Watch Party",
                code = "WT-7731",
                hostName = "Alex Rivers",
                participantCount = 3,
                createdAt = System.currentTimeMillis() - 172800000
            )
        )
    )
    val recentRooms: Flow<List<Room>> = _recentRooms.asStateFlow()

    suspend fun createRoom(roomName: String): NetworkResult<Room> {
        delay(1000)
        if (roomName.isBlank()) {
            return NetworkResult.Error("Room name cannot be empty.")
        }
        val roomCode = "WT-" + (1000..9999).random()
        val room = Room(
            id = UUID.randomUUID().toString(),
            name = roomName,
            code = roomCode,
            hostId = "user_001",
            hostName = "Alex Rivers",
            inviteUrl = "https://watchtogether.app/join?code=$roomCode",
            participantCount = 1
        )
        val currentList = _recentRooms.value.toMutableList()
        currentList.add(0, room)
        _recentRooms.value = currentList
        return NetworkResult.Success(room)
    }

    suspend fun joinRoom(roomCode: String): NetworkResult<Room> {
        delay(1000)
        val cleanCode = roomCode.trim().uppercase()
        if (cleanCode.isBlank()) {
            return NetworkResult.Error("Please enter a valid room code or invite link.")
        }
        val existing = _recentRooms.value.find { it.code.equals(cleanCode, ignoreCase = true) }
        val room = existing ?: Room(
            id = UUID.randomUUID().toString(),
            name = "Private Session",
            code = cleanCode,
            hostName = "Host User",
            inviteUrl = "https://watchtogether.app/join?code=$cleanCode",
            participantCount = 2
        )
        return NetworkResult.Success(room)
    }
}
