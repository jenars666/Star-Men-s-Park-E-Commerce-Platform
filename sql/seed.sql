-- Star Men's Park — 36-Product Luxury Menswear Catalog & Seed Data

INSERT OR IGNORE INTO products (id, name, brand, category, subcategory, collection, color, fabric, price, original_price, stock, sizes, badge, rating, review_count, image_url, description) VALUES
-- SHIRTS (8)
(1, 'Royal Oxford Slim-Fit Shirt', 'Savile & Co.', 'Shirts', 'Formal Shirts', 'Office Tailoring', 'Navy', '100% Egyptian Cotton', 1499, 2299, 34, 'S,M,L,XL,XXL', 'Bestseller', 4.8, 142, 'images/shirt-oxford.jpg', '100% Egyptian combed cotton Oxford shirt with button-down collar and tailored slim fit.'),
(2, 'Midnight Linen Mandarin Shirt', 'Aurelia Homme', 'Shirts', 'Casual Shirts', 'Weekend Linen', 'Charcoal', '100% European Linen', 1699, 2499, 22, 'S,M,L,XL', 'New Arrival', 4.7, 89, 'images/shirt-linen.jpg', 'Breathable pure linen mandarin-collar shirt ideal for smart-casual evenings and resort wear.'),
(3, 'Executive Pinstripe Formal Shirt', 'Savile & Co.', 'Shirts', 'Formal Shirts', 'Office Tailoring', 'Sky Blue', '2-Ply Cotton Poplin', 1599, 2399, 26, 'S,M,L,XL', NULL, 4.6, 74, 'images/shirt-pinstripe.jpg', 'Crisp cotton poplin formal shirt with spread collar, French placket, and mother-of-pearl buttons.'),
(4, 'Monaco Tailored White Poplin Shirt', 'Savile & Co.', 'Shirts', 'Formal Shirts', 'Office Tailoring', 'Ivory', '100% Giza Cotton', 1799, 2699, 19, 'S,M,L,XL,XXL', 'Premium', 4.9, 118, 'images/shirt-oxford.jpg', 'Wrinkle-resistant Giza cotton dress shirt engineered for boardroom comfort.'),
(5, 'Riviera Resort Striped Linen Shirt', 'Aurelia Homme', 'Shirts', 'Casual Shirts', 'Weekend Linen', 'Navy', 'Linen-Cotton Blend', 1549, 2299, 28, 'S,M,L,XL', 'Trending', 4.5, 61, 'images/shirt-linen.jpg', 'Relaxed-tailored coastal shirt with breathable weave and curved hem.'),
(6, 'Kensington Twill Check Shirt', 'Star Men''s Park', 'Shirts', 'Casual Shirts', 'Street Luxury', 'Blue', 'Brushed Cotton Twill', 1399, 2199, 31, 'S,M,L,XL', NULL, 4.4, 53, 'images/shirt-pinstripe.jpg', 'Soft-washed cotton twill shirt with subtle micro-check pattern.'),
(7, 'Imperial Satin Evening Shirt', 'Noir Atelier', 'Shirts', 'Party Shirts', 'Royal Wedding', 'Midnight', 'Cotton-Silk Satin', 2299, 3499, 11, 'S,M,L,XL', 'Limited', 4.8, 47, 'images/shirt-linen.jpg', 'Lustrous midnight cotton-silk shirt tailored for tuxedo and cocktail evenings.'),
(8, 'Club Knit Textured Polo Shirt', 'Star Men''s Park', 'Shirts', 'Polos & Tees', 'Street Luxury', 'Navy', 'Mercerized Pique', 1299, 1999, 40, 'S,M,L,XL,XXL', 'Bestseller', 4.6, 95, 'images/shirt-oxford.jpg', 'Fine-gauge mercerized cotton polo with ribbed tipping and concealed placket.'),

