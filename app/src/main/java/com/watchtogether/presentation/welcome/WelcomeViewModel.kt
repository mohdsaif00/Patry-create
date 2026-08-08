package com.watchtogether.presentation.welcome

import androidx.lifecycle.ViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

data class FeatureItem(
    val title: String,
    val description: String,
    val iconName: String
)

class WelcomeViewModel : ViewModel() {

    private val _features = MutableStateFlow(
        listOf(
            FeatureItem("HD Screen Sharing", "Share your device screen with ultra-low latency.", "screen_share"),
            FeatureItem("Spatial Audio & Voice", "Crystal clear voice chat while co-watching.", "mic"),
            FeatureItem("Private Rooms", "Instant encrypted rooms for friends & family.", "lock")
        )
    )
    val features: StateFlow<List<FeatureItem>> = _features.asStateFlow()
}
