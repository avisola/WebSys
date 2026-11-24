/**
 * Comprehensive Automated Logic Verification Script
 * Validates all domain engines and business logic against the project specification and wireframes.
 */

import { BantayBatangasCore } from "../src/core/BantayBatangasCore.js";

async function runTests() {
    console.log("=================================================");
    console.log("   BantayBatangas Business Logic Verification   ");
    console.log("=================================================\n");

    const app = new BantayBatangasCore();
    let passed = 0;
    let total = 0;

    function assert(condition, testName) {
        total++;
        if (condition) {
            console.log(`[PASS] ${testName}`);
            passed++;
        } else {
            console.error(`[FAIL] ${testName}`);
        }
    }

    // ----------------------------------------------------------------
    // TEST 1: SCREEN 1 - Location Search & Boundary Validation
    // ----------------------------------------------------------------
    console.log("\n--- Testing Screen 1: Location & Boundary Logic ---");
    const searchResults = app.searchLocation("Alangilan");
    assert(searchResults.length > 0, "Location search returns matches for 'Alangilan'");
    assert(searchResults[0].name === "Alangilan", "First match is Alangilan");

    // Boundary check
    const insideBatangas = app.locationEngine.isInsideCity(13.78097, 121.06598);
    assert(insideBatangas === true, "Alangilan coordinates (13.78097, 121.06598) are inside Batangas City");

    const outsideBatangas = app.locationEngine.isInsideCity(14.5995, 120.9842); // Manila
    assert(outsideBatangas === false, "Manila coordinates are correctly flagged as outside Batangas City");

    // ----------------------------------------------------------------
    // TEST 2: SCREEN 2 - Setting Location & Multi-Hazard Assessment
    // ----------------------------------------------------------------
    console.log("\n--- Testing Screen 2: Map and Results Assessment ---");
    const state = await app.setLocationByQuery("Alangilan");
    assert(app.getActiveScreen() === "MAP_RESULTS_PAGE", "App navigates to MAP_RESULTS_PAGE upon setting location");

    const assessment = app.getHazardAssessment();
    assert(assessment !== null, "Hazard assessment is generated");
    assert(assessment.location.barangay === "Alangilan", "Assessment matches Alangilan");

    // Check Hazard Cards
    const { flooding, landslide, stormSurge } = assessment.hazardLevels;
    assert(flooding && flooding.level, `Flooding Hazard level evaluated: ${flooding.level}`);
    assert(landslide && landslide.level, `Landslide Hazard level evaluated: ${landslide.level}`);
    assert(stormSurge && stormSurge.level, `Storm Surge Hazard level evaluated: ${stormSurge.level}`);

    // Check Seismic Assessment Table
    const seismic = assessment.seismicAssessmentResults;
    assert(seismic.nearestActiveFault.includes("Fault"), `Nearest fault resolved: ${seismic.nearestActiveFault}`);
    assert(seismic.groundRupture === "Safe", `Ground rupture status: ${seismic.groundRupture}`);
    assert(seismic.groundShaking.includes("Intensity VIII"), `Ground shaking PEIS: ${seismic.groundShaking}`);
    assert(seismic.liquefaction !== undefined, `Liquefaction status: ${seismic.liquefaction}`);
    assert(seismic.tsunami !== undefined, `Tsunami status: ${seismic.tsunami}`);

    // ----------------------------------------------------------------
    // TEST 3: SCREEN 3 - Nearest Shelters & Route Calculation
    // ----------------------------------------------------------------
    console.log("\n--- Testing Screen 3: Shelter Finder & Routing Logic ---");
    const shelters = app.getNearestShelters();
    assert(Array.isArray(shelters) && shelters.length > 0, "Nearest shelters list is populated");
    assert(shelters[0].distanceKm <= shelters[1].distanceKm, "Shelters are correctly sorted by distance ascending");

    const closest = shelters[0];
    console.log(`Nearest shelter: ${closest.name} (${closest.distanceFormatted}, ${closest.walkTimeFormatted})`);

    // Route generation
    const route = app.selectShelterAndRoute(closest.id);
    assert(route !== null, "Route successfully calculated");
    assert(route.facilityId === closest.id, "Active route matches selected shelter ID");
    assert(route.waypoints.length >= 2, `Route waypoints generated: ${route.waypoints.length} points`);
    assert(route.shelterInfoCard.name === closest.name, "Shelter info card populated");
    assert(route.shelterInfoCard.callAction.startsWith("tel:"), "One-tap call action URI formatted");

    // Route clear
    app.clearRoute();
    assert(app.getActiveRoute() === null, "Clear Route correctly resets active route state");

    // ----------------------------------------------------------------
    // TEST 4: SCREEN 4 - AI Chat Assistant (BantayBot)
    // ----------------------------------------------------------------
    console.log("\n--- Testing Screen 4: AI Chat Box (BantayBot) ---");
    const quickQuestions = app.getBotQuickQuestions();
    assert(quickQuestions.length === 3, "All 3 quick questions available");

    // Ask Quick Question 1: Nearest Shelter
    const reply1 = await app.askBot("Where is the nearest shelter?");
    assert(reply1.text.includes(closest.name), "BantayBot accurately names the nearest shelter");
    assert(reply1.actionCard !== null, "Action card is included with Show route action");

    // Ask Quick Question 2: Flood-prone
    const reply2 = await app.askBot("Is my area flood-prone?");
    assert(reply2.text.includes("Flooding Hazard"), "BantayBot answers flood query referencing hazard level");

    // Ask Quick Question 3: What to do
    const reply3 = await app.askBot("What should I do now?");
    assert(reply3.text.includes("dapat mong gawin"), "BantayBot delivers prioritized action steps");

    // ----------------------------------------------------------------
    // TEST 5: SCREEN 5 - Layers Menu & Filters
    // ----------------------------------------------------------------
    console.log("\n--- Testing Screen 5: Layers Menu Logic ---");
    const initialFloodState = app.getHazardLayers().find(l => l.id === "flooding").enabled;
    app.toggleHazardLayer("flooding");
    const newFloodState = app.getHazardLayers().find(l => l.id === "flooding").enabled;
    assert(newFloodState === !initialFloodState, "Hazard layer toggle flips enabled state");

    app.setBaseMap("satellite");
    assert(app.layersEngine.getBaseMap() === "satellite", "Basemap correctly switched to satellite");

    app.resetFilters();
    assert(app.layersEngine.getBaseMap() === "street", "Reset filters restores default basemap");
    assert(app.getHazardLayers().find(l => l.id === "flooding").enabled === true, "Reset filters restores default layers");

    // ----------------------------------------------------------------
    // TEST 6: SCREEN 6 - Emergency Hotlines Directory
    // ----------------------------------------------------------------
    console.log("\n--- Testing Screen 6: Emergency Hotlines Logic ---");
    const priority = app.getPriorityHotline();
    assert(priority.phone === "911", "Priority banner identifies National Emergency 911");

    // Category filter: Medical
    const medicalHotlines = app.getFilteredHotlines({ category: "MEDICAL" });
    assert(medicalHotlines.every(h => h.category === "MEDICAL"), "Category filter only returns Medical hotlines");

    // Search filter
    const fireHotlines = app.getFilteredHotlines({ category: "ALL", query: "Fire" });
    assert(fireHotlines.length > 0 && fireHotlines[0].name.includes("Fire"), "Search bar filters hotlines by agency name");

    // Save / Favorite
    const testHotline = medicalHotlines[0];
    app.saveHotline(testHotline.id);
    assert(app.getSavedHotlines().some(h => h.id === testHotline.id), "Hotline saved to favorites");

    const dialAction = app.triggerCall(testHotline.id);
    assert(dialAction.action === "DIAL_PHONE" && dialAction.dialUri.startsWith("tel:"), "Dial phone action properly formatted");

    // ----------------------------------------------------------------
    // FINAL RESULTS
    // ----------------------------------------------------------------
    console.log("\n=================================================");
    console.log(`Tests Completed: ${passed} / ${total} Passed`);
    console.log("=================================================");
}

runTests().catch(console.error);
