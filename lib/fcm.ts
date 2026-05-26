// lib/fcm.ts

export interface PushPayload {
  title: string;
  body: string;
  requestId: string;
}

/**
 * Send Firebase Cloud Messaging push notification (mocked for hackathon scope)
 */
export async function sendPush(fcmToken: string, payload: PushPayload): Promise<boolean> {
  console.log(`[FCM Push Triggered] To: ${fcmToken}`);
  console.log(`[FCM Content] Title: "${payload.title}" | Body: "${payload.body}" | RequestID: ${payload.requestId}`);
  
  // Return success
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(true);
    }, 200);
  });
}
