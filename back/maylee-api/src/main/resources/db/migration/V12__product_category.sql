-- Rayon du produit ; OTHER pour ceux saisis par un compte
alter table product add column category text not null default 'OTHER' check (category in (
    'PRODUCE', 'BAKERY', 'MEAT', 'FISH', 'DAIRY', 'GROCERY', 'DRINKS', 'FROZEN', 'HOUSEHOLD', 'OTHER'
));

update product set category = 'PRODUCE' where user_id is null and name in (
    'Abricots', 'Ail', 'Ananas', 'Asperges', 'Aubergines', 'Avocats', 'Bananes', 'Basilic', 'Betteraves',
    'Brocoli', 'Butternut', 'Carottes', 'Céleri', 'Cerises', 'Champignons', 'Chou', 'Chou-fleur',
    'Choux de Bruxelles', 'Ciboulette', 'Citrons', 'Clémentines', 'Concombre', 'Coriandre', 'Courgettes',
    'Échalotes', 'Endives', 'Épinards', 'Fenouil', 'Fraises', 'Framboises', 'Gingembre', 'Haricots verts',
    'Kiwis', 'Mâche', 'Mangue', 'Melon', 'Menthe', 'Myrtilles', 'Navets', 'Oignons', 'Oranges',
    'Pamplemousse', 'Pastèque', 'Patates douces', 'Pêches', 'Persil', 'Poireaux', 'Poires', 'Poivrons',
    'Pommes', 'Pommes de terre', 'Potiron', 'Prunes', 'Radis', 'Raisin', 'Roquette', 'Salade', 'Tomates',
    'Tomates cerises'
);

update product set category = 'BAKERY' where user_id is null and name in (
    'Baguette', 'Brioche', 'Croissants', 'Pain', 'Pain de mie', 'Pains à burger', 'Pains au chocolat'
);

update product set category = 'MEAT' where user_id is null and name in (
    'Agneau', 'Bacon', 'Blancs de poulet', 'Bœuf haché', 'Boudin', 'Chair à saucisse', 'Chipolatas',
    'Chorizo', 'Cuisses de poulet', 'Dinde', 'Escalopes de poulet', 'Jambon', 'Jambon cru', 'Lardons',
    'Merguez', 'Pâté', 'Porc', 'Poulet', 'Rôti de porc', 'Saucisses', 'Saucisson', 'Steaks hachés'
);

update product set category = 'FISH' where user_id is null and name in (
    'Cabillaud', 'Crevettes', 'Moules', 'Saumon', 'Saumon fumé', 'Surimi'
);

update product set category = 'DAIRY' where user_id is null and name in (
    'Beurre', 'Camembert', 'Comté', 'Crème dessert', 'Crème fraîche', 'Emmental', 'Emmental râpé', 'Feta',
    'Fromage blanc', 'Fromage de chèvre', 'Fromage frais', 'Fromage râpé', 'Gruyère', 'Lait',
    'Lait d''amande', 'Lait de soja', 'Mascarpone', 'Mozzarella', 'Œufs', 'Parmesan', 'Pâte à pizza',
    'Pâte brisée', 'Pâte feuilletée', 'Pâte sablée', 'Petits suisses', 'Raclette', 'Ricotta', 'Yaourts',
    'Yaourts aux fruits'
);

update product set category = 'GROCERY' where user_id is null and name in (
    'Amandes', 'Bicarbonate', 'Biscottes', 'Biscuits', 'Bonbons', 'Bouillon', 'Café', 'Câpres', 'Cassonade',
    'Céréales', 'Chapelure', 'Chips', 'Chocolat', 'Chocolat en poudre', 'Compote', 'Concentré de tomate',
    'Confiture', 'Cornichons', 'Coulis de tomate', 'Couscous', 'Cumin', 'Curry', 'Farine',
    'Flocons d''avoine', 'Gâteaux apéritif', 'Haricots rouges', 'Herbes de Provence', 'Huile d''olive',
    'Huile de tournesol', 'Infusion', 'Ketchup', 'Lait de coco', 'Lentilles', 'Levure chimique', 'Maïs',
    'Maïzena', 'Mayonnaise', 'Miel', 'Moutarde', 'Noisettes', 'Noix', 'Nouilles', 'Olives', 'Paprika',
    'Pâte à tartiner', 'Pâtes', 'Pesto', 'Petits pois', 'Pois chiches', 'Poivre', 'Quinoa', 'Riz',
    'Sauce soja', 'Sauce tomate', 'Sel', 'Semoule', 'Spaghettis', 'Sucre', 'Sucre glace', 'Sucre vanillé',
    'Thé', 'Thon', 'Thym', 'Tomates concassées', 'Tomates pelées', 'Tortillas', 'Vinaigre',
    'Vinaigre balsamique', 'Wraps'
);

update product set category = 'DRINKS' where user_id is null and name in (
    'Bière', 'Eau', 'Eau gazeuse', 'Jus d''orange', 'Jus de pomme', 'Limonade', 'Sirop', 'Vin blanc',
    'Vin rouge'
);

update product set category = 'FROZEN' where user_id is null and name in (
    'Frites', 'Glaces', 'Légumes surgelés', 'Pizza', 'Poisson pané'
);

update product set category = 'HOUSEHOLD' where user_id is null and name in (
    'Adoucissant', 'Ampoules', 'Bain de bouche', 'Brosses à dents', 'Coton', 'Couches',
    'Croquettes pour chat', 'Croquettes pour chien', 'Dentifrice', 'Déodorant', 'Éponges', 'Essuie-tout',
    'Film alimentaire', 'Gel douche', 'Lessive', 'Liquide vaisselle', 'Litière', 'Mouchoirs',
    'Nettoyant multi-usage', 'Papier aluminium', 'Papier cuisson', 'Papier toilette',
    'Pastilles lave-vaisselle', 'Piles', 'Rasoirs', 'Sacs poubelle', 'Savon', 'Shampoing'
);
