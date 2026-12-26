// Every change made to the restaurant's wording. Nothing else may differ from the live site.
// [menu, field, find, replace, expected number of replacements, reason]
export const CORRECTIONS = [
  // lunch
  ['lunch', 'price', '$1295', '$12.95', 1, 'Missing decimal point'],
  ['lunch', 'name', 'Mozarella', 'Mozzarella', 2, 'Spelling'],
  ['lunch', 'name', 'Pomodore', 'Pomodoro', 1, 'Spelling'],
  ['lunch', 'name', 'or ala Primavera', 'or alla Primavera', 1, 'Spelling'],
  ['lunch', 'desc', 'raddichio', 'radicchio', 1, 'Spelling'],
  ['lunch', 'desc', 'macarpone', 'mascarpone', 1, 'Spelling'],
  ['lunch', 'desc', 'parmegiano', 'parmigiano', 2, 'Spelling'],
  ['lunch', 'desc', 'San marzano', 'San Marzano', 1, 'Capital letter'],

  // dinner
  ['dinner', 'desc', 'raddichio', 'radicchio', 1, 'Spelling'],
  ['dinner', 'desc', 'greeens', 'greens', 1, 'Spelling'],
  ['dinner', 'note', 'For all Salad: Add Chicken $4 Add Shrimp $5', 'For all salads: add chicken $4, add shrimp $5', 1, 'Grammar and punctuation'],
  ['dinner', 'note', 'For all Pasta: Add Chicken $2.95 Add Shrimp $3.90', 'For all pasta: add chicken $2.95, add shrimp $3.90', 1, 'Punctuation'],
  ['dinner', 'title', 'Platti di Familia', 'Piatti di Famiglia', 1, 'Spelling'],
  ['dinner', 'name', 'Spinach Stracciatela', 'Spinach Stracciatella', 1, 'Spelling'],
  ['dinner', 'name', 'Penne Arrabiata', 'Penne Arrabbiata', 1, 'Spelling'],
  ['dinner', 'price', '23.95', '$23.95', 1, 'Missing $ sign', 'Linguine alle Vongole (red or white)'],
  ['dinner', 'name', 'spicy rigatoni', 'Spicy Rigatoni', 1, 'Capital letters'],
  ['dinner', 'desc', 'sauteed in a tomato cream sauce', 'Sautéed in a tomato cream sauce', 1, 'Capital letter and accent'],
  ['dinner', 'desc', 'sautéed in basil pesto', 'Sautéed in basil pesto', 1, 'Capital letter'],
  ['dinner', 'desc', 'italian plum', 'Italian plum', 2, 'Capital letter'],
  ['dinner', 'name', 'Backed Ravioli', 'Baked Ravioli', 1, 'Spelling'],
  ['dinner', 'desc', 'basli', 'basil', 1, 'Spelling'],
  ['dinner', 'name', 'almond crusted branzino', 'Almond Crusted Branzino', 1, 'Capital letters'],
  ['dinner', 'desc', 'pan seared almond', 'Pan seared almond', 1, 'Capital letter'],
  ['dinner', 'price', '29.95', '$29.95', 1, 'Missing $ sign', 'Almond Crusted Branzino'],
  ['dinner', 'name', 'Saltimbocca alla Romano', 'Saltimbocca alla Romana', 1, 'Spelling'],
  ['dinner', 'desc', 'scalloine', 'scallopine', 1, 'Spelling'],
  ['dinner', 'name', 'Tortelline with Cheese', 'Tortellini with Cheese', 1, 'Spelling'],

  // gourmet pizza
  ['gourmet', 'note', 'Toppings – 2.50 per item', 'Toppings – $2.50 per item', 1, 'Missing $ sign'],
  ['gourmet', 'note', 'pepperoni, sausage', 'Pepperoni, sausage', 1, 'Capital letter'],
  ['gourmet', 'note', 'spinash', 'spinach', 1, 'Spelling'],
  ['gourmet', 'note', 'extra, cheese', 'extra cheese', 1, 'Stray comma'],
  ['gourmet', 'name', 'Arugola', 'Arugula', 1, 'Spelling'],
  ['gourmet', 'desc', 'Arugola', 'Arugula', 1, 'Spelling'],

  // take out
  ['takeout', 'note', 'Add Chicken 2.95 • Add Shrimp 4.95', 'Add Chicken $2.95 • Add Shrimp $4.95', 1, 'Missing $ signs'],
  ['takeout', 'note', 'Toppings – 2.50 per item', 'Toppings – $2.50 per item', 1, 'Missing $ sign'],
  ['takeout', 'note', 'Chicken 4.00 • Shrimp 6.00', 'Chicken $4.00 • Shrimp $6.00', 1, 'Missing $ signs'],
  ['takeout', 'desc', 'raddichio', 'radicchio', 1, 'Spelling'],
  ['takeout', 'title', 'La Strada “FOCCACIO SANDWICHES”', 'La Strada Focaccia Sandwiches', 1, 'Spelling and capitals'],
  ['takeout', 'title', 'HOT SANDWICHES', 'Hot Sandwiches', 1, 'Capitals'],
  ['takeout', 'title', 'TRADITIONAL PASTA', 'Traditional Pasta', 1, 'Capitals'],
  ['takeout', 'title', 'VEAL DINNERS', 'Veal Dinners', 1, 'Capitals'],
  ['takeout', 'title', 'CHICKEN DINNERS', 'Chicken Dinners', 1, 'Capitals'],
  ['takeout', 'title', 'Fish DINNERS', 'Fish Dinners', 1, 'Capitals'],
  ['takeout', 'title', 'SIDE DISHES', 'Side Dishes', 1, 'Capitals'],
  ['takeout', 'name', 'Pomodore', 'Pomodoro', 1, 'Spelling'],
  ['takeout', 'name', 'Broccoli e Poli', 'Broccoli e Pollo', 1, 'Spelling'],
  ['takeout', 'name', 'Quatro', 'Quattro', 1, 'Spelling'],
  ['takeout', 'name', 'Saltimbocca alia Romano', 'Saltimbocca alla Romana', 1, 'Spelling'],
  ['takeout', 'name', 'Madiera', 'Madeira', 1, 'Spelling'],
  ['takeout', 'desc', 'madiera', 'madeira', 1, 'Spelling'],
  ['takeout', 'name', 'Zuppe de Pesce', 'Zuppe di Pesce', 1, 'Spelling'],
  ['takeout', 'desc', 'white cream sauce Add Chicken 2.95 - Add Shrimp 4.95', 'white cream sauce. Add Chicken $2.95 - Add Shrimp $4.95', 1, 'Punctuation and missing $ signs'],
  ['takeout', 'price', 'Small (6) 8.95 / Large (10) 13.95', 'Small (6) $8.95 / Large (10) $13.95', 1, 'Missing $ signs'],
  ['takeout', 'price', 'Kids 8.95 / Regular 14.95', 'Kids $8.95 / Regular $14.95', 1, 'Missing $ signs'],
  ['takeout', 'name', 'Arugola', 'Arugula', 1, 'Spelling'],
  ['takeout', 'desc', 'Arugola', 'Arugula', 1, 'Spelling'],
  ['takeout', 'name', 'Tortelline with Cheese', 'Tortellini with Cheese', 1, 'Spelling'],

  // catering
  ['catering', 'desc', 'pepers', 'peppers', 1, 'Spelling'],
  ['catering', 'desc', 'shaved parmigana', 'shaved Parmigiano', 1, 'Spelling'],
  ['catering', 'desc', 'prosciutto fi parma', 'prosciutto di Parma', 1, 'Spelling'],
];

