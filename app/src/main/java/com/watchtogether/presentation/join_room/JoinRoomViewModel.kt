package com.watchtogether.presentation.join_room

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.watchtogether.data.model.Room
import com.watchtogether.data.repository.RoomRepository
import com.watchtogether.domain.usecase.JoinRoomUseCase
import com.watchtogether.utils.NetworkResult
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

sealed class JoinRoomUiState {
    object Idle : JoinRoomUiState()
    object Loading : JoinRoomUiState()
    data class Success(val room: Room) : JoinRoomUiState()
    data class Error(val message: String) : JoinRoomUiState()
}

class JoinRoomViewModel : ViewModel() {

    private val repository = RoomRepository()
    private val useCase = JoinRoomUseCase(repository)

    private val _uiState = MutableStateFlow<JoinRoomUiState>(JoinRoomUiState.Idle)
    val uiState: StateFlow<JoinRoomUiState> = _uiState.asStateFlow()

    fun joinRoom(code: String) {
        viewModelScope.launch {
            _uiState.value = JoinRoomUiState.Loading
            when (val result = useCase.execute(code)) {
                is NetworkResult.Success -> _uiState.value = JoinRoomUiState.Success(result.data!!)
                is NetworkResult.Error -> _uiState.value = JoinRoomUiState.Error(result.message ?: "Failed to join room")
                else -> _uiState.value = JoinRoomUiState.Idle
            }
        }
    }
}
