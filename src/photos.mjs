// Every photo the site uses. All are the restaurant's own, from lastradanuova.com.
// crop = [left, top, size] in source pixels (a square around the plate). max = largest width generated.
const F = 'photos/';
const L = F + 'LaStradaRestaurant_';
const I = 'instagram/';

export const PHOTOS = [
  // 2025 food photography
  { id: 'table', src: L + 'Hero1-scaled.jpg', alt: 'A table of La Strada dishes seen from above: pasta, mussels and clams, chicken parmigiana, sandwiches and fried calamari' },
  // The middle of the same photo, upright, for phones: there the hero slot is taller than it is wide.
  { id: 'table-tall', src: L + 'Hero1-scaled.jpg', crop: [416, 0, 1729, 1921], max: 1400, alt: 'A table of La Strada dishes seen from above' },
  { id: 'calamari', src: L + 'CalamariFritti1-scaled.jpg', alt: 'Fried calamari with a cup of marinara sauce', cats: 'food' },
  { id: 'rice-balls', src: L + 'RiceBalls1-scaled.jpg', alt: 'Golden rice balls with marinara sauce over greens', cats: 'food' },
  { id: 'antipasti', src: L + 'AntipastaALaStrada1-1-scaled.jpg', alt: 'Antipasti La Strada: cured meats, cheeses and vegetables', cats: 'food' },
  { id: 'bruschetta', src: L + 'Bruschetta1-scaled.jpg', alt: 'Tomato bruschetta topped with fresh basil', cats: 'food' },
  { id: 'lexy', src: L + 'InsalataLaStrada1-scaled.jpg', alt: 'Lexy salad with oranges, strawberries and goat cheese', cats: 'food' },
  { id: 'carrozza', src: L + 'MozzarellaEnCarroza1-scaled.jpg', alt: 'Mozzarella en carrozza with marinara sauce', cats: 'food' },
  { id: 'calabrese', src: L + 'Calabrese1-scaled.jpg', alt: 'Mozzarella Calabrese: fresh mozzarella, tomato, prosciutto and basil', cats: 'food' },
  { id: 'caesar', src: L + 'CesarSalad1-scaled.jpg', alt: 'Caesar salad with croutons', cats: 'food' },
  { id: 'garden', src: L + 'GardenSalad1-scaled.jpg', alt: 'Garden salad with roasted peppers, tomatoes and olives', cats: 'food' },
  { id: 'chef', src: L + 'ChefSalad1-scaled.jpg', alt: 'Chef salad with egg, ham, cheese and vegetables', cats: 'food' },
  { id: 'portobello', src: L + 'GrilledPortobelloMushrooms1-scaled.jpg', alt: 'Sliced grilled portobello mushrooms in a cream sauce', cats: 'food' },
  { id: 'sticks', src: L + 'MozzarellaSticks1-scaled.jpg', alt: 'Mozzarella sticks with marinara sauce', cats: 'food' },

  // entrées and dishes
  { id: 'salmon', src: F + 'SalmonFiorenza.jpeg', alt: 'Salmon Fiorenza with mushroom sauce, mashed potatoes and vegetables', cats: 'food' },
  { id: 'veal', src: F + 'VealAffumicatoMadeira.jpeg', alt: 'Veal Affumicato Madeira with mashed potatoes and vegetables', cats: 'food' },
  { id: 'vongole', src: F + 'ZuppeDeVongoliApp-1-1.jpeg', alt: 'Zuppa di vongole: clams in broth with basil', cats: 'food' },
  { id: 'lexy-bowl', src: F + 'LexySalad-1-1.jpeg', alt: 'Lexy salad with dressing on the side', cats: 'food' },
  { id: 'antipasti-bowl', src: F + 'AntipastoALaStrada.jpeg', alt: 'Antipasti La Strada with dressing on the side', cats: 'food' },
  { id: 'mozzarella', src: F + 'MozzarellaCalabrese.jpeg', alt: 'Fresh mozzarella and tomato with basil and olives', cats: 'food' },
  { id: 'linguine-verdura', src: F + 'WholeWheatLinguiniVerdura.jpeg', alt: 'Whole wheat linguine with vegetables', cats: 'food' },
  { id: 'linguine-shrimp', src: F + 'Linguini-and-shrimp.webp', alt: 'Linguine with shrimp in tomato sauce', cats: 'food' },
  { id: 'tortellini', src: F + 'Creamy-Tortollini.webp', alt: 'Tortellini in cream sauce topped with mozzarella and basil', cats: 'food' },
  { id: 'entree', src: F + 'entree.jpg', alt: 'A plated entrée with artichokes, spinach, mashed potatoes and vegetables', cats: 'food' },
  { id: 'risotto', src: F + 'la-strada-entree.jpg', alt: 'Shrimp over creamy risotto', cats: 'food' },
  { id: 'mussels', src: F + 'clams.jpg', alt: 'Mussels and clams in red sauce with lemon', cats: 'food' },
  { id: 'ravioli', src: F + 'heart-ravioli.jpg', alt: 'Heart-shaped red ravioli in a pink sauce', cats: 'food' },
  { id: 'salmon-salad', src: F + 'fish.jpg', alt: 'Grilled salmon over a salad with almonds', cats: 'food' },
  { id: 'cheesecake', src: F + 'Pie.webp', alt: 'A slice of cheesecake with chocolate sauce and cream', cats: 'food' },

  // pizza
  { id: 'pie', src: F + 'IMG_2210-1-scaled.jpg', alt: 'A round pizza with fresh mozzarella and basil on a wooden table', cats: 'pizza' },
  { id: 'counter', src: F + 'Inside-Multi-Pizza-Display-Shot.webp', alt: 'The pizza counter filled with many different pies', cats: 'pizza' },
  { id: 'broadway', src: F + 'broadway-pizza.jpg', alt: 'Broadway pizza: a square pie with mozzarella, tomato and basil', cats: 'pizza' },
  { id: 'caribbean', src: F + 'carribbean-pizza.jpg', alt: 'Caribbean pizza with chicken and avocado', cats: 'pizza' },
  { id: 'ranch', src: F + 'ranch-hotdog-pizza.jpg', alt: 'A pizza with a hot dog crust and ranch drizzle', cats: 'pizza' },
  { id: 'knots', src: F + 'garlic-knot.jpg', alt: 'Garlic knots beside a tray of pasta', cats: 'pizza' },
  { id: 'white-pie', src: F + 'White-Special-Pizza-1.jpg', alt: 'A white pizza on a metal tray', cats: 'pizza' },
  { id: 'square-pie', src: F + 'Pizza.jpg', alt: 'A square pizza with mozzarella and basil', cats: 'pizza' },
  { id: 'heart-pie', src: F + 'heart-pizza.jpg', alt: 'A heart-shaped dessert pizza with chocolate and fruit', cats: 'pizza' },

  // rooms
  { id: 'room-windows', src: F + 'inside-restaurant.webp', trimBottom: 22, alt: 'Dining room with a round wooden table and arched brick windows', cats: 'rooms' },
  { id: 'room-long', src: F + 'Inside-store-photo-1.webp', alt: 'The long dining room with brick walls and arched windows', cats: 'rooms' },
  { id: 'room-back', src: F + 'Inside-back-of-store-1.webp', alt: 'Dining room tables set for service', cats: 'rooms' },
  { id: 'patio', src: I + 'C-oeImnxYeY.webp', alt: 'Outdoor seating under a lantern-lit arched walkway', cats: 'rooms' },
  { id: 'storefront', src: I + 'C-oeO8jxPu8.webp', alt: 'The La Strada storefront at night with its red neon sign', cats: 'rooms' },

  // catering
  { id: 'trays', src: F + 'catering.jpg', alt: 'Three catering trays garnished with lemon slices', cats: 'catering' },
  { id: 'tray-chicken', src: F + 'catering-tray-1.jpg', alt: 'A catering tray of grilled chicken with mango salsa and avocado', cats: 'catering' },
  { id: 'tray-mango', src: F + 'blackened-chicken-mango.jpg', alt: 'A tray of blackened chicken topped with mango salsa', cats: 'catering' },
  { id: 'lunch-boxes', src: F + 'lunch-boxes.jpg', crop: [0, 170, 660, 495], alt: 'Boxed lunches ready to go', cats: 'catering' },

  // Instagram (the restaurant's own posts, linked to the original)
  { id: 'ig-fettuccine', src: I + 'C-GwRY-RBBH.jpg', post: 'C-GwRY-RBBH', alt: 'Green fettuccine in a tomato cream sauce with basil' },
  { id: 'ig-pesce', src: I + 'C-MFrrxxMlN.webp', post: 'C-MFrrxxMlN', alt: 'Zuppa di pesce with mussels, clams, shrimp and calamari' },
  { id: 'ig-patio', src: I + 'C-oeImnxYeY.webp', post: 'C-oeImnxYeY', alt: 'Outdoor seating under a lantern-lit arched walkway' },
  { id: 'ig-storefront', src: I + 'C-oeO8jxPu8.webp', post: 'C-oeO8jxPu8', alt: 'The La Strada storefront at night' },
  { id: 'ig-fish', src: I + 'C-oeuROxdPH.webp', post: 'C-oeuROxdPH', alt: 'Fish with roasted potatoes, artichokes and lemon' },
  { id: 'ig-square', src: I + 'C-smWJuOQ4X.webp', post: 'C-smWJuOQ4X', alt: 'A square pizza with ricotta, pepperoni and jalapeño' },
  { id: 'ig-table', src: I + 'DBZl0yUxirG.webp', post: 'DBZl0yUxirG', alt: 'A table covered in La Strada dishes' },
  { id: 'ig-halloween', src: I + 'DBz0q8dxuiD.webp', post: 'DBz0q8dxuiD', alt: 'La Strada staff in Halloween costumes' },
  { id: 'ig-team', src: I + 'DBz3JTWRw-c.webp', post: 'DBz3JTWRw-c', alt: 'The La Strada team dressed up for Halloween' },

  // round plate crops
  { id: 'r-calamari', src: L + 'CalamariFritti1-scaled.jpg', crop: [349, 65, 1856], max: 1200, alt: 'A plate of fried calamari' },
  { id: 'r-rice-balls', src: L + 'RiceBalls1-scaled.jpg', crop: [390, 115, 1806], max: 1200, alt: 'A plate of rice balls with marinara' },
  { id: 'r-lexy', src: L + 'InsalataLaStrada1-scaled.jpg', crop: [351, 27, 1894], max: 1200, alt: 'A Lexy salad' },
  { id: 'r-vongole', src: F + 'ZuppeDeVongoliApp-1-1.jpeg', crop: [0, 8, 1584], max: 1200, alt: 'A bowl of zuppa di vongole' },
  { id: 'r-salmon', src: F + 'SalmonFiorenza.jpeg', crop: [137, 0, 1774], max: 1200, alt: 'A plate of salmon Fiorenza' },
  { id: 'r-veal', src: F + 'VealAffumicatoMadeira.jpeg', crop: [0, 80, 1441], max: 1200, alt: 'A plate of veal Affumicato Madeira' },
  { id: 'r-pie', src: F + 'IMG_2210-1-scaled.jpg', crop: [15, 591, 1890], max: 1200, alt: 'A La Strada pizza' },
  { id: 'r-calabrese', src: L + 'Calabrese1-scaled.jpg', crop: [349, 65, 1856], max: 800, alt: 'Mozzarella Calabrese' },
  { id: 'r-antipasti', src: L + 'AntipastaALaStrada1-1-scaled.jpg', crop: [349, 0, 1856], max: 800, alt: 'Antipasti La Strada' },
  { id: 'r-caesar', src: L + 'CesarSalad1-scaled.jpg', crop: [349, 65, 1856], max: 800, alt: 'Caesar salad' },
  { id: 'r-garden', src: L + 'GardenSalad1-scaled.jpg', crop: [349, 65, 1856], max: 800, alt: 'Garden salad' },
  { id: 'r-carrozza', src: L + 'MozzarellaEnCarroza1-scaled.jpg', crop: [349, 65, 1856], max: 800, alt: 'Mozzarella en carrozza' },
  { id: 'r-portobello', src: L + 'GrilledPortobelloMushrooms1-scaled.jpg', crop: [349, 65, 1856], max: 800, alt: 'Grilled portobello mushrooms' },
  { id: 'r-mozzarella', src: F + 'MozzarellaCalabrese.jpeg', crop: [0, 68, 1464], max: 800, alt: 'Fresh mozzarella and tomato' },
  { id: 'r-antipasti-bowl', src: F + 'AntipastoALaStrada.jpeg', crop: [0, 42, 1516], max: 800, alt: 'Antipasti La Strada' },
  { id: 'r-linguine', src: F + 'WholeWheatLinguiniVerdura.jpeg', crop: [0, 88, 1424], max: 800, alt: 'Whole wheat linguine' },
];

// Photo paired with a dish on the live menu pages (keyed by the live file name).
export const DISH_PHOTOS = {
  'LaStradaRestaurant_Calabrese1': 'r-calabrese',
  'LaStradaRestaurant_AntipastaALaStrada1-1': 'r-antipasti',
  'LaStradaRestaurant_CesarSalad1': 'r-caesar',
  'LaStradaRestaurant_GardenSalad1': 'r-garden',
  'LaStradaRestaurant_InsalataLaStrada1': 'r-lexy',
  'LaStradaRestaurant_CalamariFritti1': 'r-calamari',
  'LaStradaRestaurant_MozzarellaEnCarroza1': 'r-carrozza',
  'LaStradaRestaurant_GrilledPortobelloMushrooms1': 'r-portobello',
  'LaStradaRestaurant_RiceBalls1': 'r-rice-balls',
  'ZuppeDeVongoliApp': 'r-vongole',
  'AntipastoALaStrada': 'r-antipasti-bowl',
  'MozzarellaCalabrese': 'r-mozzarella',
  'WholeWheatLinguiniVerdura': 'r-linguine',
  'SalmonFiorenza': 'r-salmon',
  'VealAffumicatoMadeira': 'r-veal',
};
