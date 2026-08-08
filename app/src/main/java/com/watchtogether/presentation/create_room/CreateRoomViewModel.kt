package com.watchtogether.presentation.create_room

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.watchtogether.data.model.Room
import com.watchtogether.data.repository.RoomRepository
import com.watchtogether.domain.usecase.CreateRoomUseCase
import com.watchtogether.utils.NetworkResult
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

sealed class CreateRoomUiState {
    object Idle : CreateRoomUiState()
    object Loading : CreateRoomUiState()
    data class Created(val room: Room) : CreateRoomUiState()
    data class Error(val message: String) : CreateRoomUiState()
}

class CreateRoomViewModel : ViewModel() {

    private val repository = RoomRepository()
    private val useCase = CreateRoomUseCase(repository)

    private val _uiState = MutableStateFlow<CreateRoomUiState>(CreateRoomUiState.Idle)
    val uiState: StateFlow<CreateRoomUiState> = _uiState.asStateFlow()

    fun createRoom(name: String) {
        viewModelScope.launch {
            _uiState.value = CreateRoomUiState.Loading
            when (val result = useCase.execute(name)) {
                is NetworkResult.Success -> _uiState.value = CreateRoomUiState.Created(result.data!!)
                is NetworkResult.Error -> _uiState.value = CreateRoomUiState.Error(result.message ?: "Failed to create room")
                else -> _uiState.value = CreateRoomUiState.Idle
            }
        }
    }
}
