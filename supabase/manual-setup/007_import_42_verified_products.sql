-- Generated from src/shop/seed.json by scripts/generate-manual-seed-sql.js.

-- 42 verified seed products only; CSV-only candidates are not included.

-- Inserts use DO NOTHING so existing product or image edits are never replaced.

begin;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 3,'portable-rechargeable-blender-380-ml-3','electronics','Portable Rechargeable Blender (380 ml)','مخلوط‌کن شارژی قابل‌حمل (۳۸۰ میلی‌لیتر)','Available in four colours: green, pink, blue, and purple.','در چهار رنگ سبز، صورتی، آبی و بنفش موجود است.','Available in four colours: green, pink, blue, and purple.','در چهار رنگ سبز، صورتی، آبی و بنفش موجود است.',400,'AFN',null,'Special price',null,1,'[]'::jsonb,'special',false,'draft',3,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='electronics')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-3/1-3.png','/images/products/catalog/images/3.png','5b38f371d56532f653bfbb0dada4e3eca9df4784a57f4fdffc73cd74ae420a00','Portable Rechargeable Blender (380 ml)',0,true,'pending'
from public.faqiri_products p where p.legacy_id=3
on conflict (storage_path) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-3/2-Colorful_20Portable_20Blenders_20with_20Fresh_20Fruit.png','/images/products/brand/Colorful%20Portable%20Blenders%20with%20Fresh%20Fruit.png','5b38f371d56532f653bfbb0dada4e3eca9df4784a57f4fdffc73cd74ae420a00','Portable Rechargeable Blender (380 ml)',1,false,'pending'
from public.faqiri_products p where p.legacy_id=3
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 4,'portable-rechargeable-juicer-hp-9-4','electronics','Portable Rechargeable Juicer (HP-9)','آبمیوه‌گیری شارژی قابل‌حمل (مدل HP-9)','600 ml capacity, 10 blades, a 3,000 mAh battery, and a digital display.','ظرفیت ۶۰۰ میلی‌لیتر، ۱۰ تیغه، باتری ۳۰۰۰ میلی‌آمپرساعتی و نمایشگر دیجیتال.','600 ml capacity, 10 blades, a 3,000 mAh battery, and a digital display.','ظرفیت ۶۰۰ میلی‌لیتر، ۱۰ تیغه، باتری ۳۰۰۰ میلی‌آمپرساعتی و نمایشگر دیجیتال.',750,'AFN',null,'Special price',null,1,'[]'::jsonb,'special',false,'draft',4,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='electronics')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-4/1-4.png','/images/products/catalog/images/4.png','cc15f53a6cc8e8675cfe18555619f9e676e567eb72bd7d72992b8a5f7f53fed1','Portable Rechargeable Juicer (HP-9)',0,true,'pending'
from public.faqiri_products p where p.legacy_id=4
on conflict (storage_path) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-4/2-Magic_20Ice-Crushing_20Juicer_20Display.png','/images/products/brand/Magic%20Ice-Crushing%20Juicer%20Display.png','cc15f53a6cc8e8675cfe18555619f9e676e567eb72bd7d72992b8a5f7f53fed1','Portable Rechargeable Juicer (HP-9)',1,false,'pending'
from public.faqiri_products p where p.legacy_id=4
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 5,'multi-function-electric-blender-5','electronics','Multi-function Electric Blender','مخلوط‌کن برقی چندکاره','600 ml capacity, 10 blades, and a digital display.','ظرفیت ۶۰۰ میلی‌لیتر، ۱۰ تیغه و نمایشگر دیجیتال.','600 ml capacity, 10 blades, and a digital display.','ظرفیت ۶۰۰ میلی‌لیتر، ۱۰ تیغه و نمایشگر دیجیتال.',900,'AFN',null,'Single-unit price',null,1,'[]'::jsonb,'',false,'draft',5,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='electronics')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-5/1-Bright_20Mango_20Kitchen_20Blender_20Display.png','/images/products/brand/Bright%20Mango%20Kitchen%20Blender%20Display.png','c7d76ed279a939911547034c052ef29e8fca928795119d21ca06d9ea6a305b0d','Multi-function Electric Blender',0,true,'pending'
from public.faqiri_products p where p.legacy_id=5
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 6,'rechargeable-citrus-juicer-6','electronics','Rechargeable Citrus Juicer','آب‌مرکبات‌گیری شارژی','USB rechargeable with one-button operation.','با USB شارژ می‌شود و با یک دکمه کار می‌کند.','USB rechargeable with one-button operation.','با USB شارژ می‌شود و با یک دکمه کار می‌کند.',550,'AFN',null,'Wholesale price',null,1,'[]'::jsonb,'',false,'draft',6,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='electronics')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-6/1-6.jpg','/images/products/catalog/images/6.jpg','7d92894a4ee26896a3258c0079fcf6af9ead4a80645684ea505c6d6e02cae9f7','Rechargeable Citrus Juicer',0,true,'pending'
from public.faqiri_products p where p.legacy_id=6
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 8,'ptc-desktop-electric-heater-wth-n2013-8','electronics','PTC Desktop Electric Heater (WTH-N2013)','بخاری برقی رومیزی PTC (مدل WTH-N2013)','2000 W power, a desktop design, and adjustable heat settings.','توان ۲۰۰۰ وات، طراحی رومیزی و قابلیت تنظیم حرارت.','2000 W power, a desktop design, and adjustable heat settings.','توان ۲۰۰۰ وات، طراحی رومیزی و قابلیت تنظیم حرارت.',1800,'AFN',null,'Fixed price',null,1,'[]'::jsonb,'',false,'draft',8,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='electronics')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-8/1-8.JPG','/images/products/catalog/images/8.JPG','a00f38c995be9301389451a9f1a9f582296c63c39a0b345c31799b4ce6b4a7aa','PTC Desktop Electric Heater (WTH-N2013)',0,true,'pending'
from public.faqiri_products p where p.legacy_id=8
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 9,'westinghouse-fan-electric-heater-wth-n2036-9','electronics','Westinghouse Fan Electric Heater (WTH-N2036)','بخاری برقی فن‌دار وستینگهاوس (مدل WTH-N2036)','2000 W power, a freestanding design, and a compact footprint.','توان ۲۰۰۰ وات، طراحی ایستاده و کم‌جا.','2000 W power, a freestanding design, and a compact footprint.','توان ۲۰۰۰ وات، طراحی ایستاده و کم‌جا.',1800,'AFN',null,'Single-unit price',null,1,'[]'::jsonb,'',false,'draft',9,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='electronics')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-9/1-9.jpg','/images/products/catalog/images/9.jpg','e911de689f96dec18af0b720fe5a2445d1c1af788de2a1c5b7e8c2ca18fec5bc','Westinghouse Fan Electric Heater (WTH-N2036)',0,true,'pending'
from public.faqiri_products p where p.legacy_id=9
on conflict (storage_path) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-9/2-Westinghouse_20Portable_20Heater_20Fan_20on_20Wooden_20Table.png','/images/products/brand/Westinghouse%20Portable%20Heater%20Fan%20on%20Wooden%20Table.png','e594a4f006d863294bf2e1f00cd07effbde417a9c235fcdc06d3f06127ad77cf','Westinghouse Fan Electric Heater (WTH-N2036)',1,false,'pending'
from public.faqiri_products p where p.legacy_id=9
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 10,'westinghouse-ptc-electric-heater-wth-p13-10','electronics','Westinghouse PTC Electric Heater (WTH-P13)','بخاری برقی PTC وستینگهاوس (مدل WTH-P13)','1500 W power with a PTC heating system.','توان ۱۵۰۰ وات با سیستم گرمایشی PTC.','1500 W power with a PTC heating system.','توان ۱۵۰۰ وات با سیستم گرمایشی PTC.',1200,'AFN',null,'Single-unit price',null,1,'[]'::jsonb,'',false,'draft',10,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='electronics')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-10/1-10.JPG','/images/products/catalog/images/10.JPG','bcddd0b9d9f2895485c83af21dcb65903d94ccc3af46d4bc01247f84d0dc448e','Westinghouse PTC Electric Heater (WTH-P13)',0,true,'pending'
from public.faqiri_products p where p.legacy_id=10
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 12,'westinghouse-portable-electric-heater-wth-n2015-12','electronics','Westinghouse Portable Electric Heater (WTH-N2015)','بخاری برقی قابل‌حمل وستینگهاوس (مدل WTH-N2015)','2200 W power and a convenient carry handle.','توان ۲۲۰۰ وات و دستهٔ مناسب برای حمل.','2200 W power and a convenient carry handle.','توان ۲۲۰۰ وات و دستهٔ مناسب برای حمل.',950,'AFN',null,'Single-unit price',null,1,'[]'::jsonb,'',false,'draft',12,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='electronics')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-12/1-12.png','/images/products/catalog/images/12.png','e594a4f006d863294bf2e1f00cd07effbde417a9c235fcdc06d3f06127ad77cf','Westinghouse Portable Electric Heater (WTH-N2015)',0,true,'pending'
from public.faqiri_products p where p.legacy_id=12
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 13,'digital-standing-electric-heater-ynd-2000r-13','electronics','Digital Standing Electric Heater (YND-2000R)','بخاری برقی دیجیتال پایه‌دار (مدل YND-2000R)','2000 W power, remote control, a timer, and 90° oscillation.','توان ۲۰۰۰ وات، کنترل از راه دور، تایمر و چرخش ۹۰ درجه.','2000 W power, remote control, a timer, and 90° oscillation.','توان ۲۰۰۰ وات، کنترل از راه دور، تایمر و چرخش ۹۰ درجه.',1900,'AFN',null,'Fixed price',null,1,'[]'::jsonb,'',false,'draft',13,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='electronics')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-13/1-13.png','/images/products/catalog/images/13.png','7190d035f0d6be14ced00654892b15dc3623082d9cc4ff588f18dfd49566467a','Digital Standing Electric Heater (YND-2000R)',0,true,'pending'
from public.faqiri_products p where p.legacy_id=13
on conflict (storage_path) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-13/2-Modern_20Electric_20Heater_20in_20Cozy_20Living_20Room.png','/images/products/brand/Modern%20Electric%20Heater%20in%20Cozy%20Living%20Room.png','7190d035f0d6be14ced00654892b15dc3623082d9cc4ff588f18dfd49566467a','Digital Standing Electric Heater (YND-2000R)',1,false,'pending'
from public.faqiri_products p where p.legacy_id=13
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 14,'rechargeable-lint-remover-14','electronics','Rechargeable Lint Remover','پرزگیر شارژی لباس','USB rechargeable, lightweight, and compact.','با USB شارژ می‌شود؛ سبک و جمع‌وجور است.','USB rechargeable, lightweight, and compact.','با USB شارژ می‌شود؛ سبک و جمع‌وجور است.',400,'AFN',null,'Single 400 | 2 for 700 AFN',null,1,'[{"qty":2,"price":700}]'::jsonb,'',false,'draft',14,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='electronics')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-14/1-14.JPG','/images/products/catalog/images/14.JPG','b846417171c1356e4a3c3892a375395813bd50a7a6415c2e4aab5a387a550c0e','Rechargeable Lint Remover',0,true,'pending'
from public.faqiri_products p where p.legacy_id=14
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 15,'stainless-steel-electric-kettle-2-l-15','electronics','Stainless Steel Electric Kettle 2 L','کتری برقی استیل ۲ لیتری','2 L capacity, a detachable base, and automatic shut-off.','ظرفیت ۲ لیتر، پایهٔ جداشونده و خاموشی خودکار.','2 L capacity, a detachable base, and automatic shut-off.','ظرفیت ۲ لیتر، پایهٔ جداشونده و خاموشی خودکار.',450,'AFN',null,'Each 450 | 2 for 900 AFN',null,1,'[{"qty":2,"price":900}]'::jsonb,'',false,'draft',15,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='electronics')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-15/1-15.jpg','/images/products/catalog/images/15.jpg','e6002359ad3b81e0e392e8543e55c513d2e8f54a50a4252326f10814756660d8','Stainless Steel Electric Kettle 2 L',0,true,'pending'
from public.faqiri_products p where p.legacy_id=15
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 16,'electric-mattress-pad-single-16','electronics','Electric Mattress Pad (Single)','تشکچهٔ برقی یک‌نفره','Provides heat and is suitable for use in the bedroom.','گرمادهی مناسب برای استفاده در اتاق خواب.','Provides heat and is suitable for use in the bedroom.','گرمادهی مناسب برای استفاده در اتاق خواب.',550,'AFN',null,'Wholesale price',null,1,'[]'::jsonb,'',false,'draft',16,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='electronics')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-16/1-WhatsApp_20Image_202026-12-10_20at_201.46.58_20PM.jpeg','/images/products/brand/WhatsApp%20Image%202026-12-10%20at%201.46.58%20PM.jpeg','431600751a85e2873c59725f4172e9d4d916393a8873236ee0d1ed973cf67a33','Electric Mattress Pad (Single)',0,true,'pending'
from public.faqiri_products p where p.legacy_id=16
on conflict (storage_path) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-16/2-WhatsApp_20mage_202026-12-10_20at_2011.46.59_20PM.jpeg','/images/products/brand/WhatsApp%20mage%202026-12-10%20at%2011.46.59%20PM.jpeg','adbdef0b299c948dfee3d81e5ea6eef18660732f19ef7135da34e39f0432320b','Electric Mattress Pad (Single)',1,false,'pending'
from public.faqiri_products p where p.legacy_id=16
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 17,'electric-mattress-pad-double-17','electronics','Electric Mattress Pad (Double)','تشکچهٔ برقی دونفره','Provides heat and is suitable for use in the bedroom.','گرمادهی مناسب برای استفاده در اتاق خواب.','Provides heat and is suitable for use in the bedroom.','گرمادهی مناسب برای استفاده در اتاق خواب.',650,'AFN',null,'Wholesale price',null,1,'[]'::jsonb,'',false,'draft',17,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='electronics')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-17/1-WhatsApp_20Image_202026-12-10_20at_201.46.59_20PM.jpeg','/images/products/brand/WhatsApp%20Image%202026-12-10%20at%201.46.59%20PM.jpeg','e6415259f0ea6a318f01f8ddcdfa1a8664aed9aeae7e6bb5722b4c5a4651ac50','Electric Mattress Pad (Double)',0,true,'pending'
from public.faqiri_products p where p.legacy_id=17
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 18,'professional-medical-sports-knee-support-18','care','Professional Medical & Sports Knee Support','زانوبند طبی ورزشی حرفه‌ای','3D knitted fabric with an adjustable hook-and-loop strap.','پارچهٔ کشباف سه‌بعدی با بند چسبی قابل تنظیم.','3D knitted fabric with an adjustable hook-and-loop strap.','پارچهٔ کشباف سه‌بعدی با بند چسبی قابل تنظیم.',300,'AFN',null,'300 AFN per pair',null,1,'[]'::jsonb,'',false,'draft',18,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='care')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-18/1-18.jpg','/images/products/catalog/images/18.jpg','33361f4e6b815634f2a4c7f0d432be5edb68fa63c26ff8dc0b24afc24dc36b6a','Professional Medical & Sports Knee Support',0,true,'pending'
from public.faqiri_products p where p.legacy_id=18
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 19,'slimming-belt-hot-shapers-hot-belt-power-19','care','Slimming Belt (Hot Shapers - Hot Belt Power)','کمربند لاغری Hot Shapers (Hot Belt Power)','Made with Neotex fabric; suitable for body weights from 50 to 90 kg.','ساخته‌شده از پارچهٔ Neotex؛ مناسب برای وزن ۵۰ تا ۹۰ کیلوگرم.','Made with Neotex fabric; suitable for body weights from 50 to 90 kg.','ساخته‌شده از پارچهٔ Neotex؛ مناسب برای وزن ۵۰ تا ۹۰ کیلوگرم.',350,'AFN',null,'Fixed price',null,1,'[]'::jsonb,'',false,'draft',19,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='care')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-19/1-19.jpg','/images/products/catalog/images/19.jpg','0f6f0458b980a2667eaba7cf6dc4bcfbdb0377a820a0fa8cef87e8e2e5a47b70','Slimming Belt (Hot Shapers - Hot Belt Power)',0,true,'pending'
from public.faqiri_products p where p.legacy_id=19
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 20,'electric-heating-pouch-20','care','Electric Heating Pouch','کیسهٔ گرم‌کن برقی','Soft and plush, with low power consumption.','نرم و مخملی، با مصرف برق کم.','Soft and plush, with low power consumption.','نرم و مخملی، با مصرف برق کم.',300,'AFN',null,'Single-unit price',null,1,'[]'::jsonb,'',false,'draft',20,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='care')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-20/1-20.jpg','/images/products/catalog/images/20.jpg','3fae0ed65700ee712285e1f469e3ba4b2ee5d3c70ccabe215625a9d710214da5','Electric Heating Pouch',0,true,'pending'
from public.faqiri_products p where p.legacy_id=20
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 21,'manual-breast-pump-for-mothers-21','care','Manual Breast Pump for Mothers','شیردوش دستی مادران','Includes a milk-collection bottle; lightweight and portable.','دارای شیشهٔ جمع‌آوری شیر؛ سبک و قابل حمل.','Includes a milk-collection bottle; lightweight and portable.','دارای شیشهٔ جمع‌آوری شیر؛ سبک و قابل حمل.',400,'AFN',null,'Single-unit price',null,1,'[]'::jsonb,'',false,'draft',21,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='care')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-21/1-21.jpg','/images/products/catalog/images/21.jpg','2ab4c06c3d51970f6ab76162b60a203f44e9fbd0a0c3df7c1b262b38b403e549','Manual Breast Pump for Mothers',0,true,'pending'
from public.faqiri_products p where p.legacy_id=21
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 22,'portable-nebulizer-rechargeable-22','care','Portable Nebulizer (Rechargeable)','نبولایزر شارژی قابل‌حمل','For children and adults. USB rechargeable and quiet during operation.','مناسب کودکان و بزرگسالان؛ با USB شارژ می‌شود و کم‌صدا است.','For children and adults. USB rechargeable and quiet during operation.','مناسب کودکان و بزرگسالان؛ با USB شارژ می‌شود و کم‌صدا است.',400,'AFN',null,'Single-unit price',null,1,'[]'::jsonb,'',false,'draft',22,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='care')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-22/1-22.jpg','/images/products/catalog/images/22.jpg','610c3b1eeb34772be28b259b9d45af06230ee3a36663488d7d1da2675d4c8469','Portable Nebulizer (Rechargeable)',0,true,'pending'
from public.faqiri_products p where p.legacy_id=22
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 23,'fat-burning-slimming-belt-latbaz-23','care','Fat-Burning Slimming Belt (Latbaz)','کمربند لاغری چربی‌سوز Latbaz','Suitable for workouts and everyday activities.','مناسب برای تمرین و فعالیت‌های روزمره.','Suitable for workouts and everyday activities.','مناسب برای تمرین و فعالیت‌های روزمره.',400,'AFN',null,'Wholesale price',null,1,'[]'::jsonb,'',false,'draft',23,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='care')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-23/1-23.jpg','/images/products/catalog/images/23.jpg','ec4cbe7bf5513cc7599b64ebfb5b0e9bd732c38a8643c4bc9ef1fe04afb4fd08','Fat-Burning Slimming Belt (Latbaz)',0,true,'pending'
from public.faqiri_products p where p.legacy_id=23
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 24,'medical-bunion-corrector-original-graduated-24','care','Medical Bunion Corrector (Original, Graduated)','اصلاح‌کنندهٔ طبی انحراف شست پا (اصل، درجه‌بندی‌شده)','Soft and lightweight; helps align the big toe.','نرم و سبک؛ به تنظیم راستای شست پا کمک می‌کند.','Soft and lightweight; helps align the big toe.','نرم و سبک؛ به تنظیم راستای شست پا کمک می‌کند.',500,'AFN',null,'Wholesale price',null,1,'[]'::jsonb,'',false,'draft',24,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='care')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-24/1-24.jpg','/images/products/catalog/images/24.jpg','4bf5a4bc2f0defc9b9f16aa78917374f0137e2b3def2e5020290781024265d04','Medical Bunion Corrector (Original, Graduated)',0,true,'pending'
from public.faqiri_products p where p.legacy_id=24
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 25,'heated-knee-massager-with-digital-display-25','care','Heated Knee Massager with Digital Display','زانوبند ماساژور گرمایشی با نمایشگر دیجیتال','Features adjustable heat, a massager, and a digital display.','دارای حرارت قابل تنظیم، ماساژور و نمایشگر دیجیتال.','Features adjustable heat, a massager, and a digital display.','دارای حرارت قابل تنظیم، ماساژور و نمایشگر دیجیتال.',600,'AFN',null,'Wholesale price',null,1,'[]'::jsonb,'',false,'draft',25,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='care')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-25/1-25.jpg','/images/products/catalog/images/25.jpg','ca93cc8283a9d3b703abb5a8f408b023208559e48549a3673503729e97bbd21b','Heated Knee Massager with Digital Display',0,true,'pending'
from public.faqiri_products p where p.legacy_id=25
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 26,'modern-stylish-desk-decor-26','decor','Modern Stylish Desk Decor','دکوری رومیزی مدرن و شیک','Connects to a power bank via USB Type-C and comes in various designs.','از طریق USB Type-C به پاوربانک وصل می‌شود و در طرح‌های گوناگون عرضه شده است.','Connects to a power bank via USB Type-C and comes in various designs.','از طریق USB Type-C به پاوربانک وصل می‌شود و در طرح‌های گوناگون عرضه شده است.',290,'AFN',null,'Wholesale price',null,1,'[]'::jsonb,'',false,'draft',26,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='decor')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-26/1-26.png','/images/products/catalog/images/26.png','47ed431c1fc3b3681f396b38573aa6185d1eb271c17f42847aba15062ad416b9','Modern Stylish Desk Decor',0,true,'pending'
from public.faqiri_products p where p.legacy_id=26
on conflict (storage_path) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-26/2-WhatsApp_20Image_202026-12-10_20at_2011.46.56_20PM.jpeg','/images/products/brand/WhatsApp%20Image%202026-12-10%20at%2011.46.56%20PM.jpeg','1837bc532f1daafff350da2d97c7faece77a3af16f1a1465491ded8a14ad2140','Modern Stylish Desk Decor',1,false,'pending'
from public.faqiri_products p where p.legacy_id=26
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 27,'fancy-bunny-night-light-27','decor','Fancy Bunny Night Light','چراغ خواب خرگوشی فانتزی','Emits a soft light and is suitable for bedrooms or as a gift.','نور ملایمی دارد و برای اتاق خواب یا هدیه مناسب است.','Emits a soft light and is suitable for bedrooms or as a gift.','نور ملایمی دارد و برای اتاق خواب یا هدیه مناسب است.',450,'AFN',null,'Single-unit price',null,1,'[]'::jsonb,'',false,'draft',27,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='decor')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-27/1-27.JPG','/images/products/catalog/images/27.JPG','efacc4b00a0f9a004de7e56029123d496c2ba3b88b326e0367e9b2820c3bc64b','Fancy Bunny Night Light',0,true,'pending'
from public.faqiri_products p where p.legacy_id=27
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 28,'star-crystal-table-lamp-28','decor','Star Crystal Table Lamp','چراغ رومیزی کریستالی ستاره‌ای','Colourful lights with touch control.','دارای نورهای رنگی و کنترل لمسی.','Colourful lights with touch control.','دارای نورهای رنگی و کنترل لمسی.',390,'AFN',null,'Wholesale price',null,1,'[]'::jsonb,'',false,'draft',28,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='decor')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-28/1-28.jpg','/images/products/catalog/images/28.jpg','50963964768d0c8fc24ee4df86628ff8db8f89c5da29c8bec918bbef61c7594a','Star Crystal Table Lamp',0,true,'pending'
from public.faqiri_products p where p.legacy_id=28
on conflict (storage_path) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-28/2-Glowing_20Crystal_20Spheres_20on_20Wooden_20Bases.png','/images/products/brand/Glowing%20Crystal%20Spheres%20on%20Wooden%20Bases.png','47ed431c1fc3b3681f396b38573aa6185d1eb271c17f42847aba15062ad416b9','Star Crystal Table Lamp',1,false,'pending'
from public.faqiri_products p where p.legacy_id=28
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 29,'smart-rgb-cool-mist-diffuser-29','decor','Smart RGB Cool Mist Diffuser','دستگاه بخور سرد هوشمند RGB','Features RGB lighting, sound and music response, and aroma-diffuser functionality.','دارای نورپردازی RGB، واکنش به صدا و موسیقی و قابلیت پخش رایحه.','Features RGB lighting, sound and music response, and aroma-diffuser functionality.','دارای نورپردازی RGB، واکنش به صدا و موسیقی و قابلیت پخش رایحه.',650,'AFN',null,'Single-unit price',null,1,'[]'::jsonb,'',false,'draft',29,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='decor')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-29/1-29.png','/images/products/catalog/images/29.png','38f7be89d602a722e86b67b8701db4bcc5ff746d2e72a851b5b8704b5609fae9','Smart RGB Cool Mist Diffuser',0,true,'pending'
from public.faqiri_products p where p.legacy_id=29
on conflict (storage_path) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-29/2-Rainbow_20Mist_20Diffuser_20with_20Bunny_20Accent.png','/images/products/brand/Rainbow%20Mist%20Diffuser%20with%20Bunny%20Accent.png','38f7be89d602a722e86b67b8701db4bcc5ff746d2e72a851b5b8704b5609fae9','Smart RGB Cool Mist Diffuser',1,false,'pending'
from public.faqiri_products p where p.legacy_id=29
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 30,'golden-led-curtain-lights-3x3-m-30','decor','Golden LED Curtain Lights (3x3 m)','ریسهٔ پرده‌ای LED طلایی (۳×۳ متر)','3 × 3 m curtain lights with 10 LED strands and multiple lighting modes.','چراغ پرده‌ای ۳×۳ متر با ۱۰ رشتهٔ LED و چند حالت نورپردازی.','3 × 3 m curtain lights with 10 LED strands and multiple lighting modes.','چراغ پرده‌ای ۳×۳ متر با ۱۰ رشتهٔ LED و چند حالت نورپردازی.',400,'AFN',null,'Single-unit price',null,1,'[]'::jsonb,'',false,'draft',30,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='decor')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-30/1-30.jpg','/images/products/catalog/images/30.jpg','d2cf50f66e58879eb318f567e27b191e019fe032f8220a416d06a019d281fdaf','Golden LED Curtain Lights (3x3 m)',0,true,'pending'
from public.faqiri_products p where p.legacy_id=30
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 31,'rotating-galaxy-moon-star-night-light-31','decor','Rotating Galaxy Moon & Star Night Light','چراغ خواب چرخشی کهکشانی با طرح ماه و ستاره','Available in pink, blue, and purple. Operates via USB or batteries.','در رنگ‌های صورتی، آبی و بنفش موجود است و با USB یا باتری کار می‌کند.','Available in pink, blue, and purple. Operates via USB or batteries.','در رنگ‌های صورتی، آبی و بنفش موجود است و با USB یا باتری کار می‌کند.',450,'AFN',null,'Wholesale price',null,1,'[]'::jsonb,'',false,'draft',31,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='decor')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-31/1-31.png','/images/products/catalog/images/31.png','daa9316f4e12a0408d262a74f50e2827db7fab91b240c682fe42c33ca055dd1d','Rotating Galaxy Moon & Star Night Light',0,true,'pending'
from public.faqiri_products p where p.legacy_id=31
on conflict (storage_path) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-31/2-Colorful_20Galaxy_20Star_20Projector_20Lamp.png','/images/products/brand/Colorful%20Galaxy%20Star%20Projector%20Lamp.png','daa9316f4e12a0408d262a74f50e2827db7fab91b240c682fe42c33ca055dd1d','Rotating Galaxy Moon & Star Night Light',1,false,'pending'
from public.faqiri_products p where p.legacy_id=31
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 32,'decorative-led-tabletop-fountain-with-stones-32','decor','Decorative LED Tabletop Fountain with Stones','آبنمای رومیزی دکوری با چراغ‌های LED و سنگ‌های تزئینی','Features four LED lights and runs on two AA batteries.','دارای چهار چراغ LED و قابل استفاده با دو باتری قلمی AA.','Features four LED lights and runs on two AA batteries.','دارای چهار چراغ LED و قابل استفاده با دو باتری قلمی AA.',600,'AFN',null,'Wholesale price',null,1,'[]'::jsonb,'',false,'draft',32,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='decor')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-32/1-32.jpg','/images/products/catalog/images/32.jpg','81ca627641ddc2bae1d8ea269a904663b51e33eddd38af31b9d180bc329e18b5','Decorative LED Tabletop Fountain with Stones',0,true,'pending'
from public.faqiri_products p where p.legacy_id=32
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 33,'hanging-teapot-decorative-fountain-33','decor','Hanging Teapot Decorative Fountain','آبنمای دکوری آویز با طرح قوری','Features four LED lights, 12 decorative stones, a quiet pump, and USB or battery power.','دارای چهار چراغ LED، ۱۲ سنگ تزئینی و پمپ کم‌صدا؛ با USB یا باتری کار می‌کند.','Features four LED lights, 12 decorative stones, a quiet pump, and USB or battery power.','دارای چهار چراغ LED، ۱۲ سنگ تزئینی و پمپ کم‌صدا؛ با USB یا باتری کار می‌کند.',590,'AFN',null,'Wholesale price',null,1,'[]'::jsonb,'',false,'draft',33,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='decor')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-33/1-33.jpg','/images/products/catalog/images/33.jpg','ec3670d8d29c6e79ad71d446e9a781924bef52ae80f95cb51ee24610f27db4fb','Hanging Teapot Decorative Fountain',0,true,'pending'
from public.faqiri_products p where p.legacy_id=33
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 34,'modern-decorative-fireplace-3d-flame-34','decor','Modern Decorative Fireplace (3D Flame)','شومینهٔ دکوری مدرن با شعلهٔ سه‌بعدی','Features adjustable coloured lighting.','دارای نورپردازی رنگی قابل تنظیم.','Features adjustable coloured lighting.','دارای نورپردازی رنگی قابل تنظیم.',700,'AFN',null,'Wholesale price',null,1,'[]'::jsonb,'',false,'draft',34,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='decor')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-34/1-34.jpg','/images/products/catalog/images/34.jpg','10c316591f2468888d0f54f67d0ef6aeabd51c5070fc3f2da335da5d0245be7e','Modern Decorative Fireplace (3D Flame)',0,true,'pending'
from public.faqiri_products p where p.legacy_id=34
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 35,'simisi-men-s-perfumed-soap-35','beauty','SIMISI Men''s Perfumed Soap','صابون عطری مردانهٔ SIMISI','The fragrance lasts for 7 to 8 hours.','رایحهٔ آن ۷ تا ۸ ساعت ماندگاری دارد.','The fragrance lasts for 7 to 8 hours.','رایحهٔ آن ۷ تا ۸ ساعت ماندگاری دارد.',90,'AFN',null,'90 AFN each (sold from 3 pieces)',null,3,'[]'::jsonb,'',false,'draft',35,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='beauty')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-35/1-35.jpeg','/images/products/catalog/images/35.jpeg','0c2cd5906f137b91861822e059a6e6a017ff54202498ad3a2736c9360c01a4a0','SIMISI Men''s Perfumed Soap',0,true,'pending'
from public.faqiri_products p where p.legacy_id=35
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 36,'14-day-hair-root-shampoo-36','beauty','14-Day Hair Root Shampoo','شامپوی تقویت ریشهٔ مو ۱۴ روزه','Herbal formula designed to help strengthen hair roots.','فرمول گیاهی برای کمک به تقویت ریشهٔ مو.','Herbal formula designed to help strengthen hair roots.','فرمول گیاهی برای کمک به تقویت ریشهٔ مو.',110,'AFN',null,'110 AFN each (sold from 5 pieces)',null,5,'[]'::jsonb,'',false,'draft',36,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='beauty')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-36/1-36.JPG','/images/products/catalog/images/36.JPG','01e14b03951f7d3a9eed0081746a2d9f8865114a340c72b3555ace100d34ebb4','14-Day Hair Root Shampoo',0,true,'pending'
from public.faqiri_products p where p.legacy_id=36
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 37,'peach-face-wash-foam-one-spring-37','beauty','Peach Face Wash Foam (One Spring)','فوم شست‌وشوی صورت با عصارهٔ هلو (One Spring)','168 ml, with peach extract.','حجم ۱۶۸ میلی‌لیتر، حاوی عصارهٔ هلو.','168 ml, with peach extract.','حجم ۱۶۸ میلی‌لیتر، حاوی عصارهٔ هلو.',190,'AFN',null,'190 AFN each (sold from 2 pieces)',null,2,'[]'::jsonb,'',false,'draft',37,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='beauty')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-37/1-37.jpg','/images/products/catalog/images/37.jpg','05054cd28f0266e71f1d1c73eb52ee3133df296700cfe3815e441d671b631f3a','Peach Face Wash Foam (One Spring)',0,true,'pending'
from public.faqiri_products p where p.legacy_id=37
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 38,'retinol-eye-cream-silkdermis-38','beauty','Retinol Eye Cream (SILKDERMIS)','کرم دور چشم رتینول (SILKDERMIS)','20 g, with a QR code for authenticity verification.','حجم ۲۰ گرام، همراه با کد QR برای بررسی اصالت.','20 g, with a QR code for authenticity verification.','حجم ۲۰ گرام، همراه با کد QR برای بررسی اصالت.',180,'AFN',null,'180 AFN each (sold from 2 pieces)',null,2,'[]'::jsonb,'',false,'draft',38,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='beauty')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-38/1-38.jpeg','/images/products/catalog/images/38.jpeg','fd3b451d19d136f0dc7f602a3ea1355eb8e03ff1d2b9780a83988399f877e24c','Retinol Eye Cream (SILKDERMIS)',0,true,'pending'
from public.faqiri_products p where p.legacy_id=38
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 40,'ginger-shampoo-ebug-500-ml-40','beauty','Ginger Shampoo (EBUG, 500 ml)','شامپوی زنجبیل (EBUG، ۵۰۰ میلی‌لیتر)','Contains natural ginger extract and is marketed to help reduce hair loss.','حاوی عصارهٔ طبیعی زنجبیل و با ادعای کمک به کاهش ریزش مو.','Contains natural ginger extract and is marketed to help reduce hair loss.','حاوی عصارهٔ طبیعی زنجبیل و با ادعای کمک به کاهش ریزش مو.',300,'AFN',null,'300 AFN each (discount for 2 pieces)',null,1,'[]'::jsonb,'',false,'draft',40,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='beauty')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-40/1-40.jpg','/images/products/catalog/images/40.jpg','cd9c863b70653aed4c5d8ece737f4ed340b430c420b3753e74e635c37513216c','Ginger Shampoo (EBUG, 500 ml)',0,true,'pending'
from public.faqiri_products p where p.legacy_id=40
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 41,'youth-hydration-skin-ampoules-60-pack-41','beauty','Youth & Hydration Skin Ampoules (60-pack)','آمپول‌های پوستی جوان‌ساز و آبرسان (بستهٔ ۶۰ عددی)','A pack of 60 night-serum ampoules.','بستهٔ ۶۰ عددی آمپول سرم شب.','A pack of 60 night-serum ampoules.','بستهٔ ۶۰ عددی آمپول سرم شب.',500,'AFN',null,'Wholesale 500 AFN (bigger discount for more units)',null,1,'[]'::jsonb,'',false,'draft',41,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='beauty')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-41/1-41.jpg','/images/products/catalog/images/41.jpg','c64376c0f8de6bd4dfd41edd26c9104db61e0d2947c50a4155c071ff2aa8c63c','Youth & Hydration Skin Ampoules (60-pack)',0,true,'pending'
from public.faqiri_products p where p.legacy_id=41
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 42,'olive-eye-cream-zozu-42','beauty','Olive Eye Cream (ZOZU)','کرم دور چشم با روغن زیتون (ZOZU)','Contains olive oil and is intended to moisturize the eye area.','حاوی روغن زیتون و مناسب برای آبرسانی پوست دور چشم.','Contains olive oil and is intended to moisturize the eye area.','حاوی روغن زیتون و مناسب برای آبرسانی پوست دور چشم.',200,'AFN',null,'Single 200 | 2 for 350 AFN',null,1,'[{"qty":2,"price":350}]'::jsonb,'',false,'draft',42,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='beauty')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-42/1-42.jpg','/images/products/catalog/images/42.jpg','de28f0fade006aca4c8dfb9d46dba240de655714924147f7191bd4530aa2a136','Olive Eye Cream (ZOZU)',0,true,'pending'
from public.faqiri_products p where p.legacy_id=42
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 43,'kids-doll-style-perfume-spray-43','beauty','Kids Doll-Style Perfume Spray','اسپری عطر کودکانه با طرح عروسکی فانتزی','A fancy doll-style design for children.','با طرح عروسکی و فانتزی، مناسب کودکان.','A fancy doll-style design for children.','با طرح عروسکی و فانتزی، مناسب کودکان.',550,'AFN',null,'Special wholesale discount',null,1,'[]'::jsonb,'',false,'draft',43,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='beauty')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-43/1-43.jpg','/images/products/catalog/images/43.jpg','f65559edb0dec0b3ce59f9c809862d7e000c4e278701a9473558973033588da7','Kids Doll-Style Perfume Spray',0,true,'pending'
from public.faqiri_products p where p.legacy_id=43
on conflict (storage_path) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-43/2-WhatsApp_20Image_202026-12-10_20at_2011.47.01_20PM.jpeg','/images/products/brand/WhatsApp%20Image%202026-12-10%20at%2011.47.01%20PM.jpeg','acd47c97b2ab029112695a8ea2629521ce2640ad2b51a15ef79ff6035e43f6c6','Kids Doll-Style Perfume Spray',1,false,'pending'
from public.faqiri_products p where p.legacy_id=43
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 44,'multi-function-kitchen-grater-with-container-44','home','Multi-function Kitchen Grater with Container','رندهٔ چندکارهٔ آشپزخانه با مخزن','Stainless steel blades with a collection container.','دارای تیغه‌های استیل ضدزنگ و ظرف جمع‌آوری مواد.','Stainless steel blades with a collection container.','دارای تیغه‌های استیل ضدزنگ و ظرف جمع‌آوری مواد.',300,'AFN',null,'Single 300 | 2 for 500 AFN',null,1,'[{"qty":2,"price":500}]'::jsonb,'',false,'draft',44,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='home')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-44/1-44.jpeg','/images/products/catalog/images/44.jpeg','7f449a40017520258ed68670cf9c8da384a5f4d6ed54b2993f587027ca83e0d4','Multi-function Kitchen Grater with Container',0,true,'pending'
from public.faqiri_products p where p.legacy_id=44
on conflict (storage_path) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-44/2-WhatsApp_20Image_202026-12-10_20at_2011.46.54_20PM.jpeg','/images/products/brand/WhatsApp%20Image%202026-12-10%20at%2011.46.54%20PM.jpeg','7f449a40017520258ed68670cf9c8da384a5f4d6ed54b2993f587027ca83e0d4','Multi-function Kitchen Grater with Container',1,false,'pending'
from public.faqiri_products p where p.legacy_id=44
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 45,'single-inflatable-sofa-45','home','Single Inflatable Sofa','مبل بادی یک‌نفره','Measures 85 × 74 cm, supports up to 100 kg, and includes a repair patch.','ابعاد ۸۵×۷۴ سانتی‌متر، تحمل وزن تا ۱۰۰ کیلوگرم، همراه با برچسب ترمیم.','Measures 85 × 74 cm, supports up to 100 kg, and includes a repair patch.','ابعاد ۸۵×۷۴ سانتی‌متر، تحمل وزن تا ۱۰۰ کیلوگرم، همراه با برچسب ترمیم.',800,'AFN',null,'Single 800 | 2 for 1,500 AFN',null,1,'[{"qty":2,"price":1500}]'::jsonb,'',false,'draft',45,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='home')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-45/1-45.jpeg','/images/products/catalog/images/45.jpeg','ff2b5305c700a2f31f3acc8d2d304ac218ff35b2405ccb6c4fe58be9b534a30a','Single Inflatable Sofa',0,true,'pending'
from public.faqiri_products p where p.legacy_id=45
on conflict (storage_path) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-45/2-WhatsApp_20Image_202026-12-10_20at_2011.46.48_20PM.jpeg','/images/products/brand/WhatsApp%20Image%202026-12-10%20at%2011.46.48%20PM.jpeg','ff2b5305c700a2f31f3acc8d2d304ac218ff35b2405ccb6c4fe58be9b534a30a','Single Inflatable Sofa',1,false,'pending'
from public.faqiri_products p where p.legacy_id=45
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 46,'3-tier-corner-shelf-for-bathroom-kitchen-46','home','3-Tier Corner Shelf for Bathroom & Kitchen','شلف کنجی سه‌طبقه برای حمام و آشپزخانه','Water- and moisture-resistant, with easy installation.','در برابر آب و رطوبت مقاوم است و به‌آسانی نصب می‌شود.','Water- and moisture-resistant, with easy installation.','در برابر آب و رطوبت مقاوم است و به‌آسانی نصب می‌شود.',450,'AFN',null,'Wholesale price',null,1,'[]'::jsonb,'',false,'draft',46,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='home')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-46/1-46.png','/images/products/catalog/images/46.png','76a5c078d0dc7c3f3fc933da92a4b9027aea4b66cbdcabb1676f5b2e4087207a','3-Tier Corner Shelf for Bathroom & Kitchen',0,true,'pending'
from public.faqiri_products p where p.legacy_id=46
on conflict (storage_path) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-46/2-Modern_20Shower_20Shelf_20with_20Organized_20Toiletries.png','/images/products/brand/Modern%20Shower%20Shelf%20with%20Organized%20Toiletries.png','76a5c078d0dc7c3f3fc933da92a4b9027aea4b66cbdcabb1676f5b2e4087207a','3-Tier Corner Shelf for Bathroom & Kitchen',1,false,'pending'
from public.faqiri_products p where p.legacy_id=46
on conflict (storage_path) do nothing;