-- TROUSERS (6)
(9, 'Classic Charcoal Chino Trousers', 'Savile & Co.', 'Trousers', 'Chinos', 'Office Tailoring', 'Charcoal', 'Stretch Cotton Twill', 1899, 2799, 28, '30,32,34,36', 'Trending', 4.7, 134, 'images/trouser-chino.jpg', 'Stretch-twill tapered chinos with hidden coin pocket and wrinkle-resistant finish.'),
(10, 'Urban Selvedge Dark Denim', 'Noir Atelier', 'Trousers', 'Denim Jeans', 'Street Luxury', 'Indigo', '12oz Selvedge Denim', 2199, 3199, 30, '30,32,34,36', 'Bestseller', 4.8, 162, 'images/trouser-denim.jpg', '12oz indigo selvedge denim with 2% elastane for all-day structured comfort.'),
(11, 'Mayfair Pleated Formal Trousers', 'Savile & Co.', 'Trousers', 'Formal Trousers', 'Office Tailoring', 'Slate', 'Wool-Poly Stretch', 2399, 3499, 18, '30,32,34,36,38', 'Premium', 4.6, 68, 'images/trouser-chino.jpg', 'Single-pleat tailored trousers with side-tab adjusters and sharp center crease.'),
(12, 'Soho Slim Tapered Raw Jeans', 'Noir Atelier', 'Trousers', 'Denim Jeans', 'Street Luxury', 'Dark Indigo', 'Japanese Raw Denim', 2599, 3799, 14, '30,32,34,36', 'New Arrival', 4.7, 44, 'images/trouser-denim.jpg', 'Clean rinse slim-tapered jeans crafted with antique brass rivets.'),
(13, 'Amalfi Drawstring Linen Trousers', 'Aurelia Homme', 'Trousers', 'Chinos', 'Weekend Linen', 'Charcoal', 'Pure Linen Twill', 1999, 2899, 21, '30,32,34,36', NULL, 4.5, 39, 'images/trouser-chino.jpg', 'Effortless tailored linen trousers with internal drawstring and crisp drape.'),
(14, 'Executive Stretch Navy Chinos', 'Star Men''s Park', 'Trousers', 'Chinos', 'Office Tailoring', 'Navy', '4-Way Stretch Cotton', 1799, 2599, 35, '30,32,34,36,38', NULL, 4.6, 82, 'images/trouser-chino.jpg', 'All-day comfort chinos with stain-repellent finish and slim leg profile.'),

-- BLAZERS (5)
(15, 'Savile Wool-Blend Tailored Blazer', 'Savile & Co.', 'Blazers', 'Single Breasted', 'Office Tailoring', 'Navy', 'Super 110s Wool Blend', 4999, 7499, 12, '38,40,42,44', 'Premium', 4.9, 91, 'images/blazer-savile.jpg', 'Structured two-button navy blazer with satin lining, notch lapel, and double rear vents.'),
(16, 'Obsidian Tuxedo Dinner Jacket', 'Noir Atelier', 'Blazers', 'Tuxedos', 'Royal Wedding', 'Black', 'Italian Wool Satin', 6499, 9499, 8, '38,40,42,44', 'Limited', 4.9, 52, 'images/blazer-savile.jpg', 'Peak-lapel evening tuxedo jacket with silk-satin facing for black-tie galas.'),
(17, 'Milan Unstructured Linen Blazer', 'Aurelia Homme', 'Blazers', 'Casual Blazers', 'Weekend Linen', 'Midnight', 'Linen-Wool Hopsack', 4299, 6299, 16, '38,40,42,44', 'New Arrival', 4.7, 37, 'images/blazer-savile.jpg', 'Featherweight half-lined blazer designed for effortless summer layering.'),
(18, 'Windsor Double-Breasted Suit Jacket', 'Savile & Co.', 'Blazers', 'Suits', 'Office Tailoring', 'Navy', 'Worsted Wool', 5999, 8999, 10, '38,40,42,44', 'Premium', 4.8, 41, 'images/blazer-savile.jpg', '6x2 double-breasted silhouette with sculpted shoulders and horn buttons.'),
(19, 'Velvet Heritage Evening Blazer', 'Noir Atelier', 'Blazers', 'Tuxedos', 'Royal Wedding', 'Midnight', 'Plush Cotton Velvet', 5499, 7999, 9, '38,40,42,44', 'Festive', 4.8, 29, 'images/blazer-savile.jpg', 'Rich cotton velvet evening jacket finished with satin shawl collar.'),

