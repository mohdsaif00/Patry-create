package com.watchtogether.navigation

import androidx.compose.runtime.Composable
import androidx.navigation.NavHostController
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.navArgument
import com.watchtogether.presentation.auth.LoginScreen
import com.watchtogether.presentation.auth.RegisterScreen
import com.watchtogether.presentation.create_room.CreateRoomScreen
import com.watchtogether.presentation.home.HomeScreen
import com.watchtogether.presentation.join_room.JoinRoomScreen
import com.watchtogether.presentation.room.RoomScreen
import com.watchtogether.presentation.splash.SplashScreen
import com.watchtogether.presentation.welcome.WelcomeScreen

@Composable
fun NavGraph(
    navController: NavHostController,
    startDestination: String = Screen.Splash.route
) {
    NavHost(
        navController = navController,
        startDestination = startDestination
    ) {
        composable(Screen.Splash.route) {
            SplashScreen(
                onNavigateToNext = {
                    navController.navigate(Screen.Welcome.route) {
                        popUpTo(Screen.Splash.route) { inclusive = true }
                    }
                }
            )
        }

        composable(Screen.Welcome.route) {
            WelcomeScreen(
                onNavigateToLogin = { navController.navigate(Screen.Login.route) },
                onNavigateToRegister = { navController.navigate(Screen.Register.route) },
                onContinueAsGuest = {
                    navController.navigate(Screen.Home.route) {
                        popUpTo(Screen.Welcome.route) { inclusive = true }
                    }
                }
            )
        }

        composable(Screen.Login.route) {
            LoginScreen(
                onLoginSuccess = {
                    navController.navigate(Screen.Home.route) {
                        popUpTo(Screen.Welcome.route) { inclusive = true }
                    }
                },
                onNavigateToRegister = { navController.navigate(Screen.Register.route) },
                onBack = { navController.popBackStack() }
            )
        }

        composable(Screen.Register.route) {
            RegisterScreen(
                onRegisterSuccess = {
                    navController.navigate(Screen.Home.route) {
                        popUpTo(Screen.Welcome.route) { inclusive = true }
                    }
                },
                onNavigateToLogin = { navController.navigate(Screen.Login.route) },
                onBack = { navController.popBackStack() }
            )
        }

        composable(Screen.Home.route) {
            HomeScreen(
                onCreateRoomClick = { navController.navigate(Screen.CreateRoom.route) },
                onJoinRoomClick = { navController.navigate(Screen.JoinRoom.route) },
                onRoomClick = { roomCode ->
                    navController.navigate(Screen.Room.createRoute(roomCode))
                },
                onLogoutClick = {
                    navController.navigate(Screen.Welcome.route) {
                        popUpTo(Screen.Home.route) { inclusive = true }
                    }
                }
            )
        }

        composable(Screen.CreateRoom.route) {
            CreateRoomScreen(
                onRoomCreated = { roomCode ->
                    navController.navigate(Screen.Room.createRoute(roomCode)) {
                        popUpTo(Screen.CreateRoom.route) { inclusive = true }
                    }
                },
                onBackClick = { navController.popBackStack() }
            )
        }

        composable(Screen.JoinRoom.route) {
            JoinRoomScreen(
                onJoinedRoom = { roomCode ->
                    navController.navigate(Screen.Room.createRoute(roomCode)) {
                        popUpTo(Screen.JoinRoom.route) { inclusive = true }
                    }
                },
                onBackClick = { navController.popBackStack() }
            )
        }

        composable(
            route = Screen.Room.route,
            arguments = listOf(navArgument("roomCode") { type = NavType.StringType })
        ) { backStackEntry ->
            val roomCode = backStackEntry.arguments?.getString("roomCode") ?: ""
            RoomScreen(
                roomCode = roomCode,
                onEndCall = {
                    navController.navigate(Screen.Home.route) {
                        popUpTo(Screen.Home.route) { inclusive = true }
                    }
                }
            )
        }
    }
}
