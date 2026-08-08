package com.watchtogether.presentation.auth

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.watchtogether.data.model.User
import com.watchtogether.data.repository.AuthRepository
import com.watchtogether.domain.usecase.AuthUseCase
import com.watchtogether.utils.NetworkResult
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

sealed class AuthUiState {
    object Idle : AuthUiState()
    object Loading : AuthUiState()
    data class Success(val user: User) : AuthUiState()
    data class Error(val message: String) : AuthUiState()
}

class AuthViewModel : ViewModel() {

    private val repository = AuthRepository()
    private val useCase = AuthUseCase(repository)

    private val _uiState = MutableStateFlow<AuthUiState>(AuthUiState.Idle)
    val uiState: StateFlow<AuthUiState> = _uiState.asStateFlow()

    fun login(email: String, pass: String) {
        viewModelScope.launch {
            _uiState.value = AuthUiState.Loading
            when (val result = useCase.login(email, pass)) {
                is NetworkResult.Success -> _uiState.value = AuthUiState.Success(result.data!!)
                is NetworkResult.Error -> _uiState.value = AuthUiState.Error(result.message ?: "Login failed")
                else -> _uiState.value = AuthUiState.Idle
            }
        }
    }

    fun register(name: String, email: String, pass: String) {
        viewModelScope.launch {
            _uiState.value = AuthUiState.Loading
            when (val result = useCase.register(name, email, pass)) {
                is NetworkResult.Success -> _uiState.value = AuthUiState.Success(result.data!!)
                is NetworkResult.Error -> _uiState.value = AuthUiState.Error(result.message ?: "Registration failed")
                else -> _uiState.value = AuthUiState.Idle
            }
        }
    }

    fun resetState() {
        _uiState.value = AuthUiState.Idle
    }
}
