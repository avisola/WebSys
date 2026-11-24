/**
 * BantayBotEngine - Intelligent AI Advisory and Chat Assistant for BantayBatangas
 * Handles conversation state, contextual prompts, quick questions, and action card dispatching (Screen 4)
 */

export class BantayBotEngine {
    constructor(options = {}) {
        this.apiKey = options.apiKey || null;
        this.botName = "BantayBot";
        this.messages = [];
        this.quickQuestions = [
            "Where is the nearest shelter?",
            "Is my area flood-prone?",
            "What should I do now?"
        ];

        // Seed initial greeting message
        this.resetChat();
    }

    /**
     * Reset chat to initial state
     */
    resetChat() {
        this.messages = [
            {
                id: "msg_init",
                sender: "bot",
                timestamp: new Date().toISOString(),
                text: "Magandang araw! Ako si BantayBot, ang iyong disaster preparedness assistant sa Batangas City. Ano ang nais mong malaman tungkol sa hazards o evacuation centers sa iyong lugar?",
                actionCard: null
            }
        ];
        return this.messages;
    }

    /**
     * Get available quick questions for Screen 4
     */
    getQuickQuestions() {
        return this.quickQuestions;
    }

    /**
     * Get all chat messages
     */
    getMessageHistory() {
        return this.messages;
    }

    /**
     * Ask a question or submit input to BantayBot
     * @param {string} userQuery 
     * @param {Object} context - Real-time context (location, hazardAssessment, weather, nearestShelters)
     * @returns {Promise<Object>} generated bot response
     */
    async ask(userQuery, context = {}) {
        if (!userQuery || typeof userQuery !== "string") {
            throw new Error("Query text is required.");
        }

        const queryClean = userQuery.trim();

        // 1. Record user message
        const userMsg = {
            id: `msg_${Date.now()}_user`,
            sender: "user",
            timestamp: new Date().toISOString(),
            text: queryClean
        };
        this.messages.push(userMsg);

        // 2. Check for quick-question / intent matching
        const normalized = queryClean.toLowerCase();
        let botResponse = null;

        if (normalized.includes("nearest shelter") || normalized.includes("shelter") || normalized.includes("evacuation center")) {
            botResponse = this.handleNearestShelterQuery(context);
        } else if (normalized.includes("flood") || normalized.includes("baha")) {
            botResponse = this.handleFloodQuery(context);
        } else if (normalized.includes("what should i do") || normalized.includes("ano dapat gawin") || normalized.includes("action")) {
            botResponse = this.handleActionAdviceQuery(context);
        } else if (normalized.includes("fault") || normalized.includes("lindol") || normalized.includes("earthquake")) {
            botResponse = this.handleSeismicQuery(context);
        } else {
            // Free-form LLM call or fallback
            if (this.apiKey) {
                try {
                    botResponse = await this.callGeminiAPI(queryClean, context);
                } catch (err) {
                    botResponse = this.generateContextualFallback(queryClean, context);
                }
            } else {
                botResponse = this.generateContextualFallback(queryClean, context);
            }
        }

        const botMsg = {
            id: `msg_${Date.now()}_bot`,
            sender: "bot",
            timestamp: new Date().toISOString(),
            text: botResponse.text,
            actionCard: botResponse.actionCard || null
        };
        this.messages.push(botMsg);

        return botMsg;
    }

    /**
     * Quick Question 1: "Where is the nearest shelter?"
     */
    handleNearestShelterQuery(context) {
        const shelters = context.nearestShelters || [];
        const topShelter = shelters[0];

        if (!topShelter) {
            return {
                text: "Pakitiyak ang iyong lokasyon sa mapa upang makita ang pinakamalapit na designated evacuation shelter sa Batangas City."
            };
        }

        return {
            text: `Ang pinakamalapit na designated evacuation center mula sa iyong lokasyon ay ang ${topShelter.name} (${topShelter.distanceFormatted}, humigit-kumulang ${topShelter.walkTimeFormatted} o ${topShelter.driveTimeFormatted}). May kapasidad itong ${topShelter.capacityFormatted}.`,
            actionCard: {
                title: topShelter.name,
                subtitle: `${topShelter.distanceFormatted} | ${topShelter.walkTimeFormatted}`,
                facilityId: topShelter.id,
                actions: [
                    { label: "Show route", type: "SHOW_ROUTE", facilityId: topShelter.id },
                    { label: "Details", type: "VIEW_DETAILS", facilityId: topShelter.id }
                ]
            }
        };
    }

