/**
 * New Colour Board sheets extracted from the 3 PDFs in public/colour-board-new-sheets,
 * compressed to WebP (< 200 KB each) and served from the Supabase `colour-board` CDN.
 * `src` is the bucket object name; coloringSheets.ts maps it to the public CDN URL.
 */
import type { ColoringSheet } from "@/utils/coloringSheets";

export const NEW_COLORING_SHEETS: ColoringSheet[] = [
  // ---------- PDF 1: Scenic Adventures ----------
  { id: "nb1-01", title: "Mountain Bridge Stream", emoji: "🏔️", category: "nature", src: "nb1-01.webp" },
  { id: "nb1-02", title: "Windmill Meadow", emoji: "🌷", category: "nature", src: "nb1-02.webp" },
  { id: "nb1-03", title: "Palm Island Dock", emoji: "🌴", category: "nature", src: "nb1-03.webp" },
  { id: "nb1-04", title: "Starry Camping Night", emoji: "⛺", category: "adventure", src: "nb1-04.webp" },
  { id: "nb1-05", title: "Lighthouse by the Sea", emoji: "🌊", category: "places", src: "nb1-05.webp" },
  { id: "nb1-06", title: "Desert Oasis Palms", emoji: "🏜️", category: "nature", src: "nb1-06.webp" },
  { id: "nb1-07", title: "Magic Mushroom Forest", emoji: "🍄", category: "fantasy", src: "nb1-07.webp" },
  { id: "nb1-08", title: "Sleepy Moon Village", emoji: "🌙", category: "places", src: "nb1-08.webp" },
  { id: "nb1-09", title: "Cozy Cottage Path", emoji: "🏡", category: "places", src: "nb1-09.webp" },
  { id: "nb1-10", title: "Castle on the Bridge", emoji: "🏰", category: "fantasy", src: "nb1-10.webp" },
  { id: "nb1-11", title: "Duck Pond Willows", emoji: "🦆", category: "nature", src: "nb1-11.webp" },
  { id: "nb1-12", title: "Playground Fun Day", emoji: "🛝", category: "park", src: "nb1-12.webp" },
  { id: "nb1-13", title: "Snowman Winter Cabin", emoji: "⛄", category: "places", src: "nb1-13.webp" },
  { id: "nb1-14", title: "Sunflower Farm Barn", emoji: "🌻", category: "nature", src: "nb1-14.webp" },
  { id: "nb1-15", title: "Sandcastle Beach", emoji: "🏖️", category: "adventure", src: "nb1-15.webp" },
  { id: "nb1-16", title: "Sunny Mountain River", emoji: "⛰️", category: "nature", src: "nb1-16.webp" },
  { id: "nb1-17", title: "Cozy Fireplace Room", emoji: "🔥", category: "places", src: "nb1-17.webp" },
  { id: "nb1-18", title: "Daisy Garden Bees", emoji: "🐝", category: "nature", src: "nb1-18.webp" },

  // ---------- PDF 2: Princess Stories ----------
  { id: "nb2-01", title: "Palace Staircase Princess", emoji: "👸", category: "dolls", src: "nb2-01.webp" },
  { id: "nb2-02", title: "Winter Snow Princess", emoji: "❄️", category: "dolls", src: "nb2-02.webp" },
  { id: "nb2-03", title: "Ruffle Gown Princess", emoji: "👑", category: "dolls", src: "nb2-03.webp" },
  { id: "nb2-04", title: "Ballerina Princess", emoji: "🩰", category: "dolls", src: "nb2-04.webp" },
  { id: "nb2-05", title: "Birthday Party Princess", emoji: "🎂", category: "dolls", src: "nb2-05.webp" },
  { id: "nb2-06", title: "Ice Skating Princess", emoji: "⛸️", category: "dolls", src: "nb2-06.webp" },
  { id: "nb2-07", title: "Puppy Cuddle Girl", emoji: "🐶", category: "dolls", src: "nb2-07.webp" },
  { id: "nb2-08", title: "Arabian Night Princess", emoji: "🧞", category: "dolls", src: "nb2-08.webp" },
  { id: "nb2-09", title: "Unicorn Cuddle Princess", emoji: "🦄", category: "fantasy", src: "nb2-09.webp" },
  { id: "nb2-10", title: "Little Painter Artist", emoji: "🎨", category: "dolls", src: "nb2-10.webp" },
  { id: "nb2-11", title: "Swan Lake Princess", emoji: "🦢", category: "dolls", src: "nb2-11.webp" },
  { id: "nb2-12", title: "Royal Throne Queen", emoji: "🏰", category: "dolls", src: "nb2-12.webp" },
  { id: "nb2-13", title: "Pony Rider Friend", emoji: "🐴", category: "animals", src: "nb2-13.webp" },

  // ---------- PDF 3: Happy Vehicles ----------
  { id: "nb3-01", title: "Happy Steam Train", emoji: "🚂", category: "vehicles", src: "nb3-01.webp" },
  { id: "nb3-02", title: "Sunny Sailboat", emoji: "⛵", category: "vehicles", src: "nb3-02.webp" },
  { id: "nb3-03", title: "Happy Airplane", emoji: "✈️", category: "vehicles", src: "nb3-03.webp" },
  { id: "nb3-04", title: "School Bus Ride", emoji: "🚌", category: "vehicles", src: "nb3-04.webp" },
  { id: "nb3-05", title: "Ice Cream Truck", emoji: "🍦", category: "vehicles", src: "nb3-05.webp" },
  { id: "nb3-06", title: "Deep Sea Submarine", emoji: "🌊", category: "vehicles", src: "nb3-06.webp" },
  { id: "nb3-07", title: "Rocket Launch", emoji: "🚀", category: "adventure", src: "nb3-07.webp" },
  { id: "nb3-08", title: "Pirate Ship", emoji: "🏴‍☠️", category: "adventure", src: "nb3-08.webp" },
  { id: "nb3-09", title: "Racing Car Finish", emoji: "🏁", category: "vehicles", src: "nb3-09.webp" },
  { id: "nb3-10", title: "Helicopter Pad", emoji: "🚁", category: "vehicles", src: "nb3-10.webp" },
  { id: "nb3-11", title: "Farm Tractor", emoji: "🚜", category: "vehicles", src: "nb3-11.webp" },
  { id: "nb3-12", title: "Police Car", emoji: "🚓", category: "vehicles", src: "nb3-12.webp" },
];
