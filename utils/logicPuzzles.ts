/** Cognitive Logic Puzzles — data + session limits. */

export const FREE_LOGIC_ROUNDS_PER_SESSION = 3;
export const STARS_PER_LOGIC_SOLVE = 5;
export const TANGRAM_SNAP_RADIUS_PX = 40;
export const TANGRAM_SNAP_RADIUS_ADVANCED_PX = 14;
export const TANGRAM_SNAP_RADIUS_PRO_PX = 6;

export type LogicMode = "pattern" | "tangram" | "odd-one-out" | "multiply";

export type LogicDifficulty = "easy" | "advanced" | "pro";

export type LogicObjectId =
  | "star"
  | "moon"
  | "sun"
  | "cloud"
  | "rainbow"
  | "heart"
  | "circle"
  | "triangle"
  | "square"
  | "diamond"
  | "apple"
  | "banana"
  | "grapes"
  | "strawberry"
  | "orange"
  | "watermelon"
  | "cherry"
  | "pear"
  | "peach"
  | "pineapple"
  | "mango"
  | "lemon"
  | "kiwi"
  | "car"
  | "bus"
  | "train"
  | "plane"
  | "boat"
  | "bike"
  | "rocket"
  | "truck"
  | "taxi"
  | "helicopter"
  | "ambulance"
  | "firetruck"
  | "scooter"
  | "submarine"
  | "ball"
  | "block"
  | "teddy"
  | "kite"
  | "robot"
  | "dice"
  | "yo_yo"
  | "gamepad"
  | "flower"
  | "tree"
  | "leaf"
  | "cactus"
  | "mushroom"
  | "palm"
  | "seedling"
  | "snowflake"
  | "fish"
  | "bird"
  | "dog"
  | "cat"
  | "bunny"
  | "duck"
  | "frog"
  | "butterfly"
  | "bee"
  | "lion"
  | "tiger"
  | "elephant"
  | "monkey"
  | "panda"
  | "sheep"
  | "cow"
  | "horse"
  | "owl"
  | "penguin"
  | "snail"
  | "ladybug"
  | "mouse"
  | "chick"
  | "octopus"
  | "crab"
  | "whale"
  | "dolphin"
  | "cookie"
  | "cake"
  | "pizza"
  | "icecream"
  | "burger"
  | "fries"
  | "donut"
  | "popcorn"
  | "candy"
  | "bread"
  | "cheese"
  | "egg"
  | "honey"
  | "carrot"
  | "corn"
  | "tomato"
  | "broccoli"
  | "potato"
  | "book"
  | "pencil"
  | "crayon"
  | "cup"
  | "scissors"
  | "backpack"
  | "ruler"
  | "globe"
  | "hat"
  | "shoe"
  | "shirt"
  | "socks"
  | "dress"
  | "pants"
  | "gloves"
  | "scarf"
  | "glasses"
  | "crown"
  | "drum"
  | "guitar"
  | "piano"
  | "trumpet"
  | "violin"
  | "mic"
  | "headphones"
  | "notes"
  | "bell"
  | "basketball"
  | "tennis"
  | "baseball"
  | "trophy"
  | "bed"
  | "chair"
  | "lamp"
  | "clock"
  | "key"
  | "phone"
  | "camera"
  | "umbrella"
  | "snowman"
  | "num1"
  | "num2"
  | "num3"
  | "num4"
  | "num5"
  | "num6"
  | "num7"
  | "num8"
  | "num9"
  | "num10"
  | "num11"
  | "num12"
  | "num14"
  | "num15"
  | "num16"
  | "num18"
  | "num20";

export type LogicObjectVisual = {
  id: LogicObjectId;
  label: string;
  emoji: string;
  face: string;
  rim: string;
};