insert into public.faqiri_products(legacy_id,slug,category_id,name_en,name_fa,short_description_en,short_description_fa,description_en,description_fa,price,currency,compare_at_price,price_note_en,price_note_fa,minimum_quantity,package_deals,badge,featured,status,sort_order,source_stock_available,rating,reviews,translation_review_required)
select 47,'atomic-gas-lighter-gun-design-with-clock-47','home','Atomic Gas Lighter, Gun Design (with clock)','فندک گازی طرح تفنگ با شعلهٔ آبی و ساعت','Features a blue flame, a foldable design, and an analogue clock.','دارای شعلهٔ آبی، طراحی تاشو و ساعت آنالوگ.','Features a blue flame, a foldable design, and an analogue clock.','دارای شعلهٔ آبی، طراحی تاشو و ساعت آنالوگ.',600,'AFN',null,'Wholesale price',null,1,'[]'::jsonb,'',false,'draft',47,true,0,0,true
where exists(select 1 from public.faqiri_categories c where c.id='home')
on conflict (legacy_id) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-47/1-47.jpg','/images/products/catalog/images/47.jpg','6a20e750dfd96ecf060b98f9e53c11431511d25fe35d2bf5db2c37bf73ca98e7','Atomic Gas Lighter, Gun Design (with clock)',0,true,'pending'
from public.faqiri_products p where p.legacy_id=47
on conflict (storage_path) do nothing;

insert into public.faqiri_product_images(product_id,storage_path,source_path,source_sha256,alt_text_en,sort_order,is_primary,upload_state)
select p.id,'products/legacy-47/2-WhatsApp_20Image_202026-12-10_20at_2011.46.50_20PM.jpeg','/images/products/brand/WhatsApp%20Image%202026-12-10%20at%2011.46.50%20PM.jpeg','00d93adae36f1d9eba1eb4f5018cc134760b11471c8cda33900cbfe54c5d203c','Atomic Gas Lighter, Gun Design (with clock)',1,false,'pending'
from public.faqiri_products p where p.legacy_id=47
on conflict (storage_path) do nothing;

commit;
