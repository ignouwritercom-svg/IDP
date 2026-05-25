interface ShipmentRequest {
  fullName: string;
  phone: string;
  email: string;
  address: string;
  country: string;
}

export async function createShipment(app: ShipmentRequest) {
  const apiKey = process.env.SHIPGLOBAL_API_KEY;
  if (!apiKey) {
    console.warn("SHIPGLOBAL_API_KEY is not defined. Simulating sandbox response.");
    return {
      awb_number: `SG-${Math.floor(100000000 + Math.random() * 900000000)}`,
      tracking_url: `https://track.shipglobal.in/SG-${Math.floor(100000000 + Math.random() * 900000000)}`,
      courier_name: "ShipGlobal Premium",
      shipment_id: `SG_SH_${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
    };
  }

  // Address parsing
  const addressParts = app.address.split(",").map(p => p.trim());
  const city = addressParts[addressParts.length - 3] || "New Delhi";
  const state = addressParts[addressParts.length - 2] || "Delhi";
  const pincode = addressParts[addressParts.length - 1]?.match(/\d+/)?.[0] || "110001";

  try {
    const response = await fetch("https://api.shipglobal.in/api/v1/shipments", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        recipient_name: app.fullName,
        recipient_phone: app.phone,
        recipient_email: app.email,
        recipient_address: app.address,
        recipient_city: city,
        recipient_state: state,
        recipient_country: app.country,
        recipient_pincode: pincode,
        weight: 0.3,
        dimensions: { length: 20, width: 15, height: 2 },
        contents: "International Driving Permit — NFC Smart Kit",
        declared_value: 10,
        insurance: false,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`ShipGlobal Error: ${errorText}`);
    }

    return await response.json();
  } catch (error) {
    console.error("ShipGlobal createShipment failed:", error);
    throw error;
  }
}

export async function getTracking(awbNumber: string) {
  const apiKey = process.env.SHIPGLOBAL_API_KEY;
  if (!apiKey) {
    return {
      status: "In Transit",
      events: [
        { timestamp: new Date().toISOString(), location: "Hub Facility", description: "Shipment departed from facility" },
        { timestamp: new Date(Date.now() - 86400000).toISOString(), location: "Origin Gateway", description: "Shipment processed at sorting center" }
      ],
    };
  }

  try {
    const response = await fetch(`https://api.shipglobal.in/api/v1/shipments/track?awb=${awbNumber}`, {
      headers: {
        "Authorization": `Bearer ${apiKey}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Tracking fetch failed: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error("ShipGlobal getTracking failed:", error);
    throw error;
  }
}
