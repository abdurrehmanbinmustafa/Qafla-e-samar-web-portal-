import { describe, expect, it } from "vitest";
import { createHotelSchema } from "./schemas.js";

describe("createHotelSchema", () => {
  it("accepts multiple hotel images in the media gallery", () => {
    const parsed = createHotelSchema.parse({
      slug: "grand-saraya",
      name: "Grand Saraya",
      city: "Makkah",
      country: "Saudi Arabia",
      address: "Near the Haram",
      stars: 4,
      description: "A comfortable stay near the holy sites.",
      nightlyPrice: 260,
      partnerPrice: 210,
      currency: "SAR",
      status: "ACTIVE",
      featured: true,
      media: [
        { type: "IMAGE", url: "https://images.example.com/hotel-front.jpg", altText: "Front view", sortOrder: 0, isCover: true },
        { type: "IMAGE", url: "https://images.example.com/hotel-room.jpg", altText: "Room view", sortOrder: 1, isCover: false },
        { type: "IMAGE", url: "https://images.example.com/hotel-lobby.jpg", altText: "Lobby", sortOrder: 2, isCover: false },
      ],
    });

    expect(parsed.media).toHaveLength(3);
    expect(parsed.media[0].isCover).toBe(true);
    expect(parsed.media[1].url).toContain("hotel-room");
  });
});
