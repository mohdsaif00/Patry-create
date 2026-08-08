package com.watchtogether.domain.usecase

import com.watchtogether.data.model.Room
import com.watchtogether.data.model.User
import com.watchtogether.data.repository.AuthRepository
import com.watchtogether.data.repository.RoomRepository
import com.watchtogether.utils.NetworkResult

class AuthUseCase(private val repository: AuthRepository) {
    suspend fun login(email: String, pass: String): NetworkResult<User> = repository.login(email, pass)
    suspend fun register(name: String, email: String, pass: String): NetworkResult<User> = repository.register(name, email, pass)
}

class CreateRoomUseCase(private val repository: RoomRepository) {
    suspend fun execute(roomName: String): NetworkResult<Room> = repository.createRoom(roomName)
}

class JoinRoomUseCase(private val repository: RoomRepository) {
    suspend fun execute(roomCode: String): NetworkResult<Room> = repository.joinRoom(roomCode)
}