export const LOGIC_OBJECTS: Record<LogicObjectId, LogicObjectVisual> = {
  star: { id: "star", label: "Star", emoji: "⭐", face: "from-amber-300 via-yellow-300 to-orange-400", rim: "border-amber-200" },
  moon: { id: "moon", label: "Moon", emoji: "🌙", face: "from-indigo-300 via-sky-300 to-violet-400", rim: "border-indigo-200" },
  sun: { id: "sun", label: "Sun", emoji: "☀️", face: "from-orange-300 via-amber-200 to-yellow-400", rim: "border-orange-200" },
  cloud: { id: "cloud", label: "Cloud", emoji: "☁️", face: "from-slate-100 via-sky-100 to-indigo-200", rim: "border-sky-200" },
  rainbow: { id: "rainbow", label: "Rainbow", emoji: "🌈", face: "from-rose-300 via-amber-200 to-sky-300", rim: "border-fuchsia-200" },
  heart: { id: "heart", label: "Heart", emoji: "❤️", face: "from-rose-300 via-pink-300 to-fuchsia-400", rim: "border-rose-200" },
  circle: { id: "circle", label: "Circle", emoji: "🔵", face: "from-sky-300 via-cyan-300 to-blue-400", rim: "border-sky-200" },
  triangle: { id: "triangle", label: "Triangle", emoji: "🔺", face: "from-orange-300 via-amber-300 to-rose-400", rim: "border-orange-200" },
  square: { id: "square", label: "Square", emoji: "🟩", face: "from-lime-300 via-emerald-300 to-teal-400", rim: "border-lime-200" },
  diamond: { id: "diamond", label: "Diamond", emoji: "💎", face: "from-cyan-200 via-sky-300 to-indigo-400", rim: "border-cyan-200" },
  apple: { id: "apple", label: "Apple", emoji: "🍎", face: "from-rose-300 via-red-300 to-orange-300", rim: "border-rose-200" },
  banana: { id: "banana", label: "Banana", emoji: "🍌", face: "from-yellow-200 via-amber-300 to-lime-300", rim: "border-amber-200" },
  grapes: { id: "grapes", label: "Grapes", emoji: "🍇", face: "from-violet-300 via-purple-300 to-fuchsia-400", rim: "border-violet-200" },
  strawberry: { id: "strawberry", label: "Strawberry", emoji: "🍓", face: "from-rose-300 via-red-300 to-pink-400", rim: "border-rose-200" },
  orange: { id: "orange", label: "Orange", emoji: "🍊", face: "from-orange-300 via-amber-300 to-yellow-400", rim: "border-orange-200" },
  watermelon: { id: "watermelon", label: "Watermelon", emoji: "🍉", face: "from-rose-300 via-lime-300 to-emerald-400", rim: "border-lime-200" },
  cherry: { id: "cherry", label: "Cherry", emoji: "🍒", face: "from-rose-400 via-red-300 to-pink-300", rim: "border-rose-200" },
  pear: { id: "pear", label: "Pear", emoji: "🍐", face: "from-lime-200 via-green-300 to-yellow-300", rim: "border-lime-200" },
  peach: { id: "peach", label: "Peach", emoji: "🍑", face: "from-orange-200 via-rose-300 to-amber-300", rim: "border-orange-200" },
  pineapple: { id: "pineapple", label: "Pineapple", emoji: "🍍", face: "from-amber-200 via-yellow-300 to-lime-400", rim: "border-amber-200" },
  mango: { id: "mango", label: "Mango", emoji: "🥭", face: "from-orange-300 via-amber-300 to-yellow-400", rim: "border-orange-200" },
  lemon: { id: "lemon", label: "Lemon", emoji: "🍋", face: "from-yellow-200 via-amber-200 to-lime-300", rim: "border-yellow-200" },
  kiwi: { id: "kiwi", label: "Kiwi", emoji: "🥝", face: "from-lime-300 via-green-400 to-emerald-500", rim: "border-lime-200" },
  car: { id: "car", label: "Toy Car", emoji: "🚗", face: "from-sky-300 via-blue-300 to-indigo-400", rim: "border-sky-200" },
  bus: { id: "bus", label: "Bus", emoji: "🚌", face: "from-amber-300 via-yellow-300 to-orange-400", rim: "border-amber-200" },
  train: { id: "train", label: "Train", emoji: "🚂", face: "from-rose-300 via-orange-300 to-amber-400", rim: "border-orange-200" },
  plane: { id: "plane", label: "Plane", emoji: "✈️", face: "from-sky-200 via-cyan-300 to-indigo-300", rim: "border-sky-200" },
  boat: { id: "boat", label: "Boat", emoji: "⛵", face: "from-cyan-300 via-sky-300 to-teal-400", rim: "border-cyan-200" },
  bike: { id: "bike", label: "Bike", emoji: "🚲", face: "from-lime-300 via-emerald-300 to-teal-400", rim: "border-lime-200" },
  rocket: { id: "rocket", label: "Rocket", emoji: "🚀", face: "from-rose-300 via-orange-300 to-sky-300", rim: "border-rose-200" },
  truck: { id: "truck", label: "Truck", emoji: "🚚", face: "from-sky-300 via-blue-300 to-indigo-400", rim: "border-sky-200" },
  taxi: { id: "taxi", label: "Taxi", emoji: "🚕", face: "from-yellow-200 via-amber-300 to-orange-400", rim: "border-amber-200" },
  helicopter: { id: "helicopter", label: "Helicopter", emoji: "🚁", face: "from-sky-200 via-cyan-300 to-teal-400", rim: "border-cyan-200" },
  ambulance: { id: "ambulance", label: "Ambulance", emoji: "🚑", face: "from-white via-rose-200 to-sky-200", rim: "border-rose-200" },
  firetruck: { id: "firetruck", label: "Fire Truck", emoji: "🚒", face: "from-rose-400 via-red-400 to-orange-400", rim: "border-rose-300" },
  scooter: { id: "scooter", label: "Scooter", emoji: "🛴", face: "from-lime-200 via-emerald-300 to-teal-400", rim: "border-lime-200" },
  submarine: { id: "submarine", label: "Submarine", emoji: "🛳️", face: "from-cyan-300 via-sky-400 to-indigo-400", rim: "border-cyan-200" },
  ball: { id: "ball", label: "Ball", emoji: "⚽", face: "from-slate-200 via-white to-emerald-300", rim: "border-slate-200" },
  block: { id: "block", label: "Block", emoji: "🧱", face: "from-orange-300 via-rose-300 to-amber-400", rim: "border-orange-200" },
  teddy: { id: "teddy", label: "Teddy Bear", emoji: "🧸", face: "from-amber-200 via-orange-200 to-rose-300", rim: "border-amber-200" },
  kite: { id: "kite", label: "Kite", emoji: "🪁", face: "from-sky-200 via-violet-300 to-rose-300", rim: "border-sky-200" },
  robot: { id: "robot", label: "Robot", emoji: "🤖", face: "from-slate-200 via-sky-300 to-indigo-400", rim: "border-slate-300" },
  dice: { id: "dice", label: "Dice", emoji: "🎲", face: "from-white via-rose-100 to-violet-200", rim: "border-slate-200" },
  yo_yo: { id: "yo_yo", label: "Yo-Yo", emoji: "🪀", face: "from-rose-300 via-orange-300 to-amber-400", rim: "border-rose-200" },
  gamepad: { id: "gamepad", label: "Gamepad", emoji: "🎮", face: "from-violet-300 via-indigo-300 to-sky-400", rim: "border-violet-200" },
  flower: { id: "flower", label: "Flower", emoji: "🌸", face: "from-pink-200 via-rose-300 to-fuchsia-300", rim: "border-pink-200" },
  tree: { id: "tree", label: "Tree", emoji: "🌳", face: "from-lime-300 via-emerald-400 to-teal-500", rim: "border-emerald-200" },
  leaf: { id: "leaf", label: "Leaf", emoji: "🍃", face: "from-lime-200 via-green-300 to-emerald-400", rim: "border-lime-200" },
  cactus: { id: "cactus", label: "Cactus", emoji: "🌵", face: "from-lime-300 via-green-400 to-emerald-500", rim: "border-lime-200" },
  mushroom: { id: "mushroom", label: "Mushroom", emoji: "🍄", face: "from-rose-300 via-red-300 to-amber-200", rim: "border-rose-200" },
  palm: { id: "palm", label: "Palm Tree", emoji: "🌴", face: "from-lime-300 via-emerald-400 to-teal-500", rim: "border-emerald-200" },
  seedling: { id: "seedling", label: "Seedling", emoji: "🌱", face: "from-lime-200 via-green-300 to-emerald-400", rim: "border-lime-200" },
  snowflake: { id: "snowflake", label: "Snowflake", emoji: "❄️", face: "from-sky-100 via-cyan-100 to-indigo-200", rim: "border-sky-200" },
  fish: { id: "fish", label: "Fish", emoji: "🐟", face: "from-cyan-300 via-sky-300 to-teal-400", rim: "border-cyan-200" },
  bird: { id: "bird", label: "Bird", emoji: "🐦", face: "from-sky-200 via-amber-200 to-orange-300", rim: "border-sky-200" },
  dog: { id: "dog", label: "Dog", emoji: "🐶", face: "from-amber-200 via-orange-200 to-rose-200", rim: "border-amber-200" },
  cat: { id: "cat", label: "Cat", emoji: "🐱", face: "from-orange-200 via-amber-100 to-rose-200", rim: "border-orange-200" },
  bunny: { id: "bunny", label: "Bunny", emoji: "🐰", face: "from-pink-100 via-rose-200 to-violet-200", rim: "border-pink-200" },
  duck: { id: "duck", label: "Duck", emoji: "🦆", face: "from-yellow-200 via-amber-300 to-lime-300", rim: "border-amber-200" },
  frog: { id: "frog", label: "Frog", emoji: "🐸", face: "from-lime-300 via-emerald-300 to-teal-400", rim: "border-lime-200" },
  butterfly: { id: "butterfly", label: "Butterfly", emoji: "🦋", face: "from-sky-200 via-violet-300 to-fuchsia-300", rim: "border-violet-200" },
  bee: { id: "bee", label: "Bee", emoji: "🐝", face: "from-amber-200 via-yellow-300 to-lime-300", rim: "border-amber-200" },
  lion: { id: "lion", label: "Lion", emoji: "🦁", face: "from-amber-300 via-orange-300 to-yellow-400", rim: "border-amber-200" },
  tiger: { id: "tiger", label: "Tiger", emoji: "🐯", face: "from-orange-300 via-amber-300 to-yellow-400", rim: "border-orange-200" },
  elephant: { id: "elephant", label: "Elephant", emoji: "🐘", face: "from-slate-200 via-sky-200 to-indigo-300", rim: "border-slate-300" },
  monkey: { id: "monkey", label: "Monkey", emoji: "🐵", face: "from-amber-200 via-orange-200 to-rose-200", rim: "border-amber-200" },
  panda: { id: "panda", label: "Panda", emoji: "🐼", face: "from-white via-slate-100 to-slate-300", rim: "border-slate-300" },
  sheep: { id: "sheep", label: "Sheep", emoji: "🐑", face: "from-white via-slate-100 to-amber-100", rim: "border-slate-200" },
  cow: { id: "cow", label: "Cow", emoji: "🐮", face: "from-white via-amber-100 to-rose-200", rim: "border-amber-200" },
  horse: { id: "horse", label: "Horse", emoji: "🐴", face: "from-amber-200 via-orange-200 to-rose-200", rim: "border-amber-200" },
  owl: { id: "owl", label: "Owl", emoji: "🦉", face: "from-amber-200 via-stone-200 to-indigo-200", rim: "border-amber-200" },
  penguin: { id: "penguin", label: "Penguin", emoji: "🐧", face: "from-slate-200 via-white to-sky-200", rim: "border-slate-300" },
  snail: { id: "snail", label: "Snail", emoji: "🐌", face: "from-amber-200 via-lime-200 to-yellow-300", rim: "border-amber-200" },
  ladybug: { id: "ladybug", label: "Ladybug", emoji: "🐞", face: "from-rose-400 via-red-400 to-orange-300", rim: "border-rose-300" },
  mouse: { id: "mouse", label: "Mouse", emoji: "🐭", face: "from-slate-100 via-rose-100 to-amber-100", rim: "border-slate-200" },
  chick: { id: "chick", label: "Chick", emoji: "🐥", face: "from-yellow-200 via-amber-300 to-orange-300", rim: "border-amber-200" },
  octopus: { id: "octopus", label: "Octopus", emoji: "🐙", face: "from-rose-300 via-fuchsia-300 to-violet-400", rim: "border-fuchsia-200" },
  crab: { id: "crab", label: "Crab", emoji: "🦀", face: "from-orange-300 via-rose-400 to-red-400", rim: "border-orange-300" },
  whale: { id: "whale", label: "Whale", emoji: "🐋", face: "from-sky-300 via-cyan-300 to-indigo-400", rim: "border-sky-200" },
  dolphin: { id: "dolphin", label: "Dolphin", emoji: "🐬", face: "from-cyan-200 via-sky-300 to-indigo-300", rim: "border-cyan-200" },
  cookie: { id: "cookie", label: "Cookie", emoji: "🍪", face: "from-amber-200 via-orange-200 to-yellow-300", rim: "border-amber-200" },
  cake: { id: "cake", label: "Cake", emoji: "🎂", face: "from-pink-200 via-rose-300 to-amber-200", rim: "border-pink-200" },
  pizza: { id: "pizza", label: "Pizza", emoji: "🍕", face: "from-orange-300 via-amber-300 to-rose-300", rim: "border-orange-200" },
  icecream: { id: "icecream", label: "Ice Cream", emoji: "🍦", face: "from-pink-100 via-rose-200 to-amber-100", rim: "border-pink-200" },
  burger: { id: "burger", label: "Burger", emoji: "🍔", face: "from-amber-300 via-orange-300 to-lime-300", rim: "border-amber-200" },
  fries: { id: "fries", label: "Fries", emoji: "🍟", face: "from-amber-200 via-yellow-300 to-orange-400", rim: "border-amber-200" },
  donut: { id: "donut", label: "Donut", emoji: "🍩", face: "from-rose-300 via-pink-300 to-amber-200", rim: "border-rose-200" },
  popcorn: { id: "popcorn", label: "Popcorn", emoji: "🍿", face: "from-amber-100 via-yellow-200 to-rose-200", rim: "border-amber-200" },
  candy: { id: "candy", label: "Candy", emoji: "🍬", face: "from-pink-200 via-violet-200 to-sky-200", rim: "border-pink-200" },
  bread: { id: "bread", label: "Bread", emoji: "🍞", face: "from-amber-200 via-orange-200 to-yellow-300", rim: "border-amber-200" },
  cheese: { id: "cheese", label: "Cheese", emoji: "🧀", face: "from-yellow-200 via-amber-300 to-orange-300", rim: "border-amber-200" },
  egg: { id: "egg", label: "Egg", emoji: "🥚", face: "from-amber-50 via-white to-yellow-100", rim: "border-amber-100" },
  honey: { id: "honey", label: "Honey", emoji: "🍯", face: "from-amber-300 via-yellow-400 to-orange-400", rim: "border-amber-300" },
  carrot: { id: "carrot", label: "Carrot", emoji: "🥕", face: "from-orange-300 via-amber-300 to-lime-300", rim: "border-orange-200" },
  corn: { id: "corn", label: "Corn", emoji: "🌽", face: "from-yellow-200 via-amber-300 to-lime-400", rim: "border-amber-200" },
  tomato: { id: "tomato", label: "Tomato", emoji: "🍅", face: "from-rose-400 via-red-400 to-orange-300", rim: "border-rose-300" },
  broccoli: { id: "broccoli", label: "Broccoli", emoji: "🥦", face: "from-lime-300 via-green-400 to-emerald-500", rim: "border-lime-200" },
  potato: { id: "potato", label: "Potato", emoji: "🥔", face: "from-amber-200 via-orange-200 to-stone-300", rim: "border-amber-200" },
  book: { id: "book", label: "Book", emoji: "📚", face: "from-sky-200 via-indigo-200 to-violet-300", rim: "border-indigo-200" },
  pencil: { id: "pencil", label: "Pencil", emoji: "✏️", face: "from-amber-200 via-yellow-200 to-rose-200", rim: "border-amber-200" },
  crayon: { id: "crayon", label: "Crayon", emoji: "🖍️", face: "from-rose-300 via-orange-300 to-yellow-300", rim: "border-rose-200" },
  cup: { id: "cup", label: "Cup", emoji: "🥤", face: "from-sky-200 via-cyan-200 to-teal-300", rim: "border-sky-200" },
  scissors: { id: "scissors", label: "Scissors", emoji: "✂️", face: "from-slate-200 via-rose-100 to-sky-200", rim: "border-slate-300" },
  backpack: { id: "backpack", label: "Backpack", emoji: "🎒", face: "from-rose-300 via-orange-300 to-amber-400", rim: "border-rose-200" },
  ruler: { id: "ruler", label: "Ruler", emoji: "📏", face: "from-amber-100 via-yellow-200 to-lime-200", rim: "border-amber-200" },
  globe: { id: "globe", label: "Globe", emoji: "🌍", face: "from-sky-300 via-emerald-300 to-lime-400", rim: "border-sky-200" },
  hat: { id: "hat", label: "Hat", emoji: "🎩", face: "from-slate-300 via-indigo-200 to-violet-300", rim: "border-slate-300" },
  shoe: { id: "shoe", label: "Shoe", emoji: "👟", face: "from-sky-300 via-blue-300 to-indigo-400", rim: "border-sky-200" },
  shirt: { id: "shirt", label: "Shirt", emoji: "👕", face: "from-sky-200 via-cyan-200 to-indigo-300", rim: "border-sky-200" },
  socks: { id: "socks", label: "Socks", emoji: "🧦", face: "from-rose-200 via-pink-200 to-violet-200", rim: "border-pink-200" },
  dress: { id: "dress", label: "Dress", emoji: "👗", face: "from-pink-200 via-rose-300 to-fuchsia-300", rim: "border-pink-200" },
  pants: { id: "pants", label: "Pants", emoji: "👖", face: "from-sky-300 via-indigo-300 to-blue-400", rim: "border-sky-200" },
  gloves: { id: "gloves", label: "Gloves", emoji: "🧤", face: "from-rose-200 via-orange-200 to-amber-300", rim: "border-rose-200" },
  scarf: { id: "scarf", label: "Scarf", emoji: "🧣", face: "from-rose-300 via-red-300 to-orange-300", rim: "border-rose-200" },
  glasses: { id: "glasses", label: "Glasses", emoji: "👓", face: "from-sky-100 via-indigo-100 to-violet-200", rim: "border-indigo-200" },
  crown: { id: "crown", label: "Crown", emoji: "👑", face: "from-amber-300 via-yellow-300 to-orange-400", rim: "border-amber-200" },
  drum: { id: "drum", label: "Drum", emoji: "🥁", face: "from-rose-300 via-orange-300 to-amber-400", rim: "border-rose-200" },
  guitar: { id: "guitar", label: "Guitar", emoji: "🎸", face: "from-orange-300 via-amber-300 to-rose-400", rim: "border-orange-200" },
  piano: { id: "piano", label: "Piano", emoji: "🎹", face: "from-slate-200 via-indigo-200 to-violet-300", rim: "border-slate-300" },
  trumpet: { id: "trumpet", label: "Trumpet", emoji: "🎺", face: "from-amber-300 via-yellow-300 to-orange-400", rim: "border-amber-200" },
  violin: { id: "violin", label: "Violin", emoji: "🎻", face: "from-amber-300 via-orange-400 to-rose-400", rim: "border-amber-300" },
  mic: { id: "mic", label: "Microphone", emoji: "🎤", face: "from-slate-200 via-rose-200 to-violet-300", rim: "border-slate-300" },
  headphones: { id: "headphones", label: "Headphones", emoji: "🎧", face: "from-violet-300 via-indigo-300 to-sky-400", rim: "border-violet-200" },
  notes: { id: "notes", label: "Music Notes", emoji: "🎵", face: "from-pink-200 via-violet-200 to-sky-200", rim: "border-violet-200" },
  bell: { id: "bell", label: "Bell", emoji: "🔔", face: "from-amber-300 via-yellow-300 to-orange-400", rim: "border-amber-200" },
  basketball: { id: "basketball", label: "Basketball", emoji: "🏀", face: "from-orange-300 via-amber-400 to-rose-400", rim: "border-orange-300" },
  tennis: { id: "tennis", label: "Tennis Ball", emoji: "🎾", face: "from-lime-200 via-yellow-300 to-emerald-300", rim: "border-lime-200" },
  baseball: { id: "baseball", label: "Baseball", emoji: "⚾", face: "from-white via-rose-100 to-amber-100", rim: "border-slate-200" },
  trophy: { id: "trophy", label: "Trophy", emoji: "🏆", face: "from-amber-300 via-yellow-300 to-orange-400", rim: "border-amber-200" },
  bed: { id: "bed", label: "Bed", emoji: "🛏️", face: "from-sky-100 via-indigo-100 to-violet-200", rim: "border-sky-200" },
  chair: { id: "chair", label: "Chair", emoji: "🪑", face: "from-amber-200 via-orange-200 to-stone-300", rim: "border-amber-200" },
  lamp: { id: "lamp", label: "Lamp", emoji: "💡", face: "from-yellow-100 via-amber-200 to-orange-200", rim: "border-amber-200" },
  clock: { id: "clock", label: "Clock", emoji: "🕒", face: "from-white via-amber-100 to-sky-100", rim: "border-slate-200" },
  key: { id: "key", label: "Key", emoji: "🔑", face: "from-amber-300 via-yellow-300 to-orange-400", rim: "border-amber-200" },
  phone: { id: "phone", label: "Phone", emoji: "📱", face: "from-slate-200 via-sky-200 to-indigo-300", rim: "border-slate-300" },
  camera: { id: "camera", label: "Camera", emoji: "📷", face: "from-slate-200 via-rose-100 to-amber-100", rim: "border-slate-300" },
  umbrella: { id: "umbrella", label: "Umbrella", emoji: "☂️", face: "from-violet-300 via-indigo-300 to-sky-300", rim: "border-violet-200" },
  snowman: { id: "snowman", label: "Snowman", emoji: "⛄", face: "from-sky-50 via-white to-cyan-100", rim: "border-sky-200" },
  num1: { id: "num1", label: "1", emoji: "1️⃣", face: "from-sky-100 via-white to-indigo-100", rim: "border-sky-200" },
  num2: { id: "num2", label: "2", emoji: "2️⃣", face: "from-violet-100 via-white to-fuchsia-100", rim: "border-violet-200" },
  num3: { id: "num3", label: "3", emoji: "3️⃣", face: "from-emerald-100 via-white to-lime-100", rim: "border-emerald-200" },
  num4: { id: "num4", label: "4", emoji: "4️⃣", face: "from-amber-100 via-white to-orange-100", rim: "border-amber-200" },
  num5: { id: "num5", label: "5", emoji: "5️⃣", face: "from-rose-100 via-white to-pink-100", rim: "border-rose-200" },
  num6: { id: "num6", label: "6", emoji: "6️⃣", face: "from-cyan-100 via-white to-teal-100", rim: "border-cyan-200" },
  num7: { id: "num7", label: "7", emoji: "7️⃣", face: "from-indigo-100 via-white to-sky-100", rim: "border-indigo-200" },
  num8: { id: "num8", label: "8", emoji: "8️⃣", face: "from-orange-100 via-white to-amber-100", rim: "border-orange-200" },
  num9: { id: "num9", label: "9", emoji: "9️⃣", face: "from-fuchsia-100 via-white to-violet-100", rim: "border-fuchsia-200" },
  num10: { id: "num10", label: "10", emoji: "🔟", face: "from-lime-100 via-white to-emerald-100", rim: "border-lime-200" },
  num11: { id: "num11", label: "11", emoji: "11", face: "from-slate-100 via-white to-sky-100", rim: "border-slate-300" },
  num12: { id: "num12", label: "12", emoji: "12", face: "from-yellow-100 via-white to-amber-100", rim: "border-yellow-300" },
  num14: { id: "num14", label: "14", emoji: "14", face: "from-rose-50 via-white to-orange-100", rim: "border-rose-200" },
  num15: { id: "num15", label: "15", emoji: "15", face: "from-emerald-50 via-white to-teal-100", rim: "border-emerald-200" },
  num16: { id: "num16", label: "16", emoji: "16", face: "from-indigo-50 via-white to-violet-100", rim: "border-indigo-200" },
  num18: { id: "num18", label: "18", emoji: "18", face: "from-amber-50 via-white to-yellow-100", rim: "border-amber-200" },
  num20: { id: "num20", label: "20", emoji: "20", face: "from-sky-50 via-white to-cyan-100", rim: "border-sky-200" },
};

