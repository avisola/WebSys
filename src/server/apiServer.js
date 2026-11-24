/**
 * Optional Backend API Server for BantayBatangas
 * 
 * Uses pure Node.js standard library (http, url) with ZERO external dependencies.
 * Provides a clean RESTful backend service for:
 * - Securing the Gemini AI API Key (never exposing keys on the frontend)
 * - Serving centralized Hazard Assessments, Nearest Shelters, and Hotlines
 * - Offloading routing computations for mobile or web clients
 */

import http from "http";
import { URL } from "url";
import { BantayBatangasCore } from "../core/BantayBatangasCore.js";

export function createServer(config = {}) {
    const port = config.port || process.env.PORT || 3000;
    const apiKey = config.geminiApiKey || process.env.GEMINI_API_KEY || null;

    const core = new BantayBatangasCore({ geminiApiKey: apiKey });

    const server = http.createServer(async (req, res) => {
        // CORS Headers
        res.setHeader("Access-Control-Allow-Origin", "*");
        res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
        res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

        if (req.method === "OPTIONS") {
            res.writeHead(204);
            res.end();
            return;
        }

        const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
        const pathname = parsedUrl.pathname;

        try {
            // Helper to parse JSON body
            const readBody = () => new Promise((resolve, reject) => {
                let data = "";
                req.on("data", chunk => { data += chunk; });
                req.on("end", () => {
                    try { resolve(data ? JSON.parse(data) : {}); }
                    catch (e) { reject(new Error("Invalid JSON body")); }
                });
            });

            // ROUTE: Health check
            if (pathname === "/api/health" && req.method === "GET") {
                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ status: "healthy", system: "BantayBatangas API", version: "1.0.0" }));
                return;
            }

            // ROUTE: Search location
            // GET /api/locations?q=Alangilan
            if (pathname === "/api/locations" && req.method === "GET") {
                const q = parsedUrl.searchParams.get("q") || "";
                const results = core.searchLocation(q);
                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ success: true, data: results }));
                return;
            }

            // ROUTE: Evaluate Hazard Assessment
            // POST /api/assess  Body: { lat: 13.78097, lng: 121.06598 }
            if (pathname === "/api/assess" && req.method === "POST") {
                const body = await readBody();
                const lat = parseFloat(body.lat);
                const lng = parseFloat(body.lng);

                if (isNaN(lat) || isNaN(lng)) {
                    res.writeHead(400, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ success: false, error: "lat and lng must be valid numbers" }));
                    return;
                }

                const state = await core.setLocationByCoordinates(lat, lng);
                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ success: true, data: state }));
                return;
            }

            // ROUTE: Nearest Shelters
            // GET /api/shelters/nearest?lat=13.78097&lng=121.06598
            if (pathname === "/api/shelters/nearest" && req.method === "GET") {
                const lat = parseFloat(parsedUrl.searchParams.get("lat"));
                const lng = parseFloat(parsedUrl.searchParams.get("lng"));

                if (isNaN(lat) || isNaN(lng)) {
                    res.writeHead(400, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ success: false, error: "lat and lng query params required" }));
                    return;
                }

                const shelters = core.routingEngine.getNearestShelters(lat, lng, 5);
                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ success: true, data: shelters }));
                return;
            }

            // ROUTE: Calculate Route to Shelter
            // POST /api/shelters/route Body: { shelterId: "shelter_bsu_gym", userLat: 13.78, userLng: 121.06 }
            if (pathname === "/api/shelters/route" && req.method === "POST") {
                const body = await readBody();
                const { shelterId, userLat, userLng } = body;

                if (!shelterId || isNaN(userLat) || isNaN(userLng)) {
                    res.writeHead(400, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ success: false, error: "shelterId, userLat, and userLng required" }));
                    return;
                }

                const route = core.routingEngine.selectFacilityAndRoute(shelterId, userLat, userLng);
                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ success: true, data: route }));
                return;
            }

            // ROUTE: AI Chat Assistant (BantayBot)
            // POST /api/chat  Body: { query: "Where is the nearest shelter?", lat: 13.78, lng: 121.06 }
            if (pathname === "/api/chat" && req.method === "POST") {
                const body = await readBody();
                const { query, lat, lng } = body;

                if (!query) {
                    res.writeHead(400, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ success: false, error: "query text is required" }));
                    return;
                }

                if (lat && lng && !core.currentLocation) {
                    await core.setLocationByCoordinates(parseFloat(lat), parseFloat(lng));
                }

                const response = await core.askBot(query);
                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ success: true, data: response }));
                return;
            }

            // ROUTE: Emergency Hotlines
            // GET /api/hotlines?category=MEDICAL&q=Hospital
            if (pathname === "/api/hotlines" && req.method === "GET") {
                const category = parsedUrl.searchParams.get("category");
                const q = parsedUrl.searchParams.get("q") || "";

                const hotlines = core.getFilteredHotlines({ category, query: q });
                const priority = core.getPriorityHotline();

                res.writeHead(200, { "Content-Type": "application/json" });
                res.end(JSON.stringify({
                    success: true,
                    data: {
                        priorityBanner: priority,
                        hotlines
                    }
                }));
                return;
            }

            // 404 Not Found
            res.writeHead(404, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ success: false, error: "Endpoint not found" }));

        } catch (err) {
            res.writeHead(500, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ success: false, error: err.message }));
        }
    });

    return {
        server,
        core,
        start: () => new Promise(resolve => server.listen(port, () => resolve(port))),
        stop: () => new Promise(resolve => server.close(resolve))
    };
}
