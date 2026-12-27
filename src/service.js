// KitobShop: savat hisobi
const books = [
  { id: 1, title: "O'tkan kunlar", price: 45000 },
  { id: 2, title: 'Mehrobdan chayon', price: 38000 },
  { id: 3, title: 'Kecha va kunduz', price: 52000 },
];

function findBook(id) {
  return books.find((b) => b.id === id);
}

// items: [{ bookId, qty }]
function calculateTotal(items) {
  let total = 0;
  for (const item of items) {
    const book = findBook(item.bookId);
    if (!book) throw new Error(`Kitob topilmadi: ${item.bookId}`);
    total += book.price * item.qty;
  }
  return total;
}

// 3 tadan ko'p kitob olinsa 10% chegirma
function calculateFinal(items) {
  const total = calculateTotal(items);
  const count = items.reduce((s, i) => s + i.qty, 0);
  return count > 3 ? Math.round(total * 0.9) : total;
}

module.exports = { books, findBook, calculateTotal, calculateFinal };
