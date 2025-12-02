import { Category } from "@/types/trivia";

export const categories: Category[] = [
  {
    id: "general",
    name: "General Knowledge",
    description: "A mix of questions from various topics",
    icon: "Brain",
  },
  {
    id: "science",
    name: "Science",
    description: "Biology, chemistry, physics, and more",
    icon: "FlaskConical",
  },
  {
    id: "history",
    name: "History",
    description: "World history, events, and historical figures",
    icon: "Scroll",
  },
  {
    id: "geography",
    name: "Geography",
    description: "Countries, capitals, landmarks, and physical geography",
    icon: "Globe",
  },
  {
    id: "literature",
    name: "Literature",
    description: "Books, authors, poetry, and literary works",
    icon: "BookOpen",
  },
  {
    id: "movies",
    name: "Movies & Film",
    description: "Cinema, actors, directors, and famous films",
    icon: "Clapperboard",
  },
  {
    id: "music",
    name: "Music",
    description: "Artists, songs, genres, and music history",
    icon: "Music",
  },
  {
    id: "sports",
    name: "Sports",
    description: "Athletes, teams, championships, and sports history",
    icon: "Trophy",
  },
  {
    id: "technology",
    name: "Technology",
    description: "Computing, internet, innovations, and tech companies",
    icon: "Laptop",
  },
  {
    id: "art",
    name: "Art",
    description: "Paintings, artists, art movements, and sculptures",
    icon: "Palette",
  },
  {
    id: "mythology",
    name: "Mythology",
    description: "Greek, Roman, Norse, and other mythologies",
    icon: "Zap",
  },
  {
    id: "food",
    name: "Food & Drink",
    description: "Cuisine, cooking, beverages, and culinary history",
    icon: "UtensilsCrossed",
  },
  {
    id: "animals",
    name: "Animals & Nature",
    description: "Wildlife, habitats, animal behavior, and ecosystems",
    icon: "PawPrint",
  },
  {
    id: "space",
    name: "Space & Astronomy",
    description: "Planets, stars, space exploration, and the universe",
    icon: "Rocket",
  },
  {
    id: "popculture",
    name: "Pop Culture",
    description: "Trends, celebrities, TV shows, and entertainment",
    icon: "Star",
  },
];

