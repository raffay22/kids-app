import {
  shuffle,
  type LogicObjectId,
} from "@/utils/logicPuzzles";

/** Kid-clear category groups used to build many Odd-One-Out rounds. */
export const ODD_CATEGORIES: { id: string; label: string; members: LogicObjectId[] }[] = [
  {
    id: "fruits",
    label: "fruits",
    members: [
      "apple",
      "banana",
      "grapes",
      "strawberry",
      "orange",
      "watermelon",
      "cherry",
      "pear",
      "peach",
      "pineapple",
      "mango",
      "lemon",
      "kiwi",
    ],
  },
  {
    id: "vegetables",
    label: "vegetables",
    members: ["carrot", "corn", "tomato", "broccoli", "potato"],
  },
  {
    id: "shapes",
    label: "shapes",
    members: ["circle", "triangle", "square", "star", "heart", "diamond"],
  },
  {
    id: "sky",
    label: "things in the sky",
    members: ["sun", "moon", "star", "cloud", "rainbow", "plane", "rocket", "helicopter", "kite"],
  },
  {
    id: "animals",
    label: "animals",
    members: [
      "dog",
      "cat",
      "bunny",
      "duck",
      "frog",
      "fish",
      "bird",
      "bee",
      "butterfly",
      "lion",
      "tiger",
      "elephant",
      "monkey",
      "panda",
      "sheep",
      "cow",
      "horse",
      "owl",
      "penguin",
      "mouse",
      "chick",
    ],
  },
  {
    id: "ocean",
    label: "ocean friends",
    members: ["fish", "octopus", "crab", "whale", "dolphin", "boat", "submarine"],
  },
  {
    id: "farm",
    label: "farm friends",
    members: ["cow", "sheep", "horse", "chick", "duck", "corn", "carrot"],
  },
  {
    id: "bugs",
    label: "little bugs",
    members: ["bee", "butterfly", "ladybug", "snail"],
  },
  {
    id: "vehicles",
    label: "vehicles",
    members: [
      "car",
      "bus",
      "train",
      "plane",
      "boat",
      "bike",
      "rocket",
      "truck",
      "taxi",
      "helicopter",
      "ambulance",
      "firetruck",
      "scooter",
    ],
  },
  {
    id: "toys",
    label: "toys",
    members: ["ball", "block", "car", "teddy", "train", "rocket", "kite", "robot", "dice", "yo_yo", "gamepad"],
  },
  {
    id: "nature",
    label: "nature friends",
    members: ["flower", "tree", "leaf", "butterfly", "bee", "bird", "cactus", "mushroom", "palm", "seedling"],
  },
  {
    id: "food",
    label: "yummy foods",
    members: [
      "cookie",
      "cake",
      "pizza",
      "icecream",
      "burger",
      "fries",
      "donut",
      "popcorn",
      "candy",
      "bread",
      "cheese",
      "egg",
      "honey",
    ],
  },
  {
    id: "sweets",
    label: "sweet treats",
    members: ["cookie", "cake", "icecream", "donut", "candy", "honey"],
  },
  {
    id: "school",
    label: "school things",
    members: ["book", "pencil", "crayon", "cup", "scissors", "backpack", "ruler", "globe"],
  },
  {
    id: "clothes",
    label: "things to wear",
    members: ["hat", "shoe", "shirt", "socks", "dress", "pants", "gloves", "scarf", "glasses", "crown"],
  },
  {
    id: "music",
    label: "music things",
    members: ["drum", "guitar", "piano", "trumpet", "violin", "mic", "headphones", "notes", "bell"],
  },
  {
    id: "pretty",
    label: "pretty sparkly things",
    members: ["heart", "flower", "star", "rainbow", "diamond", "crown"],
  },
  {
    id: "sports",
    label: "sports things",
    members: ["ball", "basketball", "tennis", "baseball", "trophy", "bike"],
  },
  {
    id: "home",
    label: "home things",
    members: ["bed", "chair", "lamp", "clock", "key", "phone", "camera", "cup"],
  },
  {
    id: "weather",
    label: "weather things",
    members: ["sun", "cloud", "rainbow", "snowflake", "umbrella", "snowman"],
  },
];

/** Near-miss distractors — look related, but do not belong. */
export const CLOSE_OUTSIDERS: Record<string, LogicObjectId[]> = {
  fruits: ["cookie", "cake", "flower", "ball", "pizza", "carrot", "tomato", "donut"],
  vegetables: ["apple", "banana", "flower", "tree", "cookie", "ball"],
  animals: ["teddy", "car", "robot", "block", "shoe", "pizza"],
  vehicles: ["ball", "block", "bird", "fish", "kite", "dolphin"],
  toys: ["apple", "dog", "shoe", "book", "flower", "carrot"],
  food: ["ball", "flower", "block", "shoe", "car", "leaf"],
  farm: ["lion", "tiger", "car", "plane", "robot", "pizza"],
  ocean: ["dog", "cat", "car", "tree", "bird", "cow"],
  sports: ["cookie", "book", "flower", "cat", "lamp", "pizza"],
  home: ["car", "dog", "tree", "rocket", "banana", "fish"],
  sky: ["flower", "bird", "butterfly", "apple", "fish", "tree", "umbrella"],
  nature: ["sun", "moon", "rainbow", "apple", "dog", "car", "snowman"],
  shapes: ["ball", "cookie", "sun", "orange", "pizza", "clock"],
  school: ["teddy", "pizza", "car", "leaf", "drum", "banana"],
  clothes: ["teddy", "ball", "book", "flower", "cake", "robot"],
  music: ["ball", "book", "car", "flower", "cup", "phone"],
  pretty: ["apple", "sun", "moon", "dog", "cake", "cookie"],
  bugs: ["bird", "plane", "fish", "car", "flower", "robot"],
  weather: ["flower", "apple", "dog", "car", "pizza", "book"],
  sweets: ["carrot", "broccoli", "ball", "shoe", "car", "leaf"],
};

export function combinations3<T>(items: T[]): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length - 2; i += 1) {
    for (let j = i + 1; j < items.length - 1; j += 1) {
      for (let k = j + 1; k < items.length; k += 1) {
        out.push([items[i], items[j], items[k]]);
      }
    }
  }
  return out;
}

export function combinations4<T>(items: T[]): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length - 3; i += 1) {
    for (let j = i + 1; j < items.length - 2; j += 1) {
      for (let k = j + 1; k < items.length - 1; k += 1) {
        for (let m = k + 1; m < items.length; m += 1) {
          out.push([items[i], items[j], items[k], items[m]]);
        }
      }
    }
  }
  return out;
}

export { shuffle };
