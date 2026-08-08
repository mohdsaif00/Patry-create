package com.watchtogether.navigation

sealed class Screen(val route: String) {
    object Splash : Screen("splash")
    object Welcome : Screen("welcome")
    object Login : Screen("login")
    object Register : Screen("register")
    object Home : Screen("home")
    object CreateRoom : Screen("create_room")
    object JoinRoom : Screen("join_room")
    object Room : Screen("room/{roomCode}") {
        fun createRoute(roomCode: String) = "room/$roomCode"
    }
}