// Mock questions for demo - just a few per category for now
export const mockQuestions: Record<string, Array<{
  id: string;
  text: string;
  options: string[];
  correctAnswer: number;
  category: string;
}>> = {
  general: [
    { id: "gen1", text: "What is the capital of France?", options: ["London", "Berlin", "Paris", "Madrid"], correctAnswer: 2, category: "general" },
    { id: "gen2", text: "How many continents are there?", options: ["5", "6", "7", "8"], correctAnswer: 2, category: "general" },
    { id: "gen3", text: "What is the largest ocean on Earth?", options: ["Atlantic", "Indian", "Arctic", "Pacific"], correctAnswer: 3, category: "general" },
    { id: "gen4", text: "Which planet is closest to the Sun?", options: ["Venus", "Mercury", "Mars", "Earth"], correctAnswer: 1, category: "general" },
    { id: "gen5", text: "What is the chemical symbol for water?", options: ["O2", "CO2", "H2O", "NaCl"], correctAnswer: 2, category: "general" },
  ],
  science: [
    { id: "s1", text: "What is the chemical symbol for gold?", options: ["Go", "Au", "Ag", "Gd"], correctAnswer: 1, category: "science" },
    { id: "s2", text: "Which planet is known as the Red Planet?", options: ["Venus", "Jupiter", "Mars", "Saturn"], correctAnswer: 2, category: "science" },
    { id: "s3", text: "What is the hardest natural substance on Earth?", options: ["Gold", "Iron", "Diamond", "Platinum"], correctAnswer: 2, category: "science" },
    { id: "s4", text: "What gas do plants absorb from the atmosphere?", options: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Hydrogen"], correctAnswer: 2, category: "science" },
    { id: "s5", text: "How many bones are in the adult human body?", options: ["186", "206", "226", "246"], correctAnswer: 1, category: "science" },
  ],
  history: [
    { id: "h1", text: "In which year did World War II end?", options: ["1943", "1944", "1945", "1946"], correctAnswer: 2, category: "history" },
    { id: "h2", text: "Who was the first President of the United States?", options: ["Thomas Jefferson", "John Adams", "George Washington", "Benjamin Franklin"], correctAnswer: 2, category: "history" },
    { id: "h3", text: "The Great Wall of China was primarily built to protect against which group?", options: ["Japanese", "Mongols", "Russians", "Koreans"], correctAnswer: 1, category: "history" },
    { id: "h4", text: "Which ancient civilization built the Machu Picchu complex?", options: ["Aztec", "Maya", "Inca", "Olmec"], correctAnswer: 2, category: "history" },
    { id: "h5", text: "The Renaissance period began in which country?", options: ["France", "England", "Spain", "Italy"], correctAnswer: 3, category: "history" },
  ],
  geography: [
    { id: "g1", text: "What is the capital of Australia?", options: ["Sydney", "Melbourne", "Canberra", "Brisbane"], correctAnswer: 2, category: "geography" },
    { id: "g2", text: "Which is the longest river in the world?", options: ["Amazon", "Nile", "Yangtze", "Mississippi"], correctAnswer: 1, category: "geography" },
    { id: "g3", text: "Mount Everest is located in which mountain range?", options: ["Alps", "Andes", "Rockies", "Himalayas"], correctAnswer: 3, category: "geography" },
    { id: "g4", text: "Which country has the most time zones?", options: ["Russia", "USA", "China", "France"], correctAnswer: 3, category: "geography" },
    { id: "g5", text: "What is the smallest country in the world?", options: ["Monaco", "San Marino", "Vatican City", "Liechtenstein"], correctAnswer: 2, category: "geography" },
  ],
  literature: [
    { id: "l1", text: "Who wrote '1984'?", options: ["Aldous Huxley", "George Orwell", "Ray Bradbury", "H.G. Wells"], correctAnswer: 1, category: "literature" },
    { id: "l2", text: "In which Shakespeare play does the character Hamlet appear?", options: ["Macbeth", "Othello", "Hamlet", "King Lear"], correctAnswer: 2, category: "literature" },
    { id: "l3", text: "Who is the author of 'Pride and Prejudice'?", options: ["Charlotte Brontë", "Jane Austen", "Emily Brontë", "Mary Shelley"], correctAnswer: 1, category: "literature" },
    { id: "l4", text: "What is the first book in the Harry Potter series?", options: ["Chamber of Secrets", "Prisoner of Azkaban", "Philosopher's Stone", "Goblet of Fire"], correctAnswer: 2, category: "literature" },
    { id: "l5", text: "Who wrote 'The Great Gatsby'?", options: ["Ernest Hemingway", "F. Scott Fitzgerald", "John Steinbeck", "Mark Twain"], correctAnswer: 1, category: "literature" },
  ],
  movies: [
    { id: "m1", text: "Which film won the Academy Award for Best Picture in 2020?", options: ["1917", "Joker", "Parasite", "Once Upon a Time in Hollywood"], correctAnswer: 2, category: "movies" },
    { id: "m2", text: "Who played the character of Jack in Titanic?", options: ["Brad Pitt", "Leonardo DiCaprio", "Tom Hanks", "Johnny Depp"], correctAnswer: 1, category: "movies" },
    { id: "m3", text: "Who directed the movie 'Inception'?", options: ["Steven Spielberg", "Christopher Nolan", "Martin Scorsese", "James Cameron"], correctAnswer: 1, category: "movies" },
    { id: "m4", text: "What year was the first Star Wars movie released?", options: ["1975", "1977", "1979", "1980"], correctAnswer: 1, category: "movies" },
    { id: "m5", text: "Which actor played Iron Man in the MCU?", options: ["Chris Evans", "Chris Hemsworth", "Robert Downey Jr.", "Mark Ruffalo"], correctAnswer: 2, category: "movies" },
  ],
  music: [
    { id: "mu1", text: "Which band performed 'Bohemian Rhapsody'?", options: ["The Beatles", "Led Zeppelin", "Queen", "Pink Floyd"], correctAnswer: 2, category: "music" },
    { id: "mu2", text: "What instrument does a pianist play?", options: ["Guitar", "Drums", "Piano", "Violin"], correctAnswer: 2, category: "music" },
    { id: "mu3", text: "Which artist is known as the 'King of Pop'?", options: ["Elvis Presley", "Michael Jackson", "Prince", "Stevie Wonder"], correctAnswer: 1, category: "music" },
    { id: "mu4", text: "How many strings does a standard guitar have?", options: ["4", "5", "6", "7"], correctAnswer: 2, category: "music" },
    { id: "mu5", text: "Which country is the birthplace of reggae music?", options: ["Cuba", "Jamaica", "Brazil", "Trinidad"], correctAnswer: 1, category: "music" },
  ],
  sports: [
    { id: "sp1", text: "In which sport would you perform a slam dunk?", options: ["Tennis", "Basketball", "Volleyball", "Baseball"], correctAnswer: 1, category: "sports" },
    { id: "sp2", text: "How many players are on a soccer team on the field?", options: ["9", "10", "11", "12"], correctAnswer: 2, category: "sports" },
    { id: "sp3", text: "Which country has won the most FIFA World Cups?", options: ["Germany", "Argentina", "Brazil", "Italy"], correctAnswer: 2, category: "sports" },
    { id: "sp4", text: "In tennis, what is a score of 40-40 called?", options: ["Tie", "Deuce", "Match Point", "Love"], correctAnswer: 1, category: "sports" },
    { id: "sp5", text: "The Olympics are held every how many years?", options: ["2", "3", "4", "5"], correctAnswer: 2, category: "sports" },
  ],
  technology: [
    { id: "t1", text: "Who founded Apple Inc.?", options: ["Bill Gates", "Steve Jobs", "Elon Musk", "Jeff Bezos"], correctAnswer: 1, category: "technology" },
    { id: "t2", text: "What does 'HTTP' stand for?", options: ["HyperText Transfer Protocol", "High Tech Transfer Protocol", "HyperText Technical Process", "High Transfer Text Protocol"], correctAnswer: 0, category: "technology" },
    { id: "t3", text: "Which company developed the Android operating system?", options: ["Apple", "Microsoft", "Google", "Samsung"], correctAnswer: 2, category: "technology" },
    { id: "t4", text: "What year was the first iPhone released?", options: ["2005", "2006", "2007", "2008"], correctAnswer: 2, category: "technology" },
    { id: "t5", text: "What does 'AI' stand for?", options: ["Automated Intelligence", "Artificial Intelligence", "Advanced Integration", "Auto Input"], correctAnswer: 1, category: "technology" },
  ],
  art: [
    { id: "a1", text: "Who painted the Mona Lisa?", options: ["Michelangelo", "Leonardo da Vinci", "Raphael", "Botticelli"], correctAnswer: 1, category: "art" },
    { id: "a2", text: "Which art movement is Salvador Dalí associated with?", options: ["Impressionism", "Cubism", "Surrealism", "Pop Art"], correctAnswer: 2, category: "art" },
    { id: "a3", text: "The Starry Night was painted by which artist?", options: ["Claude Monet", "Vincent van Gogh", "Pablo Picasso", "Rembrandt"], correctAnswer: 1, category: "art" },
    { id: "a4", text: "What type of paint dries quickly and is water-soluble?", options: ["Oil", "Acrylic", "Watercolor", "Tempera"], correctAnswer: 1, category: "art" },
    { id: "a5", text: "Which sculpture depicts a man deep in thought?", options: ["David", "The Thinker", "Venus de Milo", "Pieta"], correctAnswer: 1, category: "art" },
  ],
  mythology: [
    { id: "my1", text: "In Greek mythology, who is the king of the gods?", options: ["Poseidon", "Hades", "Zeus", "Apollo"], correctAnswer: 2, category: "mythology" },
    { id: "my2", text: "Who is the Norse god of thunder?", options: ["Odin", "Loki", "Thor", "Freya"], correctAnswer: 2, category: "mythology" },
    { id: "my3", text: "In Roman mythology, who is the goddess of love?", options: ["Juno", "Minerva", "Diana", "Venus"], correctAnswer: 3, category: "mythology" },
    { id: "my4", text: "What creature has the head of a human and body of a lion?", options: ["Minotaur", "Centaur", "Sphinx", "Griffin"], correctAnswer: 2, category: "mythology" },
    { id: "my5", text: "Medusa's hair was made of what?", options: ["Fire", "Snakes", "Gold", "Seaweed"], correctAnswer: 1, category: "mythology" },
  ],
  food: [
    { id: "f1", text: "What is the main ingredient in guacamole?", options: ["Tomato", "Avocado", "Lime", "Onion"], correctAnswer: 1, category: "food" },
    { id: "f2", text: "Which country is the origin of sushi?", options: ["China", "Korea", "Japan", "Thailand"], correctAnswer: 2, category: "food" },
    { id: "f3", text: "What type of pasta is shaped like little ears?", options: ["Penne", "Orecchiette", "Fusilli", "Rigatoni"], correctAnswer: 1, category: "food" },
    { id: "f4", text: "Which fruit is known as the 'king of fruits'?", options: ["Mango", "Durian", "Pineapple", "Papaya"], correctAnswer: 1, category: "food" },
    { id: "f5", text: "What is the most consumed beverage in the world after water?", options: ["Coffee", "Tea", "Soda", "Beer"], correctAnswer: 1, category: "food" },
  ],
  animals: [
    { id: "an1", text: "What is the largest land animal?", options: ["Rhino", "Hippo", "Elephant", "Giraffe"], correctAnswer: 2, category: "animals" },
    { id: "an2", text: "How many legs does a spider have?", options: ["6", "8", "10", "12"], correctAnswer: 1, category: "animals" },
    { id: "an3", text: "What is a group of wolves called?", options: ["Herd", "Flock", "Pack", "Pride"], correctAnswer: 2, category: "animals" },
    { id: "an4", text: "Which bird is known for its colorful tail feathers?", options: ["Parrot", "Peacock", "Flamingo", "Toucan"], correctAnswer: 1, category: "animals" },
    { id: "an5", text: "What is the fastest land animal?", options: ["Lion", "Cheetah", "Gazelle", "Horse"], correctAnswer: 1, category: "animals" },
  ],
  space: [
    { id: "sp1", text: "What is the largest planet in our solar system?", options: ["Saturn", "Neptune", "Jupiter", "Uranus"], correctAnswer: 2, category: "space" },
    { id: "sp2", text: "How many planets are in our solar system?", options: ["7", "8", "9", "10"], correctAnswer: 1, category: "space" },
    { id: "sp3", text: "What is the name of Earth's natural satellite?", options: ["Luna", "The Moon", "Titan", "Europa"], correctAnswer: 1, category: "space" },
    { id: "sp4", text: "Which planet has the Great Red Spot?", options: ["Mars", "Saturn", "Jupiter", "Neptune"], correctAnswer: 2, category: "space" },
    { id: "sp5", text: "What galaxy is Earth located in?", options: ["Andromeda", "Milky Way", "Triangulum", "Sombrero"], correctAnswer: 1, category: "space" },
  ],
  popculture: [
    { id: "pc1", text: "The TV series 'Breaking Bad' is set in which US state?", options: ["California", "Texas", "New Mexico", "Arizona"], correctAnswer: 2, category: "popculture" },
    { id: "pc2", text: "Which social media platform has a bird as its logo?", options: ["Facebook", "Instagram", "Twitter/X", "TikTok"], correctAnswer: 2, category: "popculture" },
    { id: "pc3", text: "What is the name of the fictional country in Black Panther?", options: ["Wakanda", "Latveria", "Genosha", "Sokovia"], correctAnswer: 0, category: "popculture" },
    { id: "pc4", text: "Which show features dragons and the Iron Throne?", options: ["The Witcher", "Game of Thrones", "Lord of the Rings", "Vikings"], correctAnswer: 1, category: "popculture" },
    { id: "pc5", text: "What is Baby Yoda's real name?", options: ["Yoda", "Grogu", "Din", "Mando"], correctAnswer: 1, category: "popculture" },
  ],
};
