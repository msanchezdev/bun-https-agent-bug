import fs from "node:fs";
import https from "node:https";
import axios from "axios";

console.log("🚀 Starting Docker API test script");
console.log(`📍 Runtime: ${typeof Bun !== "undefined" ? "Bun" : "Node.js"}`);

// Load certificates with logging
console.log("📜 Loading TLS certificates...");
try {
  const ca = fs.readFileSync("./certs/client/ca.pem");
  const key = fs.readFileSync("./certs/client/key.pem");
  const cert = fs.readFileSync("./certs/client/cert.pem");
  console.log("✅ Certificates loaded successfully");
  console.log(`   CA cert size: ${ca.length} bytes`);
  console.log(`   Client key size: ${key.length} bytes`);
  console.log(`   Client cert size: ${cert.length} bytes`);

  const agent = new https.Agent({
    host: "localhost",
    port: 2376,
    ca,
    key,
    cert,
  });
  console.log("🔧 HTTPS agent created successfully");

  // With Axios: Works on Node.js and Bun
  console.log("\n🔄 Testing with Axios...");
  try {
    const startTime = Date.now();
    const axiosResponse = await axios.get("https://localhost:2376/version", {
      httpsAgent: agent,
    });
    const duration = Date.now() - startTime;
    console.log("✅ Axios request successful!");
    console.log(`   Status: ${axiosResponse.status}`);
    console.log(`   Duration: ${duration}ms`);
    console.log(`   Response data:`, axiosResponse.data);
  } catch (error) {
    console.error("❌ Axios request failed:");
    if (error instanceof Error) {
      console.error(`   Error: ${error.message}`);
    } else {
      console.error(`   Error: ${String(error)}`);
    }
    if (error && typeof error === "object" && "response" in error) {
      const axiosError = error as {
        response?: { status: number; data: unknown };
      };
      if (axiosError.response) {
        console.error(`   Status: ${axiosError.response.status}`);
        console.error(`   Data: ${JSON.stringify(axiosError.response.data)}`);
      }
    }
  }

  // With https.request: Works on Node.js, fails on Bun
  console.log("\n🔄 Testing with https.request...");
  const httpsStartTime = Date.now();
  const httpsResponse = https.request(
    {
      host: "localhost",
      port: 2376,
      path: "/version",
      method: "GET",
      agent,
    },
    (res) => {
      const duration = Date.now() - httpsStartTime;
      console.log("✅ https.request response received!");
      console.log(`   Status: ${res.statusCode}`);
      console.log(`   Duration: ${duration}ms`);
      console.log(`   Headers:`, res.headers);

      let responseData = "";
      res.on("data", (chunk) => {
        responseData += chunk.toString();
        console.log(`📦 Received chunk: ${chunk.length} bytes`);
      });

      res.on("end", () => {
        console.log("🏁 Response complete");
        console.log(`   Total response data:`, responseData);
      });

      res.on("error", (error) => {
        console.error("❌ Response stream error:", error.message);
      });
    },
  );

  httpsResponse.on("error", (error) => {
    const duration = Date.now() - httpsStartTime;
    console.error("❌ https.request failed:");
    console.error(`   Error: ${error.message}`);
    console.error(`   Duration: ${duration}ms`);
    if ("code" in error) {
      console.error(`   Code: ${error.code}`);
    }
  });

  console.log("📡 Sending https.request...");
  httpsResponse.end();
} catch (error) {
  console.error("❌ Certificate loading failed:");
  if (error instanceof Error) {
    console.error(`   Error: ${error.message}`);
    if ("code" in error) {
      console.error(`   Code: ${error.code}`);
    }
  } else {
    console.error(`   Error: ${String(error)}`);
  }
}