-- ETHNIC (5)
(20, 'Ivory Silk-Blend Festive Kurta', 'Rajwada Luxe', 'Ethnic', 'Kurtas', 'Royal Wedding', 'Ivory', 'Artisan Silk Blend', 2499, 3699, 18, 'S,M,L,XL', 'Festive', 4.8, 108, 'images/ethnic-kurta.jpg', 'Hand-finished jacquard kurta with subtle tonal collar embroidery for weddings and celebrations.'),
(21, 'Nehru Bandhgala Waistcoat', 'Rajwada Luxe', 'Ethnic', 'Nehru Jackets', 'Royal Wedding', 'Charcoal', 'Textured Raw Silk', 2899, 4199, 16, '38,40,42,44', 'New Arrival', 4.7, 76, 'images/ethnic-nehru.jpg', 'Textured charcoal bandhgala waistcoat with antique brass buttons and pocket square welt.'),
(22, 'Maharaja Embroidered Sherwani', 'Rajwada Luxe', 'Ethnic', 'Sherwanis', 'Royal Wedding', 'Ivory', 'Banarasi Silk', 7999, 11999, 6, '38,40,42,44', 'Royal Edit', 4.9, 34, 'images/ethnic-kurta.jpg', 'Regal full-length sherwani with intricate zari collar detailing and structured silhouette.'),
(23, 'Jodhpur Classic Bandhgala Suit', 'Rajwada Luxe', 'Ethnic', 'Bandhgala', 'Royal Wedding', 'Charcoal', 'Terry-Rayon Jacquard', 4799, 6999, 11, '38,40,42,44', 'Trending', 4.8, 49, 'images/ethnic-nehru.jpg', 'Crisp tailored Jodhpur bandhgala jacket crafted for receptions and sangeet nights.'),
(24, 'Nizam Pastel Chikankari Kurta', 'Aurelia Homme', 'Ethnic', 'Kurtas', 'Weekend Linen', 'Ivory', 'Cotton Mulmul', 2199, 3199, 25, 'S,M,L,XL', NULL, 4.6, 63, 'images/ethnic-kurta.jpg', 'Breathable cotton kurta featuring delicate hand-inspired threadwork.'),

-- FOOTWEAR (6)
(25, 'Heritage Tan Leather Loafers', 'Vero Cuoio', 'Footwear', 'Loafers', 'Office Tailoring', 'Tan', 'Full-Grain Calfskin', 3299, 4599, 14, '7,8,9,10,11', 'Handcrafted', 4.8, 97, 'images/footwear-loafers.jpg', 'Full-grain burnished leather penny loafers with cushioned memory-foam insole.'),
(26, 'Monochrome Minimalist Sneakers', 'Noir Atelier', 'Footwear', 'Sneakers', 'Street Luxury', 'White', 'Nappa Leather', 2799, 3899, 24, '7,8,9,10,11', 'Bestseller', 4.7, 151, 'images/footwear-sneakers.jpg', 'Clean court-style leather sneakers with vulcanized rubber sole and contrast heel tab.'),
(27, 'Chelsea Suede Ankle Boots', 'Vero Cuoio', 'Footwear', 'Boots', 'Street Luxury', 'Espresso', 'Italian Suede', 4199, 5999, 12, '7,8,9,10,11', 'New Arrival', 4.9, 64, 'images/footwear-loafers.jpg', 'Goodyear-welted dark brown suede Chelsea boots with elastic side gussets.'),
(28, 'Oxford Brogue Dress Shoes', 'Vero Cuoio', 'Footwear', 'Formal Shoes', 'Office Tailoring', 'Cognac', 'Patina Leather', 3799, 5299, 13, '7,8,9,10,11', 'Premium', 4.8, 58, 'images/footwear-loafers.jpg', 'Classic wingtip Oxford brogues hand-burnished for formal tailoring.'),
(29, 'Suede Desert Chukka Boots', 'Star Men''s Park', 'Footwear', 'Boots', 'Weekend Linen', 'Espresso', 'Water-Repellent Suede', 3499, 4999, 17, '7,8,9,10,11', NULL, 4.6, 42, 'images/footwear-sneakers.jpg', 'Crepe-soled desert boots versatile enough for chinos and selvedge denim.'),
(30, 'Velocity Knit Luxury Trainers', 'Noir Atelier', 'Footwear', 'Sneakers', 'Street Luxury', 'White', 'Leather & Mesh', 3199, 4499, 20, '7,8,9,10,11', 'Trending', 4.5, 48, 'images/footwear-sneakers.jpg', 'Lightweight sculpted-sole trainers engineered for urban travel.'),

