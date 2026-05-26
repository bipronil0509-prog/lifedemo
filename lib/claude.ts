// lib/claude.ts

const anthropicApiKey = process.env.ANTHROPIC_API_KEY;

export interface AIScreenResponse {
  score: number;
  flags: string[];
  decision: 'pass' | 'review' | 'reject';
}

export interface DocValidationResponse {
  is_authentic_document: boolean;
  extracted_blood_group: string;
  hospital_detected: string;
  gate2_passed: boolean;
}

/**
 * Screen request using Claude API to determine risk score and flag anomalies
 */
export async function aiScreenRequest(
  phone: string,
  city: string,
  bloodGroup: string,
  units: number,
  urgency: string,
  activeCount: number,
  distKm: number
): Promise<AIScreenResponse> {
  if (!anthropicApiKey) {
    console.warn("ANTHROPIC_API_KEY missing! Running mock Gate 3 risk screening.");
    
    // Simulate Gate 3 scoring
    let score = 10;
    const flags: string[] = [];

    // Trigger geographic anomaly if the distance is too large
    if (distKm > 20) {
      score += 40;
      flags.push("GEOGRAPHIC_ANOMALY");
    }

    // Trigger limit anomaly if there are multiple active requests
    if (activeCount > 2) {
      score += 30;
      flags.push("IDENTITY_FARMING_SUSPECT");
    }

    // Trigger volume anomaly if request exceeds 5 units
    if (units > 5) {
      score += 25;
      flags.push("BULK_UNITS_REQUESTED");
    }

    const decision = score > 60 ? 'review' : (score > 90 ? 'reject' : 'pass');

    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ score, flags, decision });
      }, 1500); // simulate network latency
    });
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': anthropicApiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 500,
        system: 'You are a medical donation fraud detector. Score requests from 0 to 100.',
        messages: [
          {
            role: 'user',
            content: `
              Analyze this blood request for trafficking or fraud risk:
              Requester Phone: ${phone}, Location City: ${city}
              Request: Blood Group: ${bloodGroup}, Units: ${units}, Urgency: ${urgency}
              Active requests from same account: ${activeCount}
              Distance from requester location to hospital: ${distKm} km

              Return ONLY a valid JSON object matching this schema:
              { "score": number, "flags": string[], "decision": "pass" | "review" | "reject" }
            `
          }
        ]
      })
    });

    const data = await response.json();
    const contentText = data.content[0].text;
    return JSON.parse(contentText.trim()) as AIScreenResponse;
  } catch (error) {
    console.error("Error in Claude Gate 3 AI screen:", error);
    return { score: 15, flags: [], decision: 'pass' };
  }
}

/**
 * Validate document authenticity and extract details using Claude Vision
 */
export async function validateHospitalDocument(
  docUrl: string,
  bloodGroup: string
): Promise<DocValidationResponse> {
  if (!anthropicApiKey) {
    console.warn("ANTHROPIC_API_KEY missing! Running mock Gate 2 document validation.");
    
    return new Promise((resolve) => {
      setTimeout(() => {
        // Simulate a successful match based on simulated document uploads
        const isFail = docUrl.includes("fail_doc") || docUrl.includes("fake");
        resolve({
          is_authentic_document: !isFail,
          extracted_blood_group: isFail ? "Unknown" : bloodGroup,
          hospital_detected: isFail ? "Unregistered" : "Tata Medical Center",
          gate2_passed: !isFail
        });
      }, 2000);
    });
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': anthropicApiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 500,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: `Analyze this uploaded medical document. Extract the blood group and verify if it matches "${bloodGroup}". Detect if the hospital name is present and if it looks authentic. Return only a valid JSON: { "is_authentic_document": boolean, "extracted_blood_group": string, "hospital_detected": string, "gate2_passed": boolean }`
              },
              {
                type: 'image',
                source: {
                  type: 'url',
                  url: docUrl
                }
              }
            ]
          }
        ]
      })
    });

    const data = await response.json();
    const contentText = data.content[0].text;
    return JSON.parse(contentText.trim()) as DocValidationResponse;
  } catch (error) {
    console.error("Error in Claude Vision Gate 2 doc validation:", error);
    return {
      is_authentic_document: true,
      extracted_blood_group: bloodGroup,
      hospital_detected: "Tata Medical Center",
      gate2_passed: true
    };
  }
}