export type PatternPuzzle = {
  id: string;
  prompt: string;
  sequence: LogicObjectId[];
  answer: LogicObjectId;
  choices: LogicObjectId[];
  patternLabel: "AB" | "ABC" | "AABB" | "ABBA" | "HARD" | "PRO" | "TIMES" | "NUMBER";
};

export type OddOneOutPuzzle = {
  id: string;
  prompt: string;
  items: LogicObjectId[];
  oddOne: LogicObjectId;
  categoryId: string;
  categoryHint: string;
  /** Easy shows the group name; Advanced hides it for a tougher challenge. */
  revealHint: boolean;
  /** Advanced hides text labels under pictures. */
  hideLabels: boolean;
};

export type TangramShapeId =
  | "circle"
  | "star"
  | "triangle"
  | "square"
  | "heart"
  | "moon";

export type TangramPuzzle = {
  id: string;
  prompt: string;
  slots: TangramShapeId[];
  snapRadiusPx: number;
  /** Advanced hides silhouette hints inside cutouts. */
  hideGhosts: boolean;
  /** Advanced requires precise drag-to-slot (no tap shortcut). */
  dragOnly: boolean;
};

export const MODE_META: Record<
  LogicMode,
  { title: string; blurb: string; emoji: string; accent: string }
> = {
  pattern: {
    title: "Pattern Completion",
    blurb: "Easy AB · Advanced longer · Pro: number & skip-rule brain-benders.",
    emoji: "🧩",
    accent: "from-violet-400 to-indigo-500",
  },
  tangram: {
    title: "Shape Tangram Fitting",
    blurb: "Easy: 4 shapes. Advanced: blank 6-shape. Pro: laser-tight snap.",
    emoji: "📐",
    accent: "from-cyan-400 to-teal-500",
  },
  "odd-one-out": {
    title: "Odd-One-Out",
    blurb: "Easy hints · Advanced 6-card · Pro: abstract hidden rules!",
    emoji: "🔍",
    accent: "from-rose-400 to-orange-500",
  },
  multiply: {
    title: "Times Tables Logic",
    blurb: "Pro only · multiply & missing-factor puzzles for ages 7–8.",
    emoji: "✖️",
    accent: "from-amber-400 to-orange-500",
  },
};

