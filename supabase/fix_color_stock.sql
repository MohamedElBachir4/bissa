-- Sync color stock with product stock when color qty was left at 0.
update public.product_colors pc
set available_quantity = p.stock_quantity
from public.products p
where pc.product_id = p.id
  and pc.available_quantity <= 0
  and p.stock_quantity > 0;