// Daily specials repeat each name and price inside the description, so they are rewritten item by item.
// [list, name on the live site, new name, new price, new description, reason]
export const SPECIALS = [
  ['dinner', 'SOUPS', 'Soups', '$5.95', 'Chicken Vegetable or Pasta Fagioli', "'5.95 to $5.95, capitals, spacing"],
  ['dinner', 'Seafood salad:', 'Seafood salad', '$18.95', 'Shrimp, calamari, octopus, roasted red peppers, & kalamata olives mixed in a lemon, olive oil and vinegar blend.', 'Removed repeated name and price, added $'],
  ['dinner', 'Prosciutto e Melon', 'Prosciutto e Melon', '$17.95', 'Millburn Salad: mixed greens, endive, radicchio, avocado, mango, pan seared pineapple, walnuts & goat cheese with citrus dressing.', 'Removed repeated price, added $, Milburn to Millburn'],
  ['dinner', 'Melissa Salad:', 'Melissa Salad', '$17.95', 'Mixed Green, Apple, Strawberry, mango, bocconcini mozzarella & toasted almonds with our homemade strawberry vinaigrette dressing on the side.', '17,95 to $17.95, removed repeated name and price'],
  ['dinner', 'Fettucine al pesto pistachio', 'Fettuccine al pesto pistachio', '$32.95', 'In a creamy basil pesto, touch of pistachio flavor with cherry tomatoes, burrata with grilled Shrimp.', 'Fettucine to Fettuccine, grilles to grilled, removed repeats, added $'],
  ['dinner', 'Shrimp risotto Alla Pomodoro:', 'Shrimp risotto alla Pomodoro', '$38.95', 'Grilled shrimp served with Mussels & Clams over risotto in a Fresh Pomodoro Sauce.', 'Removed repeated name and price, added $'],
  ['dinner', 'Monkfish Ala picatta:', 'Monkfish alla picatta', '$38.95', 'Fresh monkfish with capers, cherry tomatoes, & spinach over a white wine sauce with Mixed Veggies.', 'Ala to alla, removed repeats, added $'],
  ['dinner', 'Pork shop Giambotta:', 'Pork chop Giambotta', '$38.95', 'Peppers, onions, hot cherry peppers & sausage over a brown sauce.', 'Pork shop to Pork chop. CONFLICT: description said $35.95'],
  ['dinner', 'Stuffed Salmon: pan seared', 'Stuffed Salmon', '$38.95', 'Pan seared salmon stuffed with crab meat in a white wine sauce. With veggies, homemade mashed potatoes.', 'Fixed broken title, mash to mashed, added $'],
  ['dinner', 'Ny strip 12 oz Ny strip steak', 'NY Strip Steak 12 oz', '$41.95', 'Grassfed ribeye steak with a butter, herb sauce served with sautéed spinach, roasted potatoes.', 'Removed repeated name and price, sauteed to sautéed, added $'],
  ['lunch', 'SOUPS', 'Soups', '$5.95', 'Chicken vegetable or Pasta Fagioli', "'5.95 to $5.95, capitals"],
  ['lunch', 'Avocado Salad With Grilled Chicken:', 'Avocado Salad With Grilled Chicken', '$15.95', 'Arugula, Avocado, Roasted pepper, Tomato, Kalamata Olives, Artichokes, feta cheese with Balsamic Dressing.', 'Removed repeated name, added $'],
  ['lunch', 'Mango Salad with shrimp:', 'Mango Salad with shrimp', '$15.95', 'Mixed Green, Mango, Strawberry, Bocconcini Mozzarella & Toasted Almonds with Citrus dressing on the side.', 'Removed repeated name, added $'],
  ['lunch', 'Melissa Salad grilled shrimp:', 'Melissa Salad grilled shrimp', '$15.95', 'Mixed Green, Apple, Strawberry, mango, bocconcini mozzarella & toasted almonds with our homemade strawberry vinaigrette dressing on the side.', 'Removed repeated name, added $'],
  ['lunch', 'Fettuccine A’la Porcini with Shrimp:', 'Fettuccine alla Porcini with Shrimp', '$16.95', 'With mushrooms, cherry tomatoes, shaved parm cheese in a garlic & olive oil.', "A'la to alla, spacing, added $. The live text looks cut off"],
  ['lunch', 'Gnocchi ala Pomodoro with grilled chicken,', 'Gnocchi alla Pomodoro with grilled chicken', '$16.95', 'Fresh tomato, and basil with a pomodoro sauce, mozzarella.', 'ala to alla, removed repeated name, added $'],
  ['lunch', 'Chicken Sorrentino:', 'Chicken Sorrentino', '$16.95', 'Chicken breast Sautéed with Mushroom, Spinach Fresh Tomato Sauce & topped with Melted Fresh Mozzarella.', 'Removed repeated name, added $'],
  ['lunch', 'Chicken Marsala:', 'Chicken Marsala', '$16.95', 'Chicken Breast Sautéed with Mixed Mushrooms Marsala Wine Demi-Glace Sauce.', 'Removed repeated name, added $'],
  ['lunch', 'Wrap Sorrento:', 'Wrap Sorrento', '$12.95', 'Grilled Chicken, Arugula, Portobello Mushroom & Fresh Mozzarella with Balsamic Dressing.', 'Removed repeated name, added $'],
  ['lunch', 'Wrap Napolitano:', 'Wrap Napolitano', '$12.95', 'Grilled Chicken, Iceberg Lettuce, Avocado & Fresh Mozzarella with Balsamic Dressing.', 'Removed repeated name, added $'],
  ['lunch', 'Wrap Palermo:', 'Wrap Palermo', '$12.95', 'Pan Seared Sausage, Sautéed Onion, Green Peppers & Sautéed mushroom.', 'Removed repeated name, added $'],
];

const each = (data, field, fn) => {
  for (const s of data.sections) {
    if (field === 'title') s.title = fn(s.title);
    for (const b of s.blocks) {
      if (field === 'note' && b.t === 'note') b.text = fn(b.text);
      else if (b.t === 'item' && (field === 'name' || field === 'price' || field === 'desc')) b[field] = fn(b[field], b.name);
    }
  }
};

export function applyCorrections(menu, data) {
  for (const [m, field, find, replace, count, , onlyItem] of CORRECTIONS) {
    if (m !== menu) continue;
    let n = 0;
    each(data, field, (value, name) => {
      if (onlyItem && name !== onlyItem) return value;
      const parts = value.split(find);
      n += parts.length - 1;
      return parts.join(replace);
    });
    if (n !== count) throw new Error(`${menu} ${field} "${find}": expected ${count} replacement(s), made ${n}`);
  }
}

export function fixSpecial(list, raw) {
  const row = SPECIALS.find((r) => r[0] === list && r[1] === raw.name);
  if (!row) throw new Error(`no specials rule for ${list} "${raw.name}"`);
  return { name: row[2], price: row[3], desc: row[4] };
}
