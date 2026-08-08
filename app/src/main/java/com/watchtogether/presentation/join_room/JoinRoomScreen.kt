package com.watchtogether.presentation.join_room

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.VpnKey
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.watchtogether.ui.theme.AccentGradientStart
import com.watchtogether.ui.theme.DarkBg
import com.watchtogether.ui.theme.DarkBorder
import com.watchtogether.ui.theme.DarkSurface
import com.watchtogether.ui.theme.ErrorRed
import com.watchtogether.ui.theme.TextMuted
import com.watchtogether.ui.theme.TextSecondary

@Composable
fun JoinRoomScreen(
    onJoinedRoom: (String) -> Unit,
    onBackClick: () -> Unit,
    viewModel: JoinRoomViewModel = viewModel()
) {
    val uiState by viewModel.uiState.collectAsState()

    var roomCode by remember { mutableStateOf("") }

    LaunchedEffect(uiState) {
        if (uiState is JoinRoomUiState.Success) {
            onJoinedRoom((uiState as JoinRoomUiState.Success).room.code)
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(DarkBg)
            .padding(24.dp),
        verticalArrangement = Arrangement.SpaceBetween
    ) {
        Column {
            IconButton(
                onClick = onBackClick,
                modifier = Modifier.padding(top = 12.dp, bottom = 16.dp)
            ) {
                Icon(
                    imageVector = Icons.Default.ArrowBack,
                    contentDescription = "Back",
                    tint = Color.White
                )
            }

            Text(
                text = "Join a Room",
                style = MaterialTheme.typography.headlineMedium.copy(fontWeight = FontWeight.Bold)
            )

            Spacer(modifier = Modifier.height(8.dp))

            Text(
                text = "Enter the 6-character room code or invite code provided by your host.",
                style = MaterialTheme.typography.bodyMedium.copy(color = TextSecondary)
            )

            Spacer(modifier = Modifier.height(32.dp))

            OutlinedTextField(
                value = roomCode,
                onValueChange = { roomCode = it.uppercase() },
                label = { Text("Room Code (e.g., WT-9821)") },
                leadingIcon = { Icon(Icons.Default.VpnKey, contentDescription = null, tint = TextMuted) },
                singleLine = true,
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(12.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedContainerColor = DarkSurface,
                    unfocusedContainerColor = DarkSurface,
                    focusedBorderColor = AccentGradientStart,
                    unfocusedBorderColor = DarkBorder,
                    focusedLabelColor = AccentGradientStart,
                    unfocusedLabelColor = TextMuted
                )
            )

            if (uiState is JoinRoomUiState.Error) {
                Spacer(modifier = Modifier.height(12.dp))
                Text(
                    text = (uiState as JoinRoomUiState.Error).message,
                    style = MaterialTheme.typography.bodyMedium.copy(color = ErrorRed)
                )
            }

            Spacer(modifier = Modifier.height(24.dp))

            Text(
                text = "Tip: You can also paste deep links directly into the input field.",
                style = MaterialTheme.typography.bodyMedium.copy(color = TextMuted, textAlign = TextAlign.Center),
                modifier = Modifier.fillMaxWidth()
            )
        }

        Button(
            onClick = { viewModel.joinRoom(roomCode) },
            enabled = uiState !is JoinRoomUiState.Loading && roomCode.isNotBlank(),
            modifier = Modifier
                .fillMaxWidth()
                .height(52.dp),
            shape = RoundedCornerShape(14.dp),
            colors = ButtonDefaults.buttonColors(containerColor = AccentGradientStart)
        ) {
            if (uiState is JoinRoomUiState.Loading) {
                CircularProgressIndicator(color = Color.White, modifier = Modifier.height(24.dp))
            } else {
                Text(
                    text = "Join Room",
                    style = MaterialTheme.typography.titleMedium.copy(
                        color = Color.White,
                        fontWeight = FontWeight.Bold
                    )
                )
            }
        }
    }
}
