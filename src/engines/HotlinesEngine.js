/**
 * HotlinesEngine - Manages Emergency Hotlines directory, priority banners,
 * category filtering, search, and user saved/favorite hotlines matching Screen 6.
 */

import { EMERGENCY_HOTLINES, HOTLINE_CATEGORIES } from "../data/hotlines.js";

export class HotlinesEngine {
    constructor() {
        this.hotlines = EMERGENCY_HOTLINES;
        this.categories = HOTLINE_CATEGORIES;
        this.savedHotlineIds = new Set();
        this.selectedCategory = "ALL";
        this.searchQuery = "";
    }

    /**
     * Get the top priority national emergency hotline (Priority banner on Screen 6)
     */
    getPriorityBanner() {
        return this.hotlines.find(h => h.isPriority) || this.hotlines[0];
    }

    /**
     * Get available category filter options
     */
    getCategories() {
        return this.categories;
    }

    /**
     * Set active category filter
     * @param {string} categoryId 
     */
    setCategory(categoryId) {
        const found = this.categories.some(c => c.id === categoryId);
        if (!found) {
            throw new Error(`Category "${categoryId}" does not exist.`);
        }
        this.selectedCategory = categoryId;
        return this.selectedCategory;
    }

    /**
     * Set search query
     * @param {string} query 
     */
    setSearchQuery(query) {
        this.searchQuery = (query || "").trim();
        return this.searchQuery;
    }

    /**
     * Get filtered list of hotlines based on category and search query
     * @returns {Array<Object>}
     */
    getFilteredHotlines() {
        return this.hotlines
            .filter(h => {
                // Priority banner is displayed separately at top
                if (h.isPriority) return false;

                // Category filter
                if (this.selectedCategory !== "ALL" && h.category !== this.selectedCategory) {
                    return false;
                }

                // Text search filter
                if (this.searchQuery) {
                    const q = this.searchQuery.toLowerCase();
                    const matchName = h.name.toLowerCase().includes(q);
                    const matchShort = h.shortName.toLowerCase().includes(q);
                    const matchPhone = h.phone.includes(q);
                    const matchDesc = h.description && h.description.toLowerCase().includes(q);
                    return matchName || matchShort || matchPhone || matchDesc;
                }

                return true;
            })
            .map(h => ({
                ...h,
                isSaved: this.savedHotlineIds.has(h.id)
            }));
    }

    /**
     * Save a hotline to favorites
     * @param {string} hotlineId 
     */
    saveHotline(hotlineId) {
        const exists = this.hotlines.some(h => h.id === hotlineId);
        if (!exists) throw new Error(`Hotline "${hotlineId}" not found.`);
        this.savedHotlineIds.add(hotlineId);
        return { hotlineId, isSaved: true };
    }

    /**
     * Remove hotline from saved
     * @param {string} hotlineId 
     */
    removeSavedHotline(hotlineId) {
        this.savedHotlineIds.delete(hotlineId);
        return { hotlineId, isSaved: false };
    }

    /**
     * Toggle saved status
     * @param {string} hotlineId 
     */
    toggleSaveHotline(hotlineId) {
        if (this.savedHotlineIds.has(hotlineId)) {
            return this.removeSavedHotline(hotlineId);
        } else {
            return this.saveHotline(hotlineId);
        }
    }

    /**
     * Get all saved/favorite hotlines
     */
    getSavedHotlines() {
        return this.hotlines
            .filter(h => this.savedHotlineIds.has(h.id))
            .map(h => ({ ...h, isSaved: true }));
    }

    /**
     * Trigger dial action payload (Screen 6: "Call" button / "CALL NOW" banner)
     * @param {string} hotlineId 
     * @returns {Object} dial instruction
     */
    triggerCall(hotlineId) {
        const hotline = this.hotlines.find(h => h.id === hotlineId);
        if (!hotline) throw new Error(`Hotline "${hotlineId}" not found.`);

        return {
            action: "DIAL_PHONE",
            hotlineId: hotline.id,
            agencyName: hotline.name,
            phoneNumber: hotline.phone,
            dialUri: hotline.dialUri || `tel:${hotline.phone.replace(/[^0-9+]/g, "")}`
        };
    }
}
