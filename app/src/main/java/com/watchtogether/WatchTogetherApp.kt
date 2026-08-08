package com.watchtogether

import android.app.Application

/**
 * Main Application class for WatchTogether.
 * Used for initializing global configurations, dependency injection containers,
 * or WebRTC peer connection factory in subsequent phases.
 */
class WatchTogetherApp : Application() {
    override fun onCreate() {
        super.onCreate()
        // Initialize logging, WebRTC globals, or LiveKit SDK context here in Phase 2
    }
}
