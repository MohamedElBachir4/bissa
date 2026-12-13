-- Demo catalog matching the existing BISSA homepage products.
-- Images use Unsplash IDs (photo-...) until store photos are uploaded.

insert into public.categories (id, name_ar, name_fr, image_url, sort_order)
values
  ('11111111-1111-4111-8111-111111111111', 'يومية', 'Quotidien', 'photo-1598532163257-ae3c6b2524b6', 1),
  ('22222222-2222-4222-8222-222222222222', 'سهرة', 'Soirée', 'photo-1584917865442-de89df76afd3', 2),
  ('33333333-3333-4333-8333-333333333333', 'كتف', 'Bandoulière', 'photo-1614179689702-355944cd0918', 3);

insert into public.products (
  id, slug, name_ar, name_fr, description_ar, description_fr, price, category_id,
  main_image, is_featured, is_active, stock_quantity, try_on_enabled, try_on_image
) values
  ('a0000000-0000-4000-8000-000000000001', 'lina', 'لينا', 'Lina',
   'حقيبة يومية بهيئة متوازنة ولمسة دافئة. مناسبة للعمل والخروج.',
   'Sac quotidien aux lignes équilibrées et à la touche chaleureuse.',
   6900, '11111111-1111-4111-8111-111111111111', 'photo-1598532163257-ae3c6b2524b6', true, true, 18, true, 'photo-1598532163257-ae3c6b2524b6'),
  ('a0000000-0000-4000-8000-000000000002', 'nour', 'نور', 'Nour',
   'قطعة جريئة بلون عميق، تتألق في السهرات والمناسبات.',
   'Pièce audacieuse aux teintes profondes, pour les soirées.',
   7500, '22222222-2222-4222-8222-222222222222', 'photo-1584917865442-de89df76afd3', true, true, 12, true, 'photo-1584917865442-de89df76afd3'),
  ('a0000000-0000-4000-8000-000000000003', 'selma', 'سلمى', 'Selma',
   'حقيبة كتف أنيقة بحجم مريح لكل ما تحتاجينه خلال اليوم.',
   'Sac bandoulière élégant, assez grand pour la journée.',
   8200, '33333333-3333-4333-8333-333333333333', 'photo-1614179689702-355944cd0918', true, true, 10, true, 'photo-1614179689702-355944cd0918'),
  ('a0000000-0000-4000-8000-000000000004', 'meriem', 'مريم', 'Meriem',
   'خامة فاتحة ناعمة، خفيفة وسهلة التنسيق مع إطلالاتك اليومية.',
   'Matière claire et douce, facile à associer au quotidien.',
   5900, '11111111-1111-4111-8111-111111111111', 'photo-1682745230951-8a5aa9a474a0', true, true, 20, true, 'photo-1682745230951-8a5aa9a474a0'),
  ('a0000000-0000-4000-8000-000000000005', 'yasmine', 'ياسمين', 'Yasmine',
   'تفاصيل دافئة ولمسة كلاسيكية تناسب النهار بهدوء.',
   'Détails chaleureux et allure classique pour le jour.',
   6400, '11111111-1111-4111-8111-111111111111', 'photo-1691480250099-a63081ecfcb8', true, true, 14, true, 'photo-1691480250099-a63081ecfcb8'),
  ('a0000000-0000-4000-8000-000000000006', 'amel', 'أمل', 'Amel',
   'خطوط واضحة وحضور هادئ، مثالية للتنقل والعمل.',
   'Lignes nettes et présence calme, idéale pour vous déplacer.',
   7800, '33333333-3333-4333-8333-333333333333', 'photo-1605733513597-a8f8341084e6', true, true, 9, true, 'photo-1605733513597-a8f8341084e6'),
  ('a0000000-0000-4000-8000-000000000007', 'rym', 'ريم', 'Rym',
   'لون ناعم يضيف أنوثة خفيفة دون مبالغة.',
   'Une teinte douce qui ajoute une féminité légère.',
   5500, '22222222-2222-4222-8222-222222222222', 'photo-1681747685985-a401c271156c', true, true, 16, true, 'photo-1681747685985-a401c271156c'),
  ('a0000000-0000-4000-8000-000000000008', 'ines', 'إيناس', 'Inès',
   'حقيبة عملية بلمسة فخمة ترافقكِ من الصباح إلى المساء.',
   'Sac pratique à la touche raffinée, du matin au soir.',
   7200, '33333333-3333-4333-8333-333333333333', 'photo-1624687943971-e86af76d57de', true, true, 11, true, 'photo-1624687943971-e86af76d57de'),
  ('a0000000-0000-4000-8000-000000000009', 'hana', 'هناء', 'Hana',
   'توازن بين الدفء والبساطة ليوم كامل من الراحة.',
   'Un équilibre entre chaleur et simplicité.',
   6800, '11111111-1111-4111-8111-111111111111', 'photo-1711548244653-72219aa9ac27', false, true, 8, true, 'photo-1711548244653-72219aa9ac27'),
  ('a0000000-0000-4000-8000-00000000000a', 'sara', 'سارة', 'Sara',
   'حضور متزن يناسب السهرة والخروج المسائي.',
   'Présence posée, pour la soirée et les sorties.',
   7900, '22222222-2222-4222-8222-222222222222', 'photo-1575202332411-b01fe9ace7a8', false, true, 7, true, 'photo-1575202332411-b01fe9ace7a8');

