package com.watchtogether.presentation.create_room

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.ContentCopy
import androidx.compose.material.icons.filled.MeetingRoom
import androidx.compose.material.icons.filled.Share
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
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.watchtogether.ui.theme.AccentGradientStart
import com.watchtogether.ui.theme.DarkBg
import com.watchtogether.ui.theme.DarkBorder
import com.watchtogether.ui.theme.DarkSurface
import com.watchtogether.ui.theme.ErrorRed
import com.watchtogether.ui.theme.TextMuted
import com.watchtogether.ui.theme.TextSecondary

@Composable
fun CreateRoomScreen(
    onRoomCreated: (String) -> Unit,
    onBackClick: () -> Unit,
    viewModel: CreateRoomViewModel = viewModel()
) {
    val uiState by viewModel.uiState.collectAsState()

    var roomName by remember { mutableStateOf("My Movie Night") }
    var copiedNotice by remember { mutableStateOf(false) }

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
                text = "Create Room",
                style = MaterialTheme.typography.headlineMedium.copy(fontWeight = FontWeight.Bold)
            )

            Spacer(modifier = Modifier.height(8.dp))

            Text(
                text = "Host a synchronized video watch party with friends.",
                style = MaterialTheme.typography.bodyMedium.copy(color = TextSecondary)
            )

            Spacer(modifier = Modifier.height(28.dp))

            OutlinedTextField(
                value = roomName,
                onValueChange = { roomName = it },
                label = { Text("Room Name") },
                leadingIcon = { Icon(Icons.Default.MeetingRoom, contentDescription = null, tint = TextMuted) },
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

            Spacer(modifier = Modifier.height(24.dp))

            // Generated Code Preview Card
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(DarkSurface, RoundedCornerShape(16.dp))
                    .border(1.dp, DarkBorder, RoundedCornerShape(16.dp))
                    .padding(20.dp)
            ) {
                Text(
                    text = "Room Code Placeholder",
                    style = MaterialTheme.typography.bodyMedium.copy(color = TextSecondary)
                )
                Spacer(modifier = Modifier.height(6.dp))
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = if (uiState is CreateRoomUiState.Created) (uiState as CreateRoomUiState.Created).room.code else "WT-8821",
                        style = MaterialTheme.typography.headlineLarge.copy(
                            fontWeight = FontWeight.Bold,
                            color = AccentGradientStart,
                            letterSpacing = 2.sp
                        )
                    )

                    IconButton(
                        onClick = { copiedNotice = true }
                    ) {
                        Icon(
                            imageVector = Icons.Default.ContentCopy,
                            contentDescription = "Copy Code",
                            tint = Color.White
                        )
                    }
                }

                Spacer(modifier = Modifier.height(12.dp))

                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(DarkBg, RoundedCornerShape(10.dp))
                        .padding(horizontal = 12.dp, vertical = 8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(
                        imageVector = Icons.Default.Share,
                        contentDescription = null,
                        tint = TextMuted,
                        modifier = Modifier.padding(end = 8.dp)
                    )
                    Text(
                        text = "watchtogether.app/join?code=WT-8821",
                        style = MaterialTheme.typography.bodyMedium.copy(color = TextMuted, fontSize = 12.sp),
                        maxLines = 1
                    )
                }

                if (copiedNotice) {
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = "Invite link copied to clipboard!",
                        style = MaterialTheme.typography.bodyMedium.copy(color = AccentGradientStart, fontSize = 12.sp)
                    )
                }
            }

            if (uiState is CreateRoomUiState.Error) {
                Spacer(modifier = Modifier.height(12.dp))
                Text(
                    text = (uiState as CreateRoomUiState.Error).message,
                    style = MaterialTheme.typography.bodyMedium.copy(color = ErrorRed)
                )
            }
        }

        Button(
            onClick = {
                if (uiState is CreateRoomUiState.Created) {
                    onRoomCreated((uiState as CreateRoomUiState.Created).room.code)
                } else {
                    viewModel.createRoom(roomName)
                }
            },
            enabled = uiState !is CreateRoomUiState.Loading,
            modifier = Modifier
                .fillMaxWidth()
                .height(52.dp),
            shape = RoundedCornerShape(14.dp),
            colors = ButtonDefaults.buttonColors(containerColor = AccentGradientStart)
        ) {
            if (uiState is CreateRoomUiState.Loading) {
                CircularProgressIndicator(color = Color.White, modifier = Modifier.height(24.dp))
            } else {
                Text(
                    text = if (uiState is CreateRoomUiState.Created) "Enter Room Now" else "Create & Launch Room",
                    style = MaterialTheme.typography.titleMedium.copy(
                        color = Color.White,
                        fontWeight = FontWeight.Bold
                    )
                )
            }
        }
    }
}
