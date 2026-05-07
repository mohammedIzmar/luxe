// ===== PRODUCTS DATA =====
const products = [
    { id: 1,  name: 'Watson Cream Body Wash',                 category: 'skincare',  price: 45.99, image: 'https://i.ibb.co/sv225Nr6/WTCPH-BP-50008553-front-zoom.jpg',                                description: 'Deep hydration serum for glowing skin' },
    { id: 2,  name: 'Dairy Milk',                             category: 'dairy',    price: 38.50, image: 'https://i.ibb.co/nsk8B9hv/Screenshot-2026-05-01-223851.png',                  description: 'Full coverage foundation with natural finish' },
    { id: 3,  name: 'Afnan 9pm',                              category: 'fragrance', price: 65.00, image: 'https://i.ibb.co/jvVDdw3y/9pm-EDP-100-ML-3-4-Oz-by-by-Afnan.jpg',                           description: 'Elegant rose-based perfume' },
    { id: 4,  name: 'Olives (Shampoo & Conditioner)',         category: 'haircare',  price: 28.99, image: 'https://i.ibb.co/x8cw1kmw/4491a0b338454a7ddbaf5f723e58b154-jpg-720x720q80.jpg',             description: 'Nourishing conditioner for silky hair' },
    { id: 5,  name: 'Wotson Milk Yoghurt Lotion',             category: 'skincare',  price: 55.00, image: 'https://i.ibb.co/Mb5dFcs/Chat-GPT-Image-Apr-29-2026-05-10-39-PM.png',                       description: 'Brightening face cream with vitamin C' },
    { id: 6,  name: 'Kit-Kat',                                category: 'dairy',    price: 22.50, image: 'https://i.ibb.co/PsVgb24M/71468ec1f560d51a26aacc9a2e8eb266-png-720x720q80.png',              description: 'Long-lasting matte red lipstick' },
    { id: 7,  name: 'Emirates Jaguar',                        category: 'fragrance', price: 52.99, image: 'https://i.ibb.co/23B9wKmm/82dcf286c51aa991dfc3b3382415dcf5.jpg',                            description: 'Fresh lavender cologne for daily use' },
    { id: 8,  name: 'Olives Shampoo',                         category: 'haircare',  price: 34.99, image: 'https://i.ibb.co/qMJCCydQ/roushun-olives-shampoo-conditioner-400ml-16700666271774704.webp', description: 'Accelerates hair growth naturally' },
    { id: 9,  name: 'Lux White Fressia body wash',            category: 'skincare',  price: 42.00, image: 'https://i.ibb.co/XxsBXZYp/Q14-Qcvvh-VYlvjn-KXSJd7srnk-XWOw7t-HB47-Hg-Rj0n.png',             description: 'Luxurious golden face mask' },
    { id: 10, name: 'Snickers',                               category: 'dairy',    price: 35.99, image: 'https://i.ibb.co/p6VZVgxJ/251209-10-5-snickers-peanut-filled-chocolate-bar.jpg',             description: '12-color eyeshadow palette' },
    { id: 11, name: 'Emirates One-Million',                   category: 'fragrance', price: 58.00, image: 'https://i.ibb.co/5xJqVZJF/S29fa3d79579646e4bcfe347f6d220f34-O-jpg-720x720q80.jpg',          description: 'Sweet jasmine and vanilla blend' },
    { id: 12, name: 'Vitamin E Hair Oil',                     category: 'haircare',  price: 31.50, image: 'https://i.ibb.co/DHdjyKqK/images-4.jpg',                                                    d0escription: 'Argan oil for hair nourishment' }
];

// ===== REVIEWS DATA =====
const reviews = [
    { author: 'Sarah M.', role: 'Verified Buyer', text: 'Absolutely love the Luxe Hydrating Serum! My skin has never felt better. The results are incredible!', rating: 5 },
    { author: 'Emma L.', role: 'Beauty Enthusiast', text: 'The Premium Foundation gives the most natural finish. I\'ve tried many brands, but this one is the best!', rating: 5 },
    { author: 'Jessica W.', role: 'Verified Buyer', text: 'Afnan 9pm is divine! It lasts all day and smells absolutely heavenly.', rating: 5 },
    { author: 'Amanda P.', role: 'Beauty Expert', text: 'Finally found a hair conditioner that actually works! My hair is so silky and smooth.', rating: 5 },
    { author: 'Nicole T.', role: 'Verified Buyer', text: 'The Vitamin C Face Cream has transformed my skin. Brighter, smoother, and glowing!', rating: 4 },
    { author: 'Rachel K.', role: 'Makeup Artist', text: 'Eye Shadow Palette is perfection! The colors are vibrant and blend beautifully.', rating: 5 }
];