insert into public.product_images (product_id, image_url, is_primary, sort_order)
select id, main_image, true, 0 from public.products;

insert into public.product_colors (product_id, color_name, color_name_ar, color_name_fr, color_code, available_quantity)
values
  ('a0000000-0000-4000-8000-000000000001', 'brown', 'بني', 'Marron', '#7a4a2b', 8),
  ('a0000000-0000-4000-8000-000000000001', 'black', 'أسود', 'Noir', '#1b1816', 6),
  ('a0000000-0000-4000-8000-000000000001', 'beige', 'بيج', 'Beige', '#cbb394', 4),
  ('a0000000-0000-4000-8000-000000000002', 'red', 'أحمر', 'Rouge', '#8e2b2b', 7),
  ('a0000000-0000-4000-8000-000000000002', 'black', 'أسود', 'Noir', '#1b1816', 5),
  ('a0000000-0000-4000-8000-000000000003', 'black', 'أسود', 'Noir', '#1b1816', 6),
  ('a0000000-0000-4000-8000-000000000003', 'brown', 'بني', 'Marron', '#7a4a2b', 4),
  ('a0000000-0000-4000-8000-000000000004', 'white', 'أبيض', 'Blanc', '#f4f1ea', 10),
  ('a0000000-0000-4000-8000-000000000004', 'beige', 'بيج', 'Beige', '#cbb394', 10),
  ('a0000000-0000-4000-8000-000000000005', 'brown', 'بني', 'Marron', '#7a4a2b', 8),
  ('a0000000-0000-4000-8000-000000000005', 'beige', 'بيج', 'Beige', '#cbb394', 6),
  ('a0000000-0000-4000-8000-000000000006', 'grey', 'رمادي', 'Gris', '#8b8885', 5),
  ('a0000000-0000-4000-8000-000000000006', 'black', 'أسود', 'Noir', '#1b1816', 4),
  ('a0000000-0000-4000-8000-000000000007', 'pink', 'وردي', 'Rose', '#d9a7a3', 9),
  ('a0000000-0000-4000-8000-000000000007', 'white', 'أبيض', 'Blanc', '#f4f1ea', 7),
  ('a0000000-0000-4000-8000-000000000008', 'brown', 'بني', 'Marron', '#7a4a2b', 6),
  ('a0000000-0000-4000-8000-000000000008', 'black', 'أسود', 'Noir', '#1b1816', 5),
  ('a0000000-0000-4000-8000-000000000009', 'brown', 'بني', 'Marron', '#7a4a2b', 4),
  ('a0000000-0000-4000-8000-000000000009', 'beige', 'بيج', 'Beige', '#cbb394', 4),
  ('a0000000-0000-4000-8000-00000000000a', 'grey', 'رمادي', 'Gris', '#8b8885', 3),
  ('a0000000-0000-4000-8000-00000000000a', 'black', 'أسود', 'Noir', '#1b1816', 4);
