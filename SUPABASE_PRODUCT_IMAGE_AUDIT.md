# Supabase product image audit

Scope: local seed manifest versus local image files and read-only Supabase Storage object checks. No database rows or Storage objects were modified.

## Summary

- Seed image rows inspected: 56; unique storage paths: 56.
- Local source files: 56 present; 56 SHA-256 matches; 0 missing; 0 mismatched.
- Read-only public Storage checks: 56 checked; 0 found; 56 returned Object not found.
- Invalid/duplicate storage paths in the seed manifest: 0. Paths are under products/ and satisfy the local Storage policy folder rule.
- Seed SQL upload state: 56 pending, 0 ready. Live row metadata was not queried because no server-side service-role credential is configured; the owner-reported database count is 56.
- The public catalog RPC includes image rows only when upload_state = ready; current bucket absence prevents those Storage URLs from resolving.

## Per-image mapping

| Storage path | Source path | Local SHA-256 | Local file | Storage object |
|---|---|---|---|---|
| products/legacy-3/1-3.png | /images/products/catalog/images/3.png | 5b38f371d56532f653bfbb0dada4e3eca9df4784a57f4fdffc73cd74ae420a00 | SHA-256 match | missing |
| products/legacy-3/2-Colorful_20Portable_20Blenders_20with_20Fresh_20Fruit.png | /images/products/brand/Colorful%20Portable%20Blenders%20with%20Fresh%20Fruit.png | 5b38f371d56532f653bfbb0dada4e3eca9df4784a57f4fdffc73cd74ae420a00 | SHA-256 match | missing |
| products/legacy-4/1-4.png | /images/products/catalog/images/4.png | cc15f53a6cc8e8675cfe18555619f9e676e567eb72bd7d72992b8a5f7f53fed1 | SHA-256 match | missing |
| products/legacy-4/2-Magic_20Ice-Crushing_20Juicer_20Display.png | /images/products/brand/Magic%20Ice-Crushing%20Juicer%20Display.png | cc15f53a6cc8e8675cfe18555619f9e676e567eb72bd7d72992b8a5f7f53fed1 | SHA-256 match | missing |
| products/legacy-5/1-Bright_20Mango_20Kitchen_20Blender_20Display.png | /images/products/brand/Bright%20Mango%20Kitchen%20Blender%20Display.png | c7d76ed279a939911547034c052ef29e8fca928795119d21ca06d9ea6a305b0d | SHA-256 match | missing |
| products/legacy-6/1-6.jpg | /images/products/catalog/images/6.jpg | 7d92894a4ee26896a3258c0079fcf6af9ead4a80645684ea505c6d6e02cae9f7 | SHA-256 match | missing |
| products/legacy-8/1-8.JPG | /images/products/catalog/images/8.JPG | a00f38c995be9301389451a9f1a9f582296c63c39a0b345c31799b4ce6b4a7aa | SHA-256 match | missing |
| products/legacy-9/1-9.jpg | /images/products/catalog/images/9.jpg | e911de689f96dec18af0b720fe5a2445d1c1af788de2a1c5b7e8c2ca18fec5bc | SHA-256 match | missing |
| products/legacy-9/2-Westinghouse_20Portable_20Heater_20Fan_20on_20Wooden_20Table.png | /images/products/brand/Westinghouse%20Portable%20Heater%20Fan%20on%20Wooden%20Table.png | e594a4f006d863294bf2e1f00cd07effbde417a9c235fcdc06d3f06127ad77cf | SHA-256 match | missing |
| products/legacy-10/1-10.JPG | /images/products/catalog/images/10.JPG | bcddd0b9d9f2895485c83af21dcb65903d94ccc3af46d4bc01247f84d0dc448e | SHA-256 match | missing |
| products/legacy-12/1-12.png | /images/products/catalog/images/12.png | e594a4f006d863294bf2e1f00cd07effbde417a9c235fcdc06d3f06127ad77cf | SHA-256 match | missing |
| products/legacy-13/1-13.png | /images/products/catalog/images/13.png | 7190d035f0d6be14ced00654892b15dc3623082d9cc4ff588f18dfd49566467a | SHA-256 match | missing |
| products/legacy-13/2-Modern_20Electric_20Heater_20in_20Cozy_20Living_20Room.png | /images/products/brand/Modern%20Electric%20Heater%20in%20Cozy%20Living%20Room.png | 7190d035f0d6be14ced00654892b15dc3623082d9cc4ff588f18dfd49566467a | SHA-256 match | missing |
| products/legacy-14/1-14.JPG | /images/products/catalog/images/14.JPG | b846417171c1356e4a3c3892a375395813bd50a7a6415c2e4aab5a387a550c0e | SHA-256 match | missing |
| products/legacy-15/1-15.jpg | /images/products/catalog/images/15.jpg | e6002359ad3b81e0e392e8543e55c513d2e8f54a50a4252326f10814756660d8 | SHA-256 match | missing |
| products/legacy-16/1-WhatsApp_20Image_202026-12-10_20at_201.46.58_20PM.jpeg | /images/products/brand/WhatsApp%20Image%202026-12-10%20at%201.46.58%20PM.jpeg | 431600751a85e2873c59725f4172e9d4d916393a8873236ee0d1ed973cf67a33 | SHA-256 match | missing |
| products/legacy-16/2-WhatsApp_20mage_202026-12-10_20at_2011.46.59_20PM.jpeg | /images/products/brand/WhatsApp%20mage%202026-12-10%20at%2011.46.59%20PM.jpeg | adbdef0b299c948dfee3d81e5ea6eef18660732f19ef7135da34e39f0432320b | SHA-256 match | missing |
| products/legacy-17/1-WhatsApp_20Image_202026-12-10_20at_201.46.59_20PM.jpeg | /images/products/brand/WhatsApp%20Image%202026-12-10%20at%201.46.59%20PM.jpeg | e6415259f0ea6a318f01f8ddcdfa1a8664aed9aeae7e6bb5722b4c5a4651ac50 | SHA-256 match | missing |
| products/legacy-18/1-18.jpg | /images/products/catalog/images/18.jpg | 33361f4e6b815634f2a4c7f0d432be5edb68fa63c26ff8dc0b24afc24dc36b6a | SHA-256 match | missing |
| products/legacy-19/1-19.jpg | /images/products/catalog/images/19.jpg | 0f6f0458b980a2667eaba7cf6dc4bcfbdb0377a820a0fa8cef87e8e2e5a47b70 | SHA-256 match | missing |
| products/legacy-20/1-20.jpg | /images/products/catalog/images/20.jpg | 3fae0ed65700ee712285e1f469e3ba4b2ee5d3c70ccabe215625a9d710214da5 | SHA-256 match | missing |
| products/legacy-21/1-21.jpg | /images/products/catalog/images/21.jpg | 2ab4c06c3d51970f6ab76162b60a203f44e9fbd0a0c3df7c1b262b38b403e549 | SHA-256 match | missing |
| products/legacy-22/1-22.jpg | /images/products/catalog/images/22.jpg | 610c3b1eeb34772be28b259b9d45af06230ee3a36663488d7d1da2675d4c8469 | SHA-256 match | missing |
| products/legacy-23/1-23.jpg | /images/products/catalog/images/23.jpg | ec4cbe7bf5513cc7599b64ebfb5b0e9bd732c38a8643c4bc9ef1fe04afb4fd08 | SHA-256 match | missing |
| products/legacy-24/1-24.jpg | /images/products/catalog/images/24.jpg | 4bf5a4bc2f0defc9b9f16aa78917374f0137e2b3def2e5020290781024265d04 | SHA-256 match | missing |
| products/legacy-25/1-25.jpg | /images/products/catalog/images/25.jpg | ca93cc8283a9d3b703abb5a8f408b023208559e48549a3673503729e97bbd21b | SHA-256 match | missing |
| products/legacy-26/1-26.png | /images/products/catalog/images/26.png | 47ed431c1fc3b3681f396b38573aa6185d1eb271c17f42847aba15062ad416b9 | SHA-256 match | missing |
| products/legacy-26/2-WhatsApp_20Image_202026-12-10_20at_2011.46.56_20PM.jpeg | /images/products/brand/WhatsApp%20Image%202026-12-10%20at%2011.46.56%20PM.jpeg | 1837bc532f1daafff350da2d97c7faece77a3af16f1a1465491ded8a14ad2140 | SHA-256 match | missing |
| products/legacy-27/1-27.JPG | /images/products/catalog/images/27.JPG | efacc4b00a0f9a004de7e56029123d496c2ba3b88b326e0367e9b2820c3bc64b | SHA-256 match | missing |
| products/legacy-28/1-28.jpg | /images/products/catalog/images/28.jpg | 50963964768d0c8fc24ee4df86628ff8db8f89c5da29c8bec918bbef61c7594a | SHA-256 match | missing |
| products/legacy-28/2-Glowing_20Crystal_20Spheres_20on_20Wooden_20Bases.png | /images/products/brand/Glowing%20Crystal%20Spheres%20on%20Wooden%20Bases.png | 47ed431c1fc3b3681f396b38573aa6185d1eb271c17f42847aba15062ad416b9 | SHA-256 match | missing |
| products/legacy-29/1-29.png | /images/products/catalog/images/29.png | 38f7be89d602a722e86b67b8701db4bcc5ff746d2e72a851b5b8704b5609fae9 | SHA-256 match | missing |
| products/legacy-29/2-Rainbow_20Mist_20Diffuser_20with_20Bunny_20Accent.png | /images/products/brand/Rainbow%20Mist%20Diffuser%20with%20Bunny%20Accent.png | 38f7be89d602a722e86b67b8701db4bcc5ff746d2e72a851b5b8704b5609fae9 | SHA-256 match | missing |
| products/legacy-30/1-30.jpg | /images/products/catalog/images/30.jpg | d2cf50f66e58879eb318f567e27b191e019fe032f8220a416d06a019d281fdaf | SHA-256 match | missing |
| products/legacy-31/1-31.png | /images/products/catalog/images/31.png | daa9316f4e12a0408d262a74f50e2827db7fab91b240c682fe42c33ca055dd1d | SHA-256 match | missing |
| products/legacy-31/2-Colorful_20Galaxy_20Star_20Projector_20Lamp.png | /images/products/brand/Colorful%20Galaxy%20Star%20Projector%20Lamp.png | daa9316f4e12a0408d262a74f50e2827db7fab91b240c682fe42c33ca055dd1d | SHA-256 match | missing |
| products/legacy-32/1-32.jpg | /images/products/catalog/images/32.jpg | 81ca627641ddc2bae1d8ea269a904663b51e33eddd38af31b9d180bc329e18b5 | SHA-256 match | missing |
| products/legacy-33/1-33.jpg | /images/products/catalog/images/33.jpg | ec3670d8d29c6e79ad71d446e9a781924bef52ae80f95cb51ee24610f27db4fb | SHA-256 match | missing |
| products/legacy-34/1-34.jpg | /images/products/catalog/images/34.jpg | 10c316591f2468888d0f54f67d0ef6aeabd51c5070fc3f2da335da5d0245be7e | SHA-256 match | missing |
| products/legacy-35/1-35.jpeg | /images/products/catalog/images/35.jpeg | 0c2cd5906f137b91861822e059a6e6a017ff54202498ad3a2736c9360c01a4a0 | SHA-256 match | missing |
| products/legacy-36/1-36.JPG | /images/products/catalog/images/36.JPG | 01e14b03951f7d3a9eed0081746a2d9f8865114a340c72b3555ace100d34ebb4 | SHA-256 match | missing |
| products/legacy-37/1-37.jpg | /images/products/catalog/images/37.jpg | 05054cd28f0266e71f1d1c73eb52ee3133df296700cfe3815e441d671b631f3a | SHA-256 match | missing |
| products/legacy-38/1-38.jpeg | /images/products/catalog/images/38.jpeg | fd3b451d19d136f0dc7f602a3ea1355eb8e03ff1d2b9780a83988399f877e24c | SHA-256 match | missing |
| products/legacy-40/1-40.jpg | /images/products/catalog/images/40.jpg | cd9c863b70653aed4c5d8ece737f4ed340b430c420b3753e74e635c37513216c | SHA-256 match | missing |
| products/legacy-41/1-41.jpg | /images/products/catalog/images/41.jpg | c64376c0f8de6bd4dfd41edd26c9104db61e0d2947c50a4155c071ff2aa8c63c | SHA-256 match | missing |
| products/legacy-42/1-42.jpg | /images/products/catalog/images/42.jpg | de28f0fade006aca4c8dfb9d46dba240de655714924147f7191bd4530aa2a136 | SHA-256 match | missing |
| products/legacy-43/1-43.jpg | /images/products/catalog/images/43.jpg | f65559edb0dec0b3ce59f9c809862d7e000c4e278701a9473558973033588da7 | SHA-256 match | missing |
| products/legacy-43/2-WhatsApp_20Image_202026-12-10_20at_2011.47.01_20PM.jpeg | /images/products/brand/WhatsApp%20Image%202026-12-10%20at%2011.47.01%20PM.jpeg | acd47c97b2ab029112695a8ea2629521ce2640ad2b51a15ef79ff6035e43f6c6 | SHA-256 match | missing |
| products/legacy-44/1-44.jpeg | /images/products/catalog/images/44.jpeg | 7f449a40017520258ed68670cf9c8da384a5f4d6ed54b2993f587027ca83e0d4 | SHA-256 match | missing |
| products/legacy-44/2-WhatsApp_20Image_202026-12-10_20at_2011.46.54_20PM.jpeg | /images/products/brand/WhatsApp%20Image%202026-12-10%20at%2011.46.54%20PM.jpeg | 7f449a40017520258ed68670cf9c8da384a5f4d6ed54b2993f587027ca83e0d4 | SHA-256 match | missing |
| products/legacy-45/1-45.jpeg | /images/products/catalog/images/45.jpeg | ff2b5305c700a2f31f3acc8d2d304ac218ff35b2405ccb6c4fe58be9b534a30a | SHA-256 match | missing |
| products/legacy-45/2-WhatsApp_20Image_202026-12-10_20at_2011.46.48_20PM.jpeg | /images/products/brand/WhatsApp%20Image%202026-12-10%20at%2011.46.48%20PM.jpeg | ff2b5305c700a2f31f3acc8d2d304ac218ff35b2405ccb6c4fe58be9b534a30a | SHA-256 match | missing |
| products/legacy-46/1-46.png | /images/products/catalog/images/46.png | 76a5c078d0dc7c3f3fc933da92a4b9027aea4b66cbdcabb1676f5b2e4087207a | SHA-256 match | missing |
| products/legacy-46/2-Modern_20Shower_20Shelf_20with_20Organized_20Toiletries.png | /images/products/brand/Modern%20Shower%20Shelf%20with%20Organized%20Toiletries.png | 76a5c078d0dc7c3f3fc933da92a4b9027aea4b66cbdcabb1676f5b2e4087207a | SHA-256 match | missing |
| products/legacy-47/1-47.jpg | /images/products/catalog/images/47.jpg | 6a20e750dfd96ecf060b98f9e53c11431511d25fe35d2bf5db2c37bf73ca98e7 | SHA-256 match | missing |
| products/legacy-47/2-WhatsApp_20Image_202026-12-10_20at_2011.46.50_20PM.jpeg | /images/products/brand/WhatsApp%20Image%202026-12-10%20at%2011.46.50%20PM.jpeg | 00d93adae36f1d9eba1eb4f5018cc134760b11471c8cda33900cbfe54c5d203c | SHA-256 match | missing |