    /**
     * Quick Question 2: "Is my area flood-prone?"
     */
    handleFloodQuery(context) {
        const loc = context.location?.barangay || "iyong napiling lugar";
        const flood = context.hazardAssessment?.hazardLevels?.flooding;
        const level = flood ? flood.level : "LOW";
        const desc = flood ? flood.description : "Normal rainfall absorption";

        let advice = "";
        if (level === "HIGH" || level === "VERY HIGH") {
            advice = `Mataas ang posibilidad ng pagbaha kapag may tuloy-tuloy na ulan o bagyo. Maghanda ng Go-Bag at alamin ang ligtas na ruta papuntang evacuation center.`;
        } else if (level === "MODERATE") {
            advice = `Katamtaman ang panganib ng pagbaha. Maaaring magka-gutter-deep water sa mabababang kalsada.`;
        } else {
            advice = `Mababa o minimal ang banta ng pagbaha sa kasalukuyang spot ayon sa opisyal na MGB hazard map.`;
        }

        return {
            text: `Sa ${loc}, ang Flooding Hazard level ay ${level} (${desc}). ${advice}`,
            actionCard: {
                title: `Flood Risk: ${level}`,
                subtitle: loc,
                actions: [
                    { label: "View Hazard Layers", type: "TOGGLE_LAYER", layerId: "flooding" }
                ]
            }
        };
    }

    /**
     * Quick Question 3: "What should I do now?"
     */
    handleActionAdviceQuery(context) {
        const overall = context.hazardAssessment?.overallRiskLevel || "LOW";
        const recommendations = context.hazardAssessment?.safetyRecommendations || [
            "Manatiling nakatutok sa mga anunsyo ng CDRRMO Batangas.",
            "Ihanda ang emergency family kit at komunikasyon."
        ];

        const recList = recommendations.map(r => `• ${r}`).join("\n");

        return {
            text: `Batay sa kasalukuyang pagsusuri (Overall Risk: ${overall}), narito ang mga dapat mong gawin ngayon:\n\n${recList}`,
            actionCard: {
                title: `Disaster Preparedness: ${overall} Risk`,
                subtitle: "Batangas City DRRM Guidelines",
                actions: [
                    { label: "Emergency Hotlines", type: "OPEN_HOTLINES" }
                ]
            }
        };
    }

    /**
     * Seismic query handler
     */
    handleSeismicQuery(context) {
        const seismic = context.hazardAssessment?.seismicAssessmentResults;
        if (!seismic) {
            return { text: "Walang na-detect na malapit na fault line sa agarang 100 metrong radius. Ligtas sa ground rupture ang napiling lokasyon." };
        }

        return {
            text: `Ayon sa PHIVOLCS: Ang pinakamalapit na fault ay ${seismic.nearestActiveFault}. Ang Ground Rupture ay ${seismic.groundRupture}, at ang inaasahang Ground Shaking ay ${seismic.groundShaking}. Panatilihing may Duck, Cover, and Hold awareness sa bahay o opisina.`
        };
    }

    /**
     * Contextual fallback logic when offline or free-form question
     */
    generateContextualFallback(query, context) {
        const barangay = context.location?.barangay || "Batangas City";
        const flood = context.hazardAssessment?.hazardLevels?.flooding?.level || "LOW";
        const landslide = context.hazardAssessment?.hazardLevels?.landslide?.level || "LITTLE TO NONE";
        const surge = context.hazardAssessment?.hazardLevels?.stormSurge?.level || "LITTLE TO NONE";
        const temp = context.weather?.current?.temperatureFormatted || "30°C";

        return {
            text: `Nasa ${barangay} ka. Ang kasalukuyang tala: Baha (${flood}), Landslide (${landslide}), Storm Surge (${surge}), Temperatura (${temp}). Para sa agarang saklolo, maaari mong tawagan ang Batangas CDRRMO sa (043) 723-8888 o 911.`
        };
    }

    /**
     * Call Gemini API endpoint
     */
    async callGeminiAPI(query, context) {
        const prompt = `You are BantayBot, an AI disaster risk reduction and preparedness assistant for Batangas City, Philippines.
Resident location: ${context.location?.fullAddress || "Batangas City"}
Hazard levels:
- Flooding: ${context.hazardAssessment?.hazardLevels?.flooding?.level}
- Landslide: ${context.hazardAssessment?.hazardLevels?.landslide?.level}
- Storm Surge: ${context.hazardAssessment?.hazardLevels?.stormSurge?.level}
- Nearest fault: ${context.hazardAssessment?.seismicAssessmentResults?.nearestActiveFault}
Weather: ${context.weather?.current?.condition}, ${context.weather?.current?.temperatureFormatted}
Nearest Shelter: ${context.nearestShelters?.[0]?.name} (${context.nearestShelters?.[0]?.distanceFormatted})

Resident asks: "${query}"

Answer in 2-4 sentences in clear, friendly Filipino/English (Taglish or plain English). Be practical, specific with place names, and empathetic. If recommending evacuation, cite the nearest shelter.`;

        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${this.apiKey}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        });

        if (!res.ok) throw new Error(`Gemini API error: ${res.status}`);
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "AI advisory unavailable.";

        return { text };
    }
}