export const DIFFICULTY_META: Record<
  LogicDifficulty,
  { label: string; detail: string; ageLabel: string; requiresPro: boolean }
> = {
  easy: {
    label: "Easy",
    detail: "Short patterns · 4 shapes · clear hints",
    ageLabel: "Ages 3–5",
    requiresPro: false,
  },
  advanced: {
    label: "Advanced",
    detail: "Ages 3+ challenge · longer patterns · blank tangram · 6-card traps",
    ageLabel: "Ages 3+",
    requiresPro: false,
  },
  pro: {
    label: "Pro",
    detail: "Hardest 7–8 logic · number skips · times tables · abstract rules",
    ageLabel: "Ages 7–8 · Pro",
    requiresPro: true,
  },
};


export type LogicMultiplyPuzzle = {
  id: string;
  kind: "multiply" | "missingFactor";
  left: number;
  right: number;
  answer: number;
  choices: number[];
  prompt: string;
};

/** Pre-computed count across Easy + Advanced + Pro category sorting rounds so initial load stays instant. */
export const ODD_ONE_OUT_ROUND_COUNT = 540;

export function shuffle<T>(items: T[]): T[] {
  const next = [...items];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

const recentOddIds: string[] = [];
const recentOddIcons: LogicObjectId[] = [];
const RECENT_ODD_LIMIT = 24;
const RECENT_ICON_LIMIT = 36;

function overlapScore(items: LogicObjectId[]): number {
  return items.reduce(
    (score, id) => score + (recentOddIcons.includes(id) ? 1 : 0),
    0,
  );
}

async function loadDifficultyPools(difficulty: LogicDifficulty) {
  if (difficulty === "pro") {
    const mod = await import("@/utils/logicPoolsPro");
    return {
      patternPool: mod.PATTERN_POOL_PRO,
      tangramPool: mod.TANGRAM_POOL_PRO,
      getOddPool: mod.getProOddPool,
    };
  }
  if (difficulty === "advanced") {
    const mod = await import("@/utils/logicPoolsAdvanced");
    return {
      patternPool: mod.PATTERN_POOL_ADVANCED,
      tangramPool: mod.TANGRAM_POOL_ADVANCED,
      getOddPool: mod.getAdvancedOddPool,
    };
  }
  const mod = await import("@/utils/logicPoolsEasy");
  return {
    patternPool: mod.PATTERN_POOL_EASY,
    tangramPool: mod.TANGRAM_POOL_EASY,
    getOddPool: mod.getEasyOddPool,
  };
}

export async function loadAndPickPatternPuzzle(
  difficulty: LogicDifficulty,
): Promise<PatternPuzzle> {
  const { patternPool } = await loadDifficultyPools(difficulty);
  const puzzle = patternPool[Math.floor(Math.random() * patternPool.length)]!;
  return { ...puzzle, choices: shuffle(puzzle.choices) };
}

export async function loadAndPickOddOneOutPuzzle(
  difficulty: LogicDifficulty = "easy",
): Promise<OddOneOutPuzzle> {
  const { getOddPool } = await loadDifficultyPools(difficulty);
  const pool = getOddPool();
  const fresh = pool.filter((p) => !recentOddIds.includes(p.id));
  const source = fresh.length > 0 ? fresh : pool;

  const ranked = [...source].sort(
    (a, b) => overlapScore(a.items) - overlapScore(b.items),
  );
  const bestScore = overlapScore(ranked[0]!.items);
  const top = ranked.filter((p) => overlapScore(p.items) === bestScore);
  const puzzle = top[Math.floor(Math.random() * top.length)]!;

  recentOddIds.push(puzzle.id);
  if (recentOddIds.length > RECENT_ODD_LIMIT) recentOddIds.shift();
  for (const id of puzzle.items) {
    recentOddIcons.push(id);
    if (recentOddIcons.length > RECENT_ICON_LIMIT) recentOddIcons.shift();
  }

  const isHard = difficulty === "advanced" || difficulty === "pro";
  return {
    ...puzzle,
    items: shuffle(puzzle.items),
    revealHint: !isHard,
    hideLabels: isHard,
    prompt:
      difficulty === "pro"
        ? "Pro challenge — which one does not belong?"
        : isHard
          ? "Look carefully — which one does not belong?"
          : puzzle.prompt,
  };
}

export async function loadAndPickTangramPuzzle(
  difficulty: LogicDifficulty = "easy",
): Promise<TangramPuzzle> {
  const { tangramPool } = await loadDifficultyPools(difficulty);
  const puzzle = tangramPool[Math.floor(Math.random() * tangramPool.length)]!;
  return { ...puzzle, slots: shuffle(puzzle.slots) };
}

export async function loadAndPickMultiplyLogicPuzzle(): Promise<LogicMultiplyPuzzle> {
  const mod = await import("@/utils/logicPoolsPro");
  return mod.pickMultiplyLogicPuzzle();
}

/** Spoken prompt: Easy names the group; Advanced/Pro give almost no help. */
export function speakOddOneOutPrompt(puzzle: OddOneOutPuzzle): string {
  if (!puzzle.revealHint) {
    const n = Math.max(1, puzzle.items.length - 1);
    return `Look carefully at the pictures. ${n} belong together. Tap the one that does not belong.`;
  }
  const names = puzzle.items.map((id) => LOGIC_OBJECTS[id].label);
  const listed =
    names.length <= 1
      ? names[0] ?? ""
      : `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`;
  return `Look at these pictures: ${listed}. Most of them are ${puzzle.categoryHint}. Tap the one that is different and does not belong.`;
}

/** Short on-screen hint for the matching group. */
export function oddOneOutHint(puzzle: OddOneOutPuzzle): string | null {
  if (!puzzle.revealHint) return null;
  return `Hint: most are ${puzzle.categoryHint} — tap the odd one out`;
}


export function tangramTrayOrder(slots: TangramShapeId[]): TangramShapeId[] {
  return shuffle(slots);
}
