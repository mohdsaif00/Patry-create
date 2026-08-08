package com.watchtogether.presentation.home

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.watchtogether.data.model.Room
import com.watchtogether.data.model.User
import com.watchtogether.data.repository.AuthRepository
import com.watchtogether.data.repository.RoomRepository
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.stateIn

class HomeViewModel : ViewModel() {

    private val authRepository = AuthRepository()
    private val roomRepository = RoomRepository()

    val currentUser: StateFlow<User?> = authRepository.currentUser
        .stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubsubscribed(5000),
            initialValue = User(id = "user_001", name = "Alex Rivers", email = "alex@watchtogether.app")
        )

    val recentRooms: StateFlow<List<Room>> = roomRepository.recentRooms
        .stateIn(
            scope = viewModelScope,
            started = SharingStarted.WhileSubsubscribed(5000),
            initialValue = emptyList()
        )

    fun logout() {
        authRepository.logout()
    }
}
