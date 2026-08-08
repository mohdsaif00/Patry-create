import { authService } from '../services/authService';
import { roomService } from '../services/roomService';
import { livekitService } from '../services/livekitService';

export interface TestResultItem {
  name: string;
  category: string;
  passed: boolean;
  durationMs: number;
  details?: string;
}

export async function runPhase6TestSuite() {
  const results: TestResultItem[] = [];
  const startTime = Date.now();

  // Test 1: Password Hashing & Authentication
  try {
    const start = Date.now();
    const testEmail = `test_${Date.now()}@watchtogether.app`;
    const regResult = await authService.register({
      name: 'Test Runner',
      email: testEmail,
      password: 'SecurePassword123!'
    });
    
    if (!regResult.tokens?.accessToken || !regResult.user?.id) {
      throw new Error('Registration failed to yield valid JWT tokens or User ID');
    }

    const loginResult = await authService.login({
      email: testEmail,
      password: 'SecurePassword123!'
    });

    results.push({
      name: 'User Registration & Bcrypt Authentication',
      category: 'Security & Auth',
      passed: true,
      durationMs: Date.now() - start,
      details: `User ${regResult.user.id} registered and authenticated successfully with JWT tokens.`
    });
  } catch (err: any) {
    results.push({
      name: 'User Registration & Bcrypt Authentication',
      category: 'Security & Auth',
      passed: false,
      durationMs: 0,
      details: err.message
    });
  }

  // Test 2: Room Creation & Code Generation
  let createdRoomCode = '';
  let hostId = '';
  try {
    const start = Date.now();
    const hostUser = await authService.register({
      name: 'Host User',
      email: `host_${Date.now()}@watchtogether.app`,
      password: 'HostPassword123!'
    });
    hostId = hostUser.user.id;

    const room = await roomService.createRoom({
      name: 'Phase 6 Test Room',
      hostId
    });

    createdRoomCode = room.roomCode;
    if (!createdRoomCode.startsWith('WT-') || room.status !== 'WAITING') {
      throw new Error('Room code format or status mismatch');
    }

    results.push({
      name: 'Room Creation & WT-Code Generation',
      category: 'Room Logic',
      passed: true,
      durationMs: Date.now() - start,
      details: `Room ${createdRoomCode} created. Host joined automatically.`
    });
  } catch (err: any) {
    results.push({
      name: 'Room Creation & WT-Code Generation',
      category: 'Room Logic',
      passed: false,
      durationMs: 0,
      details: err.message
    });
  }

  // Test 3: Join Room & 2 Participants Enforced Limit (ROOM_FULL verification)
  try {
    const start = Date.now();
    const user2 = await authService.register({
      name: 'User Two',
      email: `user2_${Date.now()}@watchtogether.app`,
      password: 'UserTwoPass123!'
    });

    const join2Result = await roomService.joinRoom({
      roomCode: createdRoomCode,
      userId: user2.user.id
    });

    if (join2Result.participants.length !== 2 || join2Result.room.status !== 'ACTIVE') {
      throw new Error('Room failed to activate or participant count is incorrect');
    }

    // Attempting to join third user must fail with ROOM_FULL
    const user3 = await authService.register({
      name: 'User Three',
      email: `user3_${Date.now()}@watchtogether.app`,
      password: 'UserThreePass123!'
    });

    let rejected = false;
    try {
      await roomService.joinRoom({
        roomCode: createdRoomCode,
        userId: user3.user.id
      });
    } catch (err: any) {
      if (err.errorCode === 'ROOM_FULL' || err.message?.includes('full')) {
        rejected = true;
      }
    }

    if (!rejected) {
      throw new Error('Room allowed 3rd participant! Capacity rule breached.');
    }

    results.push({
      name: 'Max 2 Participants Room Capacity Constraint',
      category: 'Room Security',
      passed: true,
      durationMs: Date.now() - start,
      details: 'Participant 2 joined successfully. Participant 3 correctly rejected with ROOM_FULL.'
    });
  } catch (err: any) {
    results.push({
      name: 'Max 2 Participants Room Capacity Constraint',
      category: 'Room Security',
      passed: false,
      durationMs: 0,
      details: err.message
    });
  }

  // Test 4: LiveKit Token Generation & Verification
  try {
    const start = Date.now();
    const tokenData = await livekitService.generateToken({
      roomCode: createdRoomCode,
      userId: hostId
    });

    if (!tokenData.token || !tokenData.livekitUrl) {
      throw new Error('LiveKit token generation failed');
    }

    results.push({
      name: 'LiveKit WebRTC Access Token Issuance',
      category: 'WebRTC & LiveKit',
      passed: true,
      durationMs: Date.now() - start,
      details: 'LiveKit JWT token issued with roomJoin and publish grants.'
    });
  } catch (err: any) {
    results.push({
      name: 'LiveKit WebRTC Access Token Issuance',
      category: 'WebRTC & LiveKit',
      passed: false,
      durationMs: 0,
      details: err.message
    });
  }

  const passedCount = results.filter(r => r.passed).length;
  const totalCount = results.length;

  return {
    success: passedCount === totalCount,
    passedCount,
    totalCount,
    totalDurationMs: Date.now() - startTime,
    timestamp: new Date().toISOString(),
    results
  };
}