-- ACCESSORIES (6)
(31, 'Obsidian Chronograph Watch', 'Chronos Geneve', 'Accessories', 'Watches', 'Office Tailoring', 'Black', '316L Stainless Steel', 3999, 5999, 11, 'Free Size', 'Limited', 4.9, 112, 'images/acc-watch.jpg', 'Matte black stainless steel chronograph with sapphire-coated mineral glass and 5ATM resistance.'),
(32, 'Italian Reversible Leather Belt', 'Vero Cuoio', 'Accessories', 'Belts', 'Office Tailoring', 'Black', 'Full-Grain Leather', 1199, 1799, 40, '32,34,36,38', 'Bestseller', 4.7, 129, 'images/acc-belt.jpg', 'Full-grain black/brown reversible belt with brushed gunmetal twist buckle.'),
(33, 'Aviator Polarized Gold Sunglasses', 'Noir Atelier', 'Accessories', 'Sunglasses', 'Street Luxury', 'Black/Gold', 'Titanium Frame', 2499, 3699, 19, 'Free Size', 'New Arrival', 4.8, 73, 'images/acc-watch.jpg', 'UV400 polarized lenses set in ultra-lightweight matte black and gold titanium frames.'),
(34, 'Oud Imperial Eau de Parfum 100ml', 'Star Men''s Park', 'Accessories', 'Fragrances', 'Royal Wedding', 'Amber', 'EDP 22% Oil', 2999, 4299, 15, '100ml', 'Signature', 4.9, 86, 'images/acc-belt.jpg', 'Long-lasting woody-amber fragrance blending smoked oud, bergamot, and sandalwood.'),
(35, 'Heritage Gold-Dial Dress Watch', 'Chronos Geneve', 'Accessories', 'Watches', 'Royal Wedding', 'Black', 'Sapphire Crystal', 4599, 6799, 8, 'Free Size', 'Limited', 4.8, 38, 'images/acc-watch.jpg', 'Minimalist dress timepiece designed to slip cleanly under French cuffs.'),
(36, 'Saffiano Classic Dress Belt', 'Savile & Co.', 'Accessories', 'Belts', 'Office Tailoring', 'Black', 'Saffiano Calfskin', 1399, 1999, 27, '32,34,36,38', NULL, 4.6, 51, 'images/acc-belt.jpg', 'Cross-hatch Saffiano leather belt with polished palladium pin buckle.');

-- Seed Sample Reviews
INSERT OR IGNORE INTO reviews (id, product_id, user_id, rating, title, comment) VALUES
(1, 1, 1, 5, 'Crisp Egyptian cotton!', 'Fits like a bespoke shirt right out of the box. The collar stays sharp all day.'),
(2, 15, 1, 5, 'Boardroom perfection', 'The wool-blend drape on this navy blazer is phenomenal for the price.'),
(3, 25, 1, 5, 'Super comfortable loafers', 'Memory foam insole makes it easy to wear for 10+ hours at work and weddings.'),
(4, 31, 1, 5, 'Looks like a ₹20k timepiece', 'Matte black finish and solid weight on the wrist. Packaging was top-notch.');
