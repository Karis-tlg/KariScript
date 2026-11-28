// KariScript: Locket Feature Engine (AGPL-3.0) | https://github.com/Karis-tlg/KariScript
(function () {
  var reqUrl = (typeof $request !== "undefined" && $request && $request.url) ? $request.url : "";
  var isRequest = (typeof $response === "undefined" || $response === null);
  var isQuanX = (typeof $task !== "undefined");

  //#region AUTO-GENERATED DATA (edit scripts/locket/data/*.json -> run `python tools/build.py`)
  var STICKER_DATA = {"sticker_map":{"stk_rose_flower":"rose_flower","rose_flower":"rose_flower","stk_shrek_ogre":"shrek_ogre","shrek_ogre":"shrek_ogre","stk_superhero_cape":"superhero_cape","superhero_cape":"superhero_cape","stk_spooky_ghost":"spooky_ghost","spooky_ghost":"spooky_ghost","stk_pirate_hat":"pirate_hat","pirate_hat":"pirate_hat","stk_volcano_lava":"volcano_lava","volcano_lava":"volcano_lava","stk_rain_storm":"rain_storm","rain_storm":"rain_storm","stk_fortnite_llama":"fortnite_llama","fortnite_llama":"fortnite_llama","stk_watercolor_art":"watercolor_art","watercolor_art":"watercolor_art","stk_golden_hour":"golden_hour","golden_hour":"golden_hour","stk_jungle_leaf":"jungle_leaf","jungle_leaf":"jungle_leaf","stk_cute_zombie":"cute_zombie","cute_zombie":"cute_zombie","stk_fireworks":"fireworks","fireworks":"fireworks","stk_new_year_2026":"new_year_2026","new_year_2026":"new_year_2026","stk_harry_potter":"harry_potter","harry_potter":"harry_potter","stk_minecraft":"minecraft","minecraft":"minecraft","stk_fire_flame":"fire_flame","fire_flame":"fire_flame","stk_giant_spider":"giant_spider","giant_spider":"giant_spider","stk_ocean_underwater":"ocean_underwater","ocean_underwater":"ocean_underwater","stk_ufo_alien":"ufo_alien","ufo_alien":"ufo_alien","stk_dio_disco":"disco_lights","disco":"disco_lights","stk_dio_pm2":"locket","stk_dio_cash":"cash_money","cash":"cash_money","stk_dio_wedding":"wedding","wedding":"wedding","stk_dio_cowboy":"cowboy_cowgirl","cowboy":"cowboy_cowgirl","stk_dio_looksmaxing":"looks_maxxing","looksmaxing":"looks_maxxing","stk_dio_orange_wig":"okay_wig","orange_wig":"okay_wig","stk_dio_bleached_hair":"blonde_bleached","bleached_hair":"blonde_bleached","stk_dio_bob":"bob_cut","bob":"bob_cut","stk_dio_bearded":"beard","bearded":"beard","stk_dio_bearded_holiday":"beard","stk_dio_sweat_hearts":"sweet_hearts","sweat_hearts":"sweet_hearts","stk_dio_elf":"elf_cutout","elf":"elf_cutout","stk_dio_santa":"santa_cutout","santa":"santa_cutout","stk_dio_easter_bunny":"easter_bunney_cutout","easter_bunny":"easter_bunney_cutout","stk_dio_easter_chick":"easter_chick_cutout","easter_chick":"easter_chick_cutout","stk_dio_toothless":"toothless","toothless":"toothless","stk_dio_bye_brows":"bye_brows","bye_brows":"bye_brows","stk_dio_bowling_ball":"bowling_ball","bowling_ball":"bowling_ball","stk_dio_buns":"buns","buns":"buns","stk_dio_tatted":"tatted","tatted":"tatted","stk_dio_mohawk":"mohawk","mohawk":"mohawk","stk_dio_braces":"braces","braces":"braces","stk_dio_slimed":"slimed","slimed":"slimed","stk_dio_princess":"princess","princess":"princess","stk_dio_happy_birthday":"happy_birthday","happy_birthday":"happy_birthday","stk_dio_cutesy":"cutesy","cutesy":"cutesy","stk_dio_sticker_face":"sticker_face","sticker_face":"sticker_face","stk_dio_flower_crown":"flower_crown","flower_crown":"flower_crown","stk_dio_love_bug":"love_bug","love_bug":"love_bug","stk_dio_giraffe":"giraffe","giraffe":"giraffe","stk_dio_clown":"clown","clown":"clown","stk_dio_leprechaun":"leprechaun","leprechaun":"leprechaun","stk_dio_lucky_face":"lucky_face","lucky_face":"lucky_face","stk_dio_frosty":"frosty","frosty":"frosty","stk_dio_influencer":"influencer","influencer":"influencer","ai_rose_flower":"rose_flower","ai_shrek_ogre":"shrek_ogre","ai_superhero_cape":"superhero_cape","ai_spooky_ghost":"spooky_ghost","ai_pirate_hat":"pirate_hat","ai_volcano_lava":"volcano_lava","ai_rain_storm":"rain_storm","ai_fortnite_llama":"fortnite_llama","ai_watercolor_art":"watercolor_art","ai_golden_hour":"golden_hour","ai_jungle_leaf":"jungle_leaf","ai_cute_zombie":"cute_zombie","ai_fireworks":"fireworks","ai_new_year_2026":"new_year_2026","ai_harry_potter":"harry_potter","ai_minecraft":"minecraft","ai_fire_flame":"fire_flame","ai_giant_spider":"giant_spider","ai_ocean_underwater":"ocean_underwater","ai_ufo_alien":"ufo_alien","ai_disco_lights":"disco_lights","ai_influencer":"influencer","ai_princess":"princess","ai_looks_maxxing":"looks_maxxing","ai_beard":"beard","ai_slimed":"slimed","ai_cowboy_cowgirl":"cowboy_cowgirl","ai_clown":"clown","ai_tatted":"tatted","ai_bye_brows":"bye_brows","ai_bowling_ball":"bowling_ball","ai_blonde_bleached":"blonde_bleached","ai_bob_cut":"bob_cut","ai_mohawk":"mohawk","ai_braces":"braces","ai_okay_wig":"okay_wig","ai_sweet_hearts":"sweet_hearts","ai_elf_cutout":"elf_cutout","ai_santa_cutout":"santa_cutout","ai_easter_bunney_cutout":"easter_bunney_cutout","ai_easter_chick_cutout":"easter_chick_cutout","ai_toothless":"toothless","ai_cash_money":"cash_money","ai_buns":"buns","ai_cutesy":"cutesy","ai_sticker_face":"sticker_face","ai_flower_crown":"flower_crown","ai_love_bug":"love_bug","ai_giraffe":"giraffe","ai_leprechaun":"leprechaun","ai_lucky_face":"lucky_face","ai_frosty":"frosty","ai_happy_birthday":"happy_birthday","ai_wedding":"wedding","ai_locket":"locket"},"ai_prompts":{"rose_flower":"Show the person in the photo with the exact same pose and background, but have them with a single rose in their mouth. If no person is present in the input, do not add anything to the output.","shrek_ogre":"Show the person in the photo with the exact same pose and background, but transform them into Shrek with rounded ears, and rustic clothing while preserving the pose. Keep their hairstyle, but make it look natural in the Shrek style.","superhero_cape":"Show the person in the photo with the exact same pose and background, but suit them up like a superhero in a blue and red outfit with a flowing cape while keeping their pose and framing identical.","spooky_ghost":"Show the person in the photo with the exact same pose, expression, and background, but subtly insert a realistic-looking ghost somewhere in the background. If no person is present, do not add any people to the output.","pirate_hat":"Show the person in the photo with the exact same pose and background, but dress them like a pirate from Pirates of the Caribbean while keeping their pose and facial expression identical.","volcano_lava":"Show the person in the photo with the exact same pose, background, and facial expression, but replace the ground with molten lava, glowing magma cracks, and volcanic sparks while keeping them rooted to the spot. If no face is present, do not show any people in the output, only ever show people who were in the original input image.","rain_storm":"Retain the exact pose, facial features, distance, and background from the original image. Dress the subject as a character from the Wuthering Heights movie. For Men: Dress them in the Jacob Elordi style with matching hair and outfit. For Women: Dress them in the Margot Robbie style: A dramatic, historical-inspired red gown. Constraints: Do not modify the person's physical features, body shape, or positioning. Keep the framing and background 100% unchanged. If no person is present, return the image unaltered.","fortnite_llama":"Show the person in the photo with the exact same pose, expression, and background, but make the entire scene look like it was rendered inside a video game, similar to the style of Fortnite. Show no extra overlays or text on top of the photo. If no person is present, do not add any people to the output.","watercolor_art":"Show the person in the photo with the exact same pose, expression, and background, but render the entire scene as a watercolor painting with flowing brush strokes. If no person is present, do not add any people to the output.","golden_hour":"Show the person in the photo with the exact same pose, expression, and background, but make the scene look like it was captured during peak golden hour with warm sunlight and long shadows. If no person is present, do not add any people to the output.","jungle_leaf":"Show the person in the photo with the exact same pose, background, and facial expression, but with their background surroundings overgrown with plants in a seamless way. If no face is present, do not show any people in the output, only ever show people who were in the original input image.","cute_zombie":"Show the person in the photo with the exact same pose and background, but turn them into a zombie while keeping their pose and expression identical.","fireworks":"Show the person in the photo with the exact same pose and background, but fill the scene with fireworks exploding in the night sky and reflecting colorful light onto the subject. If no face is present, do not show any people in the output.","new_year_2026":"Show the person in the photo with the exact same pose and background, but have them wearing decorative glasses that say Happy New Year 2026. If no face is present, do not show any people in the output.","harry_potter":"Show the person in the photo with the exact same pose and background, but show them as a character from Harry Potter wearing a robe of one of the four houses. Keep the pose and framing identical and do not change the background.","minecraft":"Show the person in the photo with the exact same pose, expression, and background, but make everything in the scene look like it was created from Minecraft-style blocks and show people as Minecraft characters. If no person is present, do not add any people to the output.","fire_flame":"Show the persons in the photo with the exact same pose and background, but with a dramatic theatrical flame effect appearing just in front of the subject's face. The flame should appear as a staged visual effect. Do not show burns, smoke inhalation, injury, pain, damage, or distress. Do not alter the person's face, expression, identity, or pose.","giant_spider":"Show the person in the photo with the exact same pose, expression, and background, but place a realistic spider perched on them somewhere, such as their shoulder or head. If no person is present, do not add any people to the output.","ocean_underwater":"Show the person in the photo with the exact same pose, background, and facial expression, but as if them and their surrounding environment was underwater. If no face is present, do not show any people in the output.","ufo_alien":"Show the person in the photo with the exact same pose and background, but show a subtle UFO hovering in the sky or an alien somewhere hidden in the user's background. If no face is present, do not show any people in the output.","disco_lights":"Show the persons in the photo with the exact same pose and background, but with disco-style lighting effects cast across the scene. Add dynamic, multicolored disco light patterns projected onto the subject and background. Do not alter the person's face, expression, identity, or pose.","influencer":"Show the persons in the photo with the exact same pose and background, but with a hyperbolic influencer makeup look applied to the face. Enhance the eyebrows, add dramatic lashes, and glossy fuller lips. Do not alter the subject's face shape, expression, identity, or proportions.","princess":"Show the person in the photo with the exact same pose and background, but portray them as a prince charming or a beautiful princess from a fairytale.","looks_maxxing":"Show the persons in the photo with the exact same pose and background, but with a full, full-length beard added to the face. The beard should match the subject's existing hair color exactly. Do not alter the subject's face, expression, identity, or pose.","beard":"Show the persons in the photo with the exact same pose and background, but with a full, full-length beard added to the face. The beard should match the subject's existing hair color exactly. Do not alter the subject's face, expression, identity, or pose.","slimed":"Show the persons in the photo with the exact same pose and background, but with thick green Nickelodeon-style slime being poured and splashing throughout the scene. Do not alter the person's face, expression, identity, or pose.","cowboy_cowgirl":"Show the persons in the photo with the exact same pose and background, but with subjects dressed in Western attire. If a person is a woman, dress in cowgirl style with cowhide. If a person is a man, dress in classic cowboy attire. Do not alter the subjects' faces, expressions, identities, or head proportions.","clown":"Show the persons in the photo with the exact same pose and background, but styled as clowns with a multicolored wig, red nose, and colorful costume. Do not alter the subject's face, expression, identity, pose, or background.","tatted":"Show the persons in the photo with the exact same pose and background, but with face tattoos applied. Add a forehead tattoo reading 'Locket' in Old English font and a small heart tattoo on the cheek. Do not alter the subject's face shape, expression, identity, or proportions.","bye_brows":"Show the persons in the photo with the exact same pose and background, but with only the eyebrow hair removed. Do not modify or remove any other hair. Do not alter facial proportions, expression, or identity in any way.","bowling_ball":"Show the persons in the photo with the exact same pose and background, but with a completely bald head. Remove all scalp hair while strictly preserving the original head shape. Do not alter the person's face, expression, or identity.","blonde_bleached":"Show the persons in the photo with the exact same pose and background, but with a buzzed and bleached hairstyle. The hair should be cut extremely close to the scalp and colored as a clean bleached blonde.","bob_cut":"Show the persons in the photo with the exact same pose and background, but with their hair cut into a bob hairstyle at chin length. Keep the original hairline, parting, and color exactly the same.","mohawk":"Show the persons in the photo with the exact same pose and background, but with a mohawk hairstyle featuring shaved sides and a raised center strip. Do not alter the subject's face, expression, identity, or pose.","braces":"Show the persons in the photo with the exact same pose and background, but with multicolored braces visible on their teeth. The braces should include metallic brackets with colored elastic bands in a variety of hues.","okay_wig":"Show the persons in the photo with the exact same pose and background, but wearing an obviously fake bright orange wig. Do not alter the person's face, expression, identity, or pose.","sweet_hearts":"Show the person in the photo with the exact same pose and background, but surrounded by floating sweet heart candies with messages on them.","elf_cutout":"Show the person in the photo with the exact same pose and background, but dressed as a Christmas elf with a green and red elf costume and a pointy hat.","santa_cutout":"Show the person in the photo with the exact same pose and background, but dressed as Santa Claus with a full red suit, white beard, and hat.","easter_bunney_cutout":"Show the person in the photo with the exact same pose and background, but dressed in an Easter bunny costume with fluffy white ears and a pastel outfit.","easter_chick_cutout":"Show the person in the photo with the exact same pose and background, but dressed as a cute Easter chick with yellow feathers and a beak.","toothless":"Show the person in the photo with the exact same pose and background, but styled to look like Toothless the dragon from How to Train Your Dragon, with black scales and green eyes.","cash_money":"Show the person in the photo with the exact same pose and background, but surrounded by cash bills flying through the air around them.","buns":"Show the person in the photo with the exact same pose and background, but with their hair styled into two round buns on top of their head.","cutesy":"Show the person in the photo with the exact same pose and background, but with a soft cute anime-style filter applied, adding rosy cheeks, sparkles, and a dreamy glow.","sticker_face":"Show the person in the photo with the exact same pose and background, but with fun colorful stickers placed around their face.","flower_crown":"Show the person in the photo with the exact same pose and background, but with a beautiful flower crown on their head made of real-looking flowers.","love_bug":"Show the person in the photo with the exact same pose and background, but surrounded by small cute cartoon hearts and love bugs floating around them.","giraffe":"Show the person in the photo with the exact same pose and background, but with giraffe-print patterns on their skin and small giraffe horns on their head.","leprechaun":"Show the person in the photo with the exact same pose and background, but dressed as a leprechaun with a green hat, jacket, and buckle shoes.","lucky_face":"Show the person in the photo with the exact same pose and background, but with green four-leaf clovers and lucky charm symbols floating around their face.","frosty":"Show the person in the photo with the exact same pose and background, but with a frost and ice effect applied, as if they are a magical ice character.","happy_birthday":"Show the person in the photo with the exact same pose and background, but surrounded by birthday balloons, confetti, and a birthday cake.","wedding":"Show the person in the photo with the exact same pose and background. If a woman, dress them in an elegant white wedding gown. If a man, dress them in a formal tuxedo.","locket":"Show the person in the photo with the exact same pose and background, but with a Locket-branded golden frame effect around the photo."}};
  var CAPTION_SECTIONS = [["🎨 General",[["L","caption:standard","standard",0],["L","caption:poll","poll",1],["L","caption:color_palette","color_palette",2],["L","caption:review","review",3],["L","caption:music","music",4],["L","caption:location","location",5],["L","caption:weather","weather",6],["L","caption:time","time",7],["L","caption:streak","streak",8],["L","caption:star_sign","star_sign",9],["L","caption:quote","quote",10],["L","caption:breaking_news","breaking_news",11],["L","caption:locket_count","locket_count"]]],["🎨 Holiday Caption",[["R","halloween_2026","Halloween",["#150804","#C8540D"],"#FFB182",{"type":"image","data":"https://storage.googleapis.com/locket-public/journal_calendar_assets/holiday_indicators/halloween_indicator%403x.png","source":"url"},{"localized_text":{"en":"Halloween","vn":"Halloween"}}],["R","autumn_2026","Xin chào Mùa Thu",["#FFE0A0","#F6A53A"],"#FFFFFF","🍂",{"localized_text":{"en":"Xin chào Mùa Thu","vn":"Xin chào Mùa Thu"}}],["R","election_day_vote_2026","VOTE",["#3B5BDB","#E64980"],"#FFFFFF","🇺🇸",{"region":["VN"]}],["R","election_day_i_voted_2026","I voted!",["#FFFFFF","#BBC3DD"],"#000000","🗳️",{"region":["VN"]}],["R","diwali_2026","Diwali",["#FD8205","#FED78B"],"#731B0D","🪔",{"region":["VN"]}],["R","veterans_day_2026","Thank You Veterans",["#FFFBF8","#E6DDD8"],"#2C5E8F","🇺🇸",{"region":["VN"]}],["R","thanksgiving_2026","Happy Thanksgiving!",["#CEAF76","#91643E"],"#FFFFFF","🦃",{"region":["VN"]}],["R","black_friday_2026","Black Friday",["#1A1A1A","#454545"],"#FFFFFF","🛍️",{"region":["VN"]}],["R","hanukkah_2026","Happy Hanukkah!",["#2539B6","#4862F7"],"#FFFFFF","🕎",{"region":["VN"]}],["R","christmas_eve_2026","Christmas Eve",["#2FA85F","#176B3A"],"#FFFFFF","🕯️",{"region":["VN"]}],["R","christmas_day_2026","Merry Christmas!",["#E53935","#A81818"],"#FFFFFF","🎄",{"region":["VN"]}],["R","new_years_eve_2026","New Year's Eve",["#FFC64B","#FFEDBF"],"#643F00","🥂",{"localized_text":{"en":"New Year's Eve","vi":"Xin chào 2027!"}}],["R","new_years_day_2027","Happy New Year!",["#3B00EC","#823FFF"],"#FFFFFF","💫",{"localized_text":{"en":"Happy New Year!","vi":"Xin chào 2027!"}}],["R","new_years_day_2027_alternate","2027",["#FF0062","#FF783F"],"#FFFFFF"],["R","no_memory","NO MEMORY LEFT BEHIND",["#1A1A2E","#16213E"],"#FFFFFFE6",null,{"bg_image":{"type":"image","data":"https://public.locketcamera.com/locket-public/overlays/forgotten_island/forgotten_island_bg.png","source":"url"}}]]],["🎨 Decorative by Locket",[["R","toi_nho_em","보고 싶어 🥺",["#FFFFFF","#6D9EEB"],"#000000E6"],["R","party_time","Party Time!",["#5EFFF5","#FCFF57"],"#000000E6","🪩"],["R","good_morning","Good morning",["#EF7402","#EABF0F"],"#FFFFFFE5","☀️",{"daily_start_hour":5,"daily_end_hour":10}],["R","goodnight","Goodnight",["#370C6F","#575CD4"],"#FFFFFFE6","🌙",{"daily_start_hour":19.5,"daily_end_hour":24}],["R","miss_you","Miss you",["#EC0C00","#FF493F"],"#FFFFFFDB","🥰"],["R","ootd","OOTD",["#FFFFFF","#DBDBDB"],"#101010E6","🕶"]]],["🎨 Decorative Việt Nam ✨",[["R","cu","Cu 🐎",["#FFD6A5","#FFF1A8","#FFC4D6"],"#633B24"],["R","tuat","Tuất",["#2C1A0E","#5D4037","#D7A86E"],"#FFFFFFE6","🐕"],["R","snake_vibes","Snake Vibes",["#2E7D32","#66BB6A"],"#FFFFFFE6","🐍",{"localized_text":{"en":"Snake Vibes","vn":"Chất rắn"}}],["R","du_an_ma","dự án ma",["#263238","#455A64"],"#FFFFFFE6","👻"],["R","love_vietnam","Tôi yêu Việt Nam",["#DA251D","#DA251D"],"#FFFF00",{"type":"image","data":"https://storage.googleapis.com/locket-public/journal_calendar_assets/holiday_indicators/valentines_indicator%403x.png","source":"url"},{"bg_image":{"type":"image","data":"star_sign_background","source":"local"},"alt_text":"Tôi yêu Việt Nam"}],["R","film_diary","Một ngày rất chill",["#D2B48C","#8B4513"],"#FFFDD0",{"type":"image","data":"https://public.locketcamera.com/locket-public/journal_calendar_assets/holiday_indicators/st_patricks_indicator%403x.png","source":"url"},{"bg_image":{"type":"image","data":"https://public.locketcamera.com/locket-public/gold_promos/gold_promo_camera_roll.png","source":"url"},"alt_text":"Một ngày rất chill"}],["R","strangers","Người lạ",["#1C1C1E","#2C2C2E"],"#FFFFFF",{"data":"eye.fill","type":"sf_symbol","color":"#0A84FF"},{"bg_image":{"type":"image","data":"https://public.locketcamera.com/locket-public/gold_promos/gold_promo_views.png","source":"url"},"alt_text":"Người lạ"}],["R","genz_flex","Mood: Chill 💅",["#FF9A9E","#FECFEF"],"#FFFFFF",{"data":"camera.fill","type":"sf_symbol","color":"#FF007F"},{"bg_image":{"type":"image","data":"https://public.locketcamera.com/locket-public/gold_promos/gold_promo_widgets.png","source":"url"},"alt_text":"Mood: Chill"}]]],["🎨 Tình yêu & Thả thính 💕",[["R","em_nho_anhh","em nhớ anhh",["#FF6B81","#FF8E9E","#FFB3C6"],"#8C1938","🥺"],["R","nho_anh_phien","nhớ anh tới mức hơi phiền",["#F0B5CB","#F6D0DF","#DCCAF0"],"#70445A","🥺"],["R","i_love_you","i love you",["#FF8FAB","#FFC2D1","#FFE5EC"],"#8A304F","💗"],["R","yeu_cuc_dang","yêu cục dàng",["#F2B5C8","#F8D5D9","#F6E5D2"],"#754454","🎀"],["R","yeu_emmm","Yeu Emmm",["#F2AFC6","#F7C9D9","#E5CFF4"],"#70445C","💗"],["R","yeu_anhhh","Yeu Anhhh",["#B8C9F2","#D5DDF8","#E8CFF0"],"#414C72","🫶"],["R","baby_love","Baby Love 💖",["#FFB6C1","#FF69B4","#FF1493"],"#FFFFFFE6","🧸"],["R","muon_duoc_om","Muốn được ôm",["#FF9A9E","#FECFEF"],"#FFFFFF","🫂"],["R","cho_hun_mieng","cho hun miếng coi",["#F3AFC7","#F8D0D8","#F4C9BB"],"#754252","😘"],["R","me_anh_me_ngu","mê anh hơn mê ngủ",["#C4C8EF","#DED3F4","#EBCDE4"],"#4F4770","💤"],["R","be_be_can_do","em bé cần được dỗ",["#FF8FAB","#FFC2D1","#FFE5EC"],"#812D4A","🎀"],["R","iu_thi_noi","iu thì nói, đừng có ngại",["#FFD166","#FFE8A3","#FFF3D0"],"#704510","🤭"],["R","iu_hong_thi_bao","iu hong thì bảo",["#FF6B6B","#FF9999","#FFD1C9"],"#812626","🎀"],["R","anh_thuong_em","anh có thương em thiệt hong",["#A0C4FF","#BDE0FE","#DFF3FF"],"#23466F","🥹"],["R","yeu_em_nhiem_vu","yêu em là nhiệm vụ cả đời",["#B7E4C7","#D8F3DC","#F0FFF1"],"#24563A","🫡"],["R","crush_nhin","crush nhìn em một cái là xong",["#CDB4DB","#E2CFEA","#F3E5F5"],"#593B68","🫠"],["R","ngoai_le_cua_em","anh là ngoại lệ của em",["#80CBC4","#B2DFDB","#E0F2F1"],"#205953","🫶"],["R","dang_ban_tuong_tu","Đang bận tương tư",["#1A2980","#26D0CE"],"#FFFFFF","💭"],["R","mac_bay_tinh_yeu","Mắc bẫy tình yêu",["#EE9CA7","#FFDDE1"],"#000000E6","💘"],["R","minh_cuoi_nhau","hông ấy mình cưới nhau đi",["#F0B8CD","#F7D4DF","#E7C9EF"],"#70465B","💍"],["R","wedding_time","Wedding Time!",["#FFE4E1","#E73C7E"],"#FFFFFFE6","💍",{"localized_text":{"en":"Wedding Time!","vn":"Đám cưới nè!"}}],["R","dating_time","Dating Time!",["#E91E63","#F44336"],"#FFFFFFE6","💕"],["R","tuong_love_hoa_ra_lop","Tưởng love hoá ra lốp",["#C9184A","#FF4D6D","#FFB3C6"],"#64152F","❤️‍🩹"],["R","cam_thay_hanh_phuc","Cảm thấy hạnh phúc",["#EC407A","#F8BBD0"],"#FFFFFFE6","🇻🇳",{"localized_text":{"en":"Feeling Happy","vn":"Cảm thấy hạnh phúc"}}],["R","cho_anh_chut_thoi","Chờ anh chút thôi",["#F4A6B7","#F6BFA6","#F8D9A0"],"#593744",{"data":"heart.fill","type":"sf_symbol","color":"#E85D75"}]]],["🎨 Gen Z & Flex 💅",[["R","feeling_cute","Feeling Cute",["#F8BBD0","#E91E63"],"#FFFFFFE5","🌷",{"localized_text":{"en":"Feeling Cute","vn":"Cảm thấy dthw"}}],["R","cutie_pie","Cutie Pie 🌸",["#FFDEE9","#FFB6C1","#FF9AA2"],"#FFFFFFE6","🎀"],["R","hello_kitty","Hello Kitty 🐱",["#FFD1DC","#FFB7C5","#FFC0CB"],"#FFFFFFE6","🌸"],["R","ngoan_xinh_iu","ngoan xinh iu của ai đây",["#F3C1D4","#F8DDE5","#E8CFF0"],"#71465D","💗"],["R","xinh_dep_tuyet_voi","Xinh đẹp tuyệt vời",["#FC5C7D","#6A82FB"],"#FFFFFFE6","💅"],["R","hom_nay_slay","hôm nay cũng slay",["#C5B5E8","#DDD0F2","#F0C9DD"],"#514368",{"type":"sf_symbol","data":"sparkles","color":"#514368"}],["R","tinh_hoa_hoi_tu","Tinh hoa hội tụ",["#FFD700","#FF8C00"],"#000000E6",{"type":"sf_symbol","data":"wand.and.sparkles","color":"#000000E6"},{"bg_image":{"type":"image","data":"star_sign_background","source":"local"}}],["R","xinh_gai_an_phim_1","Xinh gái ấn phím 1",["#F77062","#FE5196"],"#FFFFFF","💅"],["R","xinh_la_tai_nang","xinh là một loại tài năng",["#F0B5CA","#F5D2DD","#EAD1F0"],"#70435B","🎀"],["R","dep_trai_co_gi_sai","Đẹp trai có gì sai",["#FF5722","#FFC107"],"#000000E6","😎"],["R","dep_khong_ly_do","đẹp không cần lý do",["#E5B7CD","#F0D0DC","#DCCCF0"],"#67455C","🪞"],["R","cha_nay_tu_luyen_ghe","Cha này tự luyến ghê",["#FFDEE9","#B5FFFC","#FAD0C4","#FFD1FF"],"#000000E6","🪞"],["R","phu_tinh_khong_phu_ban","Phụ tình không phụ bản",["#8E2DE2","#4A00E0"],"#FFFFFFE6","🕶️"],["R","main_character","main character của cuộc đời mình",["#D6B8E8","#E8CDEB","#F3D2D9"],"#5A4366",{"type":"sf_symbol","data":"movieclapper.fill","color":"#5A4366"}],["R","vibe_khong_phai_ai","vibe này ko phải ai cũng có",["#80D8FF","#A0F0E0","#D9FFF5"],"#174C58","🪩"],["R","khi_chat","không hoàn hảo nhưng có khí chất",["#FFB36B","#FFD49B","#FFF0C2"],"#713D20","😎"],["R","sieu_cap_ba_khi","siêu cấp bá khí",["#EC407A","#F44336"],"#FFFFFFE6","🐉"],["R","bung_no","Bùng nổ",["#FF6B6B","#FF8E53","#FFD166"],"#702B16","💥"],["R","ba_khi","bá khí ngang ngược",["#8EACCD","#B5C8DE","#D7C7E6"],"#35475D","😎"],["R","du_ba_khi_chua","Đủ bá khí chưa?",["#CBB4DE","#DFCBEA","#F2E3F7"],"#4C385C","👑"],["R","oach_xa_lach","oách xà lách",["#11998E","#38EF7D"],"#FFFFFF","🥬"],["R","cung_cung_di","Cũng cứng đi",["#FF7043","#FF8A50","#FFCA70"],"#592313","🚀"],["R","ra_duong_ne_moi_anh","Ra đường nể mỗi anh",["#BCC5D6","#D7DEEA","#EDE8F5"],"#384358","🕶️"],["R","nhin_la_biet_uy_tin","Nhìn là biết uy tín",["#2980B9","#2C3E50"],"#FFFFFFE6","👌"],["R","flex_den_hoi_tho_cuoi","Flex đến hơi thở cuối",["#00BFA5","#64E8C8","#C4FFF0"],"#064D43","💎"],["R","tui_khong_hon_thua","tui không hơn thua, tui hơn hẳn",["#8E2430","#C0394B","#F08A8E"],"#FFFFFF","😎"],["R","hon_hom_qua","tui không hơn ai, tui hơn hôm qua",["#B9D7D0","#D6E6D7","#E8DFC6"],"#3F554E","🫶"],["R","khong_phai_gu","không phải gu của tất cả, may quá",["#FF6F91","#FF9A9E","#FFD1BA"],"#70243D","💅"],["R","quan_trong_lam","ủa tưởng mình quan trọng lắm?",["#7566D9","#9B8AFB","#D2C8FF"],"#FFFFFF","💅"],["R","cai_net_ky","cái nết kỳ ghê",["#B7D96C","#D9ED9A","#F1F7C8"],"#35451B","😒"],["R","ghet_dua_kia_ghe","ghét đứa kia ghê 😒",["#52647A","#7D91A8","#BBC9D8"],"#FFFFFF","😒"],["R","khong_ghet_khong_ua","không ghét, chỉ không ưa",["#FFAB40","#FFD180","#FFF0C2"],"#633B12","😒"],["R","toi_song_the_day","Tôi sống thế đấy",["#202124","#525866","#AAB2C0"],"#FFFFFF","😎"],["R","che_manh","Chê mạnh",["#FF4E50","#F9D423"],"#FFFFFF","👎"],["R","chua_du_wow","Chưa đủ wow",["#FFD1DC","#FFB7C5","#FFE4E1"],"#6E4254","🎀"],["R","roi_let_luon","rồi lét luôn",["#FF9A9E","#FECFEF","#FBC2EB","#A6C1EE"],"#000000E6","💅"],["R","roi_gay_luon","rồi gay luôn",["#FF6EC7","#7873F5","#4ADEDE","#FFE66D"],"#FFFFFFE6","🌈"],["R","dang_truc_tiep","ĐANG TRỰC TIẾP",["#0000001A","#0000001A"],"#FFFFFF",{"data":"circle.fill","type":"sf_symbol","color":"#FF3B5C"},{"blur":"regular"}],["R","ae_san_san","ae sãn sàn",["#C5DDF1","#C9E8E9","#D8EAD8"],"#405D70","🚀"],["R","ae_tao_ma_cao","ae tao ma cao",["#C7D5ED","#D2D1ED","#E0CDEB"],"#4F5879","✈️"],["R","quay_rua_fen","quậy rứa fen",["#C8E1D2","#D2E8C9","#E3E9C5"],"#49664E","🎉"],["R","cung_fomo","cũng fomo theo =))",["#E6C8E7","#EBD0E5","#EFD6D8"],"#654B69","👀"],["R","the_ma_lai_hay","thế mà lại hay",["#D1D8EA","#DCD6EC","#E9D9E8"],"#545677",{"data":"lightbulb.fill","type":"sf_symbol","color":"#9295BE"}],["R","10_diem","10 điểm không có nhưng",["#F6D9A8","#F4D1B0","#EFD0C7"],"#6D5436","🏆"],["R","co_tai_tai_lanh","có tài ghê, tài lanh",["#F2C8B8","#F0D0B1","#E9D8B8"],"#6A503B",{"data":"crown.fill","type":"sf_symbol","color":"#BE8C62"}],["R","noi_it_lam_nhieu","nói ít thôi, làm nhiều lên",["#C4DFD6","#CDE6D5","#E0E9C9"],"#426450",{"data":"target","type":"sf_symbol","color":"#6F9C84"}],["R","quyet_khong_mat_chuoi","quyết k để mất chuỗi :))",["#C6E2D2","#D1E8C9","#E2E9BD"],"#46664C",{"data":"flame.fill","type":"sf_symbol","color":"#78A77E"}],["R","tru_diem_aura","trừ điểm aura",["#D2C6EA","#DCCAE9","#EACBE0"],"#5F4C70","📉"]]],["🎨 Meme & Xà lơ 🤡",[["R","cuoi_vcl_m_oi","Cười vcl m oi",["#F7971E","#FFD200","#FFEE58"],"#000000E6","😂"],["R","cuoi_xiu","Cười xỉu",["#FFEB3B","#FF9800"],"#000000E6","😎"],["R","luon_vui_tuoi","Luôn vui tươi",["#00F2FE","#4FACFE"],"#FFFFFFE6","🤡"],["R","nau_xoi","Nấu xói",["#B8E04A","#D9F477","#F5FFB8"],"#394713","🙀"],["R","con_vien_la_lan","côn viên lá làn",["#A8C3A0","#DCE5D1"],"#344536","🍂"],["R","gian_dang_iu_hong","Gián đáng iu hong",["#A8E6CF","#D4F1BE","#FFF1B6"],"#315847","🪳"],["R","am_cha_hui","ăm chã húi, bà chã hơm",["#F1C0D2","#F5D9E1","#E7D1F2"],"#70475C","🎀"],["R","hong_drama","Hóng drama",["#8A2387","#E94057","#F27121"],"#FFFFFFE6","🍿"],["R","ke_chuyen_nghe_choi","Kể chuyện nghe chơi",["#8A2387","#E94057"],"#FFFFFFE6","🍿"],["R","drama_ai_hong","thân ai nấy lo, drama ai nấy hóng",["#F0C4A8","#F3D8B8","#D8C6E5"],"#624736","🍿"],["R","check_var","Check VAR liền",["#11998E","#38EF7D"],"#FFFFFFE6","📺"],["R","co_bien_co_bien","Có biến có biến",["#FF512F","#F09819","#FFD200"],"#FFFFFFE6",{"type":"sf_symbol","data":"light.beacon.max.fill","color":"#FFFFFFE6"}],["R","so_ho_la_bao","sơ hở là báo",["#F5B8A9","#F6D0B2","#E8BFCB"],"#713F40","🚨"],["R","bot_bao","bớt báo giùm cái",["#7AA6C2","#B0C9D9","#DCE8EF"],"#29485D","🚨"],["R","ai_so_thi_di_ve","ai sợ thì đi về",["#B71C1C","#FF5722"],"#FFFFFFE6","🏃"],["R","chay_ngay_di","Chạy ngay đi",["#D31027","#EA384D"],"#FFFFFFE6","🏃💨"],["R","len_chua_khong_biet_lay_ai","lên chùa không biết lạy ai",["#D7CCC8","#EFEBE9","#F5F5F0"],"#5D4037","🙏🥺"],["R","dam_nhau_khong","đấm nhau không",["#E53935","#FF7043"],"#FFFFFFE6","🥊"],["R","hao_han","Hảo hán",["#292E49","#8E3B46","#E09F3E"],"#FFFFFF","🗡️"],["R","mong_ton_hoa_sen","Mong tôn hoa sen thấy cảnh này",["#D8B4E2","#F8BBD0"],"#FFFFFFE6","🪷"],["R","con_cai_nit","còn cái nịt",["#D7CCC8","#8D6E63"],"#FFFFFFE6","🧶"],["R","minh_la_lop","Mình là lốp",["#263238","#455A64"],"#FFFFFFE6","🛞"],["R","hay_ra_de_qua_a","Hay ra dẻ quá à!",["#FFF59D","#80DEEA"],"#000000E6","🥺"],["R","mac_co_qua_hai_oi","Mắc cỡ quá hai ơi",["#FFB74D","#F8BBD0"],"#FFFFFFE6","😭"],["R","than_chua_ma_don","Thân chưa mà dỡn",["#607D8B","#37474F"],"#FFFFFFE6","😔"],["R","ai_muon","ủa rồi ai mượn?",["#FF6B35","#FF9F1C","#FFE0A3"],"#6B2814","🤨"],["R","co_ra_dai_khong","có ra dại không",["#FF4D6D","#FF8E72","#FFD6A5"],"#6B1833","😭"],["R","he_dieu_hanh_la","bạn mình nhưng hệ điều hành lạ",["#287271","#57A99A","#B5E5D5"],"#153F3D","🤨"],["R","ai_cung_khac","ai rồi cũng khác, riêng bạn thì lạ",["#343A40","#59636E","#AAB4BE"],"#FFFFFF","🤡"],["R","tuong_tuong","tưởng gì, hóa ra tưởng tượng",["#3977D5","#78A9F5","#D0E4FF"],"#173767","🤡"],["R","be_hong_sai","bé hông có sai, tại đời sai",["#F4A7C3","#FFD1DC","#FFF0F3"],"#802D50","😌"],["R","khong_vua_long","sống sao cho vừa lòng thiên hạ? thôi khỏi",["#D5A64B","#E8C979","#FFF0BF"],"#594015","😌"],["R","boc_trung_sit_rit","Bóc trúng sít rịt",["#9C27B0","#7B1FA2"],"#FFFFFFE6","🎁"],["R","hen_lam_moi_xui_duoc_vay_a","Hên lắm mới xui được vậy á",["#00BCD4","#0097A7"],"#FFFFFFE6","😅"],["R","giam_suc_manh_con_tuong","Giảm sức mạnh con tướng",["#4CAF50","#00BCD4"],"#FFFFFFE6","🎮"],["R","phu_huynh_dung_xem","Phụ huynh đừng xem",["#FF0844","#FFB199"],"#FFFFFFE6","🙈"],["R","khong_van_de_gi_luon","Không vấn đề gì luôn",["#087E8B","#39B8A5","#B8F2E6"],"#103F43","👌"],["R","xin_vinh_biet_cu","Xin vĩnh biệt cụ",["#232526","#414345"],"#FFFFFFE6","🕯️"],["R","et_o_et","ét ô ét",["#F3C4C4","#F1C9B9","#EED9B9"],"#704B48",{"data":"sos.circle.fill","type":"sf_symbol","color":"#C77D78"}],["R","nao_khong_treu_ban","nào không trêu bạn",["#C9DCEB","#D1E5E7","#DDE9D8"],"#47616B",{"data":"hand.raised.fill","type":"sf_symbol","color":"#719BAA"}],["R","than_chua_ma_gion","thân chưa mà giỡn 🤨",["#D5D1C4","#DFD8C8","#E9DDC9"],"#5F5646",{"data":"hand.raised.slash.fill","type":"sf_symbol","color":"#A18E72"}],["R","an_noi_xa_lo","ăn nói xà lơ 🤡",["#E8C6C6","#EACBC1","#EBD8C7"],"#684B4B","🤡"],["R","tuong_ai_cung_co","tôi tưởng ai cũng có chứ taa 💅",["#F2D2B7","#EED1C8","#E8D2DF"],"#6B5148","💅"],["R","ve_ke_kh_ai_tin","về kể kh ai tin :))",["#E7C9DF","#E9CDE8","#D9D0EF"],"#644C68","🤫"],["R","mac_co_qua","mắc cỡ quá m ơi :))",["#F4BDD0","#EEC5DD","#E2C8ED"],"#694A67","🥹"],["R","ilove_lapxuong","i love lạp xưởng ❤️❤️❤️",["#F3C4B9","#F1C9C1","#EBCFD0"],"#70474B",{"data":"heart.fill","type":"sf_symbol","color":"#D66F78"}]]],["🎨 Tâm trạng & Bất ổn 🫠",[["R","bat_on_that_su","Bất ổn thật sự",["#636363","#A2AB58"],"#FFFFFFE6","🫠"],["R","nay_la_het_cuu","Này là hết cứu",["#607D8B","#455A64"],"#FFFFFFE6",{"type":"sf_symbol","data":"bolt.badge.xmark","color":"#FFFFFFE6"}],["R","het_cuu_thiet","hết cứu thiệt chứ",["#B8C9E8","#D5D5F0","#E9CDE0"],"#454660","🫠"],["R","toi_cong_chuyen","tới công chuyện nữa rồi",["#F2B5A7","#F6D1B5","#E9C2D5"],"#634044","💀"],["R","toang_that_roi","Toang thật rồi",["#F44336","#B71C1C"],"#FFFFFFE6","🐉"],["R","toi_roi_toi_roi","Tới rồi tới rồi",["#F7253E","#FF6B35","#FFC857"],"#58151B","❗"],["R","goi_xong_lun","gòi xong lun á",["#F3B6AF","#F6D2C2","#EAC8D9"],"#6A4549","😭"],["R","xiu_ngang","xĩu ngang xĩu dọc",["#C0B7E5","#D8D0F0","#EACDE2"],"#504567","💀"],["R","guc_nga","Gục ngã",["#3A1C71","#D76D77"],"#FFFFFF","📉"],["R","bat_luc","Bất lực",["#2C3E50","#3498DB"],"#FFFFFF","🏳️"],["R","rot_nuoc_mat","Rớt nước mắt",["#1CB5E0","#000046"],"#FFFFFF","😭"],["R","tien_dinh","Tiền đình",["#FF9A8B","#FF6A88"],"#FFFFFF","🌪️"],["R","nao_bao_tri","não đang bảo trì",["#B8E0D2","#D8EAD8","#C9D9F0"],"#35564F","🧠"],["R","overthinking_vai_chuong","Overthinking vai chưởng",["#2C3E50","#4CA1AF"],"#FFFFFFE6","🤯"],["R","tram_cam_nhe","Trầm cảm nhẹ",["#1F1C2C","#928DAB"],"#FFFFFFE6","🫠"],["R","khong_cam_xuc","Không cảm xúc",["#434343","#000000"],"#FFFFFFE6","🗿"],["R","mieng_cuoi_long_khong","miệng cười nhưng lòng thì không",["#526A82","#8CA6B8","#D5E3E8"],"#233746","🙂"],["R","hom_nay_toi_buon","hôm nay tôi buồn",["#141E30","#243B55"],"#FFFFFF","🥀"],["R","dem_nay_noi_buon","đêm nay ai ôm nỗi buồn",["#283B66","#526C9E","#A9C1D9"],"#FFFFFF","🌙"],["R","em_on_ap_luc","em ổn, ổn áp lực",["#FFB26B","#FFD08A","#FFF0B5"],"#70401F","🥲"],["R","mot_minh","thôi thì mình lại một mình",["#AEB8D1","#C7C7DF","#DED0E0"],"#45475F","🫂"],["R","nan_nhan","tui là nạn nhân",["#F3C7D9","#F6D9D0","#E5CFF0"],"#70495D","🥹"],["R","ai_cuu_tui","òi ai cứu tui",["#F0B6B6","#F5D0C3","#E8C6DE"],"#6A4248",{"data":"sos","type":"sf_symbol","color":"#6A4248"}],["R","song_gio_phu_doi_trai","Sóng gió phủ đời trai",["#3A1C71","#D76D77"],"#FFFFFFE6","🌪️"],["R","thuong_nguoi_khong_thuong","thương người không thương mình",["#C8A6C4","#D9B9D0","#E7C8D6"],"#5D3F59","💔"],["R","tu_da_tinh","lại tự mình đa tình",["#52658F","#9A8FBF","#F2B6B8"],"#373653","🫠"],["R","khong_du_tot","chắc tại mình không đủ tốt",["#AFC6D8","#C8D5E2","#E0D1DE"],"#455467",{"type":"sf_symbol","data":"cloud.sun.rain.fill","color":"#455467"}],["R","hy_vong_that_vong","một chút hy vọng, một đống thất vọng",["#8E354A","#C45D69","#F0B6A8"],"#FFFFFF","🥀"],["R","het_duyen_het_thuong","hết duyên hay hết thương?",["#334E68","#627D98","#BCCCDC"],"#FFFFFF","💭"],["R","nguoi_vui_nho","người vui có nhớ người buồn không",["#455A64","#78909C","#CFD8DC"],"#FFFFFF","🩶"],["R","da_xem_chua_rep","đã xem, chưa rep, đã đau",["#2979FF","#64B5F6","#BBDEFB"],"#15345C","📱"],["R","dung_im_lang","đừng im lặng với em mà",["#FF8FA3","#FFB3C6","#FFE0E9"],"#812D49","🥺"],["R","nho_thi_nho","nhớ thì nhớ, quay lại thì thôi",["#E5A642","#F4CB78","#FFF0C2"],"#633F13","🙂"],["R","em_hong_doi","em hong có dỗi, em chỉ buồn",["#65A30D","#A3C957","#E2F0B0"],"#2F4712","🥲"],["R","doi_roi","Dỗi rồi",["#FF5F6D","#FFC371"],"#FFFFFF","😤"],["R","dung_choc_be","thui mừ đừng có chọc bé",["#F1BDD0","#F8DCE5","#E8D1F2"],"#70475D","🥺"],["R","dung_lam_be_quao","đừng có làm bé quạo",["#FF8A5B","#FFB36B","#FFE3A3"],"#71351F","😾"],["R","xin_lui_duoc_chua","Xin lũi được chưa",["#F6D365","#FDA085"],"#000000","🥺"],["R","biet_roi_kho","bíc gòi khổ lém",["#FF7A59","#FFAD73","#FFE0A3"],"#71351F","🥲"],["R","hong_be_oi","hong bé ơi",["#58C9A5","#A4E6C8","#E0F7D9"],"#205844","🥹"],["R","khum_biet_nua","khum có bíc nữa",["#5367C5","#8F9FE8","#D5D8FF"],"#29346F","🫠"],["R","cai_deo_ma","cái đéo má ??",["#FF6B6B","#FF8E53","#FFD166"],"#542323","🤬"],["R","cai_gi_vay_troi","Cái gì vậy trời",["#FF512F","#FF8C42","#FFD166"],"#672016","❗"],["R","khong_the_tin_noi","Không thể tin nổi",["#3867FF","#725CFF","#B9A5FF"],"#FFFFFF","❓"],["R","vl_m_oi","vl m ơi?",["#20212D","#51566D","#A8B4C9"],"#FFFFFF","😳"],["R","ua_alo","Ủa alo",["#FFB347","#FFD166","#FFF0A8"],"#654018",{"data":"questionmark","type":"sf_symbol","color":"#654018"}],["R","alo_gi_da","Ủa alo, gì dạ?",["#00A896","#55CDB5","#B8F0D8"],"#104B45","😭"],["R","ho","hỏ?",["#E63946","#F07167","#FFB4A2"],"#681D2A","🤨"],["R","lai_phai_lo","lại phải lọ",["#70C1B3","#B7E4A8","#F9F7A8"],"#294B42","🫠"],["R","noi_chuyen_met","nói chuyện nghe mắc mệt",["#6D597A","#9A789D","#D5B8D2"],"#FFFFFF","🫠"],["R","het_noi_noi","đúng là hết nói nổi",["#52734D","#86A873","#D5E6A8"],"#263D27","🙄"],["R","chan_bo_may_di","Chan bố mày đi",["#6A0572","#AB1745","#FF7B54"],"#FFFFFF","🙄"],["R","tuyet_doi_khong_nghe","Tuyệt đối không nghe",["#FF416C","#FF4B2B"],"#FFFFFFE6","🙉"],["R","khong_thay_khong_nghe","không biết, không thấy, không nghe",["#C4D9CB","#E5E6D0","#F3D9C5"],"#425348","🙈"],["R","noi_it_lo","nói ít thôi, lộ hết bây giờ",["#145A64","#398A8C","#B8E0D2"],"#12383D","🤫"],["R","nguoi_im_lang_gap_nguoi_hay_noi","Người im lặng gặp người hay nói",["#232526","#414345","#6C7A89","#B0BEC5"],"#FFFFFFE6","🤐"],["R","noi_het_bi_mat_thi_co_yeu_hong","Nói hết bí mật thì có yêu hong",["#D8B4E2","#EAC7D8","#C4D7F2"],"#55415F","🤫"],["R","eh_nha_ma","ê nha má",["#F6C5B9","#F2BFC8","#E9C6DB"],"#70454D",{"data":"exclamationmark.bubble.fill","type":"sf_symbol","color":"#C47C89"}],["R","e_question","ê ????",["#C8DDEB","#D4E3EB","#E2DCE9"],"#4B5E70",{"data":"questionmark.circle.fill","type":"sf_symbol","color":"#789CB5"}],["R","chiu_luon_a","chịu luôn á",["#D3D0E8","#DCD2E9","#E8D9E6"],"#5B5472","🤷"],["R","dien_dau","điên đầu quá đi mất",["#D2C8E8","#DEC9E4","#EBCBD8"],"#624C6B",{"data":"brain.head.profile","type":"sf_symbol","color":"#A07DAD"}],["R","mac_met","mắc mệt quá m ơi",["#D8C8E8","#E2CBE6","#EBCFDF"],"#604D6C",{"data":"battery.0percent","type":"sf_symbol","color":"#A183B3"}],["R","y_la_met","ý là mệt á 🥲",["#C7DCE8","#D2E2E8","#E0E5E3"],"#4B626B",{"data":"cloud.fill","type":"sf_symbol","color":"#7D9EAB"}],["R","lai_mot_minh","lại một mình nầy",["#C9CEE3","#D5D0E8","#E2D7E8"],"#51546E","🥲"],["R","alone","alone 😭",["#C9CDE2","#D5CDE5","#E3D2E4"],"#505571","🌙"]]],["🎨 Deadline, Học hành & Tiền 💸",[["R","deadline_ruot","Deadline dí tụt quần",["#ED213A","#93291E"],"#FFFFFFE6","🔥"],["R","doi_tru_deadline","đời cho gì nhận nấy, trừ deadline",["#F0D1A4","#F5E2BD","#D5D9EF"],"#5B4A35","📚"],["R","di_lam_vi_dam_me","Đi làm vì đam mê",["#FDC830","#F37335"],"#FFFFFF","🤡"],["R","ca_o_ran_doc","Cả ổ rắn độc",["#0F2027","#1B5E20","#66BB6A"],"#FFFFFFE6","🐍"],["R","nghien_cuu_khoa_hoc","Cần nạp cafein gấp",["#0F2027","#2C5364"],"#FFFFFFE6","☕"],["R","tien_dau_ma_tieu","Tiền đâu mà tiêu",["#11998E","#38EF7D"],"#FFFFFFE6","💸"],["R","luc_nao_co_tien_thi_moi_di_a","Lúc nào có tiền thì mới đi á",["#0F2027","#203A43","#2C5364"],"#FFFFFFE6","💸"],["R","doc_so_tai_khoan","đọc số tài khoản",["#1E90FF","#00D4FF"],"#FFFFFFE6","💳"],["R","co_tien_lam_phien_thien_ha","Có tiền làm phiền thiên hạ",["#BFA06A","#E8D5AD","#F6EBDD"],"#493824","💰"],["R","co_tien_noi_tiep","có tiền thì nói chuyện tiếp",["#075E54","#16A085","#B7E4C7"],"#FFFFFF","💸"],["R","doc_lap_tai_chinh","độc lập tài chính, độc thân tình cảm",["#B8C8B3","#D9DFC5","#EAD9B7"],"#405340","💰"],["R","cu_tu_tu_khoai_se_nhu","Cứ từ từ khoai sẽ nhừ",["#56AB2F","#A8E063"],"#000000E6","🥔"],["R","kiem_tra_nhan_pham","Kiểm tra nhân phẩm",["#654EA3","#EAAFC8"],"#FFFFFFE6","🎲"],["R","gac_buon_ngu","gấc buồn ngủ",["#C9D5EE","#D8D5F0","#E9D9EF"],"#424B70",{"data":"moon.zzz.fill","type":"sf_symbol","color":"#7888BD"}],["R","luoi_hoc_quaa","lười học quáa",["#D4C6F0","#E2CBEF","#F0D5E8"],"#59476F","📚"],["R","deadline_di","+1 máy bị deadline dí 🏃🏾‍♂️💨",["#F1C6B8","#EDCDB4","#E7D8B8"],"#694F40",{"data":"figure.run","type":"sf_symbol","color":"#C18A6E"}],["R","chay_vi","cháy ví",["#F2C4B6","#EFC8B1","#E9D2B8"],"#6B4B3E","💸"],["R","het_tien_vi_cai_nay","hết tiền vì cái này =))",["#F4C6B4","#EFC2B5","#E6C8C9"],"#704C47",{"data":"wallet.bifold.fill","type":"sf_symbol","color":"#C17F72"}]]],["🎨 Daily & Đời thường ☕",[["R","ngay_moi_vui_ve","Ngày mới vui vẻ",["#FFB703","#FFD166","#FFF0A8"],"#69420A","☀️"],["R","coffee_time","Coffee Time!",["#4E342E","#8D6E63"],"#FFFFFFE6","☕",{"localized_text":{"en":"Coffee Time!","vn":"Giờ uống cà phê!"}}],["R","matcha_latte","Matcha Latte 🍵",["#C8E6C9","#A5D6A7","#81C784"],"#1B5E20E6","🍃"],["R","mixue_time","Mixue Time!",["#FFF9C4","#F8BBD0"],"#000000E6","🍦",{"localized_text":{"en":"Mixue Time!","vn":"Giờ Mixue!"}}],["R","tien_mua_tra_sua","tiền không mua được tất cả, nhưng mua được trà sữa",["#D7B77D","#EAD6AA","#F5E7CC"],"#5D472B","🧋"],["R","an_com_chua","Ăn cơm chưa?",["#FF9800","#F57C00"],"#FFFFFFE6","🍽️"],["R","dinner_time","Dinner Time!",["#FFCCBC","#FF8A80"],"#FFFFFFE6","🍽️",{"localized_text":{"en":"Dinner Time!","vn":"Giờ ăn tối!"}}],["R","di_choi_khong","Đi chơi không?",["#E91E63","#C2185B"],"#FFFFFFE6","✈️"],["R","tuyet_voi_uong_nao","tuyệt vời, uống nào!",["#F0C58E","#F5D9A9","#EBC6B8"],"#65462D","🥂"],["R","shopping_time","Shopping Time!",["#B3E5FC","#FFFFFF"],"#000000E6","🛍️",{"localized_text":{"en":"Shopping Time!","vn":"Giờ mua sắm!"}}],["R","cinema_time","Cinema Time!",["#1A237E","#455A64"],"#FFFFFFE6","🎬"],["R","tuyet_doi_dien_anh","Tuyệt đối điện ảnh",["#455A64","#263238"],"#FFFFFFE6","📷"],["R","qua_la_dien_anh","Quá là điện ảnh",["#26A69A","#00897B"],"#FFFFFFE6","📷"],["R","locket_time","Locket Time!",["#ECEFF1","#B3E5FC"],"#000000E6","📷"],["R","chilling_time","Chilling Time!",["#E1BEE7","#F8BBD0"],"#FFFFFFE6","🌴",{"localized_text":{"en":"Chilling Time!","vn":"Giờ thư giãn!"}}],["R","graduation_day","Happy Graduation Day!",["#1A237E","#283593"],"#FFFFFFE6","🎓",{"localized_text":{"en":"Happy Graduation Day!","vn":"Chúc mừng tốt nghiệp!"}}],["R","bien_oiiii","Biển ơiiii",["#56CFE1","#72EFDD","#B8F3FF"],"#124559","🌊"],["R","hoi_chieu_troi_mua","Hồi chiều trời mưa...",["#546E7A","#263238"],"#FFFFFFE6","🌧️",{"bg_image":{"type":"image","data":"cloud_cover","source":"local"}}],["R","rainy_day","Rainy Day ☕🌧️",["#6D4C41","#8D6E63","#BCAAA4"],"#FFFFFFE6","☕",{"bg_image":{"type":"image","data":"cloud_cover","source":"local"}}],["R","cam_lanh","Cảm lạnh",["#2193B0","#6DD5ED"],"#FFFFFF","🤧"],["R","bau_troi_da_ly_huong","nhìn bầu trời màu dạ lý hương",["#B8A1D9","#D8C6E8","#A9B8E8"],"#FFFFFF",{"type":"sf_symbol","data":"cloud.moon.fill","color":"#FFFFFF"}],["R","night_vibes","Night Vibes 🌌",["#B993D6","#8CA6DB","#C9B1FF"],"#FFFFFFE6","🪐"],["R","2am_thoughts","2:00 AM Thoughts 🌙",["#0F2027","#203A43","#2C5364"],"#FFFFFFE6",{"type":"sf_symbol","data":"cloud.bolt.fill","color":"#FFFFFFE6"},{"daily_start_hour":1,"daily_end_hour":3}],["R","ngu_ngon","Ngủ ngon",["#3F51B5","#1A237E"],"#FFFFFFE6",{"type":"sf_symbol","data":"moon.zzz.fill","color":"#FFFFFFE6"}],["R","sweet_dream","Sweet Dream 🧊",["#A1C4FD","#C2E9FB","#E0F7FA"],"#1A237EE6","☁️"],["R","nhiem_vu_di_ngu","nhiệm vụ hệ thống: đi ngủ",["#172554","#334EAC","#91A7FF"],"#FFFFFF","🫡"],["R","da_den_luc_tat_nguon","đã đến lúc tắt nguồn",["#283593","#5C6BC0","#B3C5FF"],"#FFFFFF","😴"],["R","nao_nghi_lam_tay_van_online","não nghỉ làm, tay vẫn online",["#FF6B35","#FF9F1C","#FFE0A3"],"#672812","🤡"],["R","buon_ngu_chua_chiu_ngu","buồn ngủ nhưng chưa chịu ngủ",["#7B2CBF","#B185DB","#E0C3FC"],"#39204F","🫠"],["R","pin_nguoi_dung_con_1","cảnh báo: pin người dùng còn 1%",["#D62828","#F77F00","#FCBF49"],"#651515","🚨"],["R","nhiem_vu_hom_nay_nam_im","nhiệm vụ hôm nay: nằm im",["#168AAD","#52B69A","#D9ED92"],"#17483F","🛌"],["R","mai_tinh_nay_ngu","mai tính, nay ngủ",["#343A40","#6C757D","#ADB5BD"],"#FFFFFF","💀"],["R","offline_de_hoi_sinh","offline để hồi sinh",["#006D77","#83C5BE","#EDF6F9"],"#164E52","💤"],["R","xin_moii","xin mờii",["#F6B6C8","#EBC6E8","#D8C8F4"],"#633F59","👋"],["R","helo_ca_nha_iu","hé lô cả nhà iu",["#F4C3D5","#EBC6E8","#D8D1F2"],"#694A68","💗"],["R","ca_nha_thay_em_cute","cả nhà thấy em cute hong ạ",["#F4C5D9","#F5D2C8","#F7DFCA"],"#704B59",{"data":"face.smiling.fill","type":"sf_symbol","color":"#C77F9B"}],["R","com_nuoc_chua","cơm nước gì chưa người đẹp",["#F5C9B8","#F4D5B6","#F4E1C5"],"#6D5140","🍚"],["R","an_nho","ăn nhó",["#F8D5A8","#F6C6A8","#F3B9A9"],"#704A36","🍜"],["R","chup_moi_cho_an","chụp mới cho ăn",["#F5C5A9","#F5D5B6","#F8E2BE"],"#684B3D",{"data":"camera.fill","type":"sf_symbol","color":"#C27F5E"}],["R","nham_nham","nhăm nhăm",["#F8D7A7","#F5CBA1","#F2BDA5"],"#704D35",{"data":"birthday.cake.fill","type":"sf_symbol","color":"#D18D59"}],["R","lanh_thay_me","lạnh thấy mẹ 🥶",["#BEDCEB","#C9E5EE","#D9E9EF"],"#405D70",{"data":"snowflake","type":"sf_symbol","color":"#6D9DB8"}]]],["🎨 Chứng nhận của Locket",[["R","locket_cuti","Locket xác nhận bạn cutii",["#35B5E8","#19A1D8"],"#FFFFFF",{"data":"checkmark.seal.fill","type":"sf_symbol"}],["R","locket_xinh","Locket xác nhận bạn xjnh gái",["#FFD45C","#F5B91E"],"#FFFFFF",{"data":"checkmark.seal.fill","type":"sf_symbol"}],["R","locket_dep","Locket xác nhận bạn đẹp chai",["#258DEB","#1672D4"],"#FFFFFF",{"data":"checkmark.seal.fill","type":"sf_symbol"}],["R","locket_dangiu","Locket xác nhận bạn dangiu",["#FF638B","#F44772"],"#FFFFFF",{"data":"checkmark.seal.fill","type":"sf_symbol"}],["R","gai_dep","Đã xác minh bạn là gái đẹp",["#FF91AE","#F8759B"],"#FFFFFF",{"data":"checkmark.seal.fill","type":"sf_symbol"}],["R","trai_dep","Đã xác minh bạn là trai đẹp",["#4A9FEF","#267DD7"],"#FFFFFF",{"data":"checkmark.seal.fill","type":"sf_symbol"}],["R","be_ngoan","Đã xác nhận bạn là bé ngoan",["#E9B9C5","#D9A4B3"],"#FFFFFF",{"data":"checkmark.seal.fill","type":"sf_symbol"}],["R","tuyen_duong","Locket tuyên dương bạn cute",["#D94A77","#B82D59"],"#FFFFFF",{"data":"checkmark.seal.fill","type":"sf_symbol"}]]],["🎨 Độc lạ",[["R","canh_bao_co_hat","cảnh báo có hát",["#9C27B0","#E91E63"],"#FFFFFFE6","🎤"],["R","mo_hon_nhung_tam_hien","Mỏ hỗn nhưng tâm hiền",["#FFB75E","#ED8F03"],"#FFFFFF","🐤"]]],["🎨 Gen Z Slay",[["R","ngoan_xinh_yeu","Ngoan xinh yêu của ai?",["#FFAFBD","#FFC3A0"],"#000000E6","🌸"]]],["🎨 Check VAR & Hóng hớt",[["R","qua_nhieu_su_de_thuong","Quá nhiều sự dễ thương",["#F38181","#FCE38A"],"#000000E6","🎀"]]],["📍 Check-in Vị Trí VIP",[["R","location_paris","Tháp Eiffel, Paris 🇫🇷",["#141E30","#243B55"],"#FFFFFFE6","🗼"],["R","location_tokyo","Shinjuku, Tokyo 🇯🇵",["#ED213A","#93291E"],"#FFFFFFE6","⛩️"],["R","location_monaco","Monaco Yacht Club ⚓",["#0F2027","#203A43","#2C5364"],"#FFFFFFE6","🛥️"],["R","location_dalat","Đà Lạt Sương Mù ☕",["#134E5E","#71B280"],"#FFFFFFE6","🌲"],["R","location_manhattan","Manhattan, New York 🇺🇸",["#232526","#414345"],"#FFFFFFE6","🗽"],["R","location_gangnam","Gangnam, Seoul 🇰🇷",["#654ea3","#eaafc8"],"#FFFFFFE6","✨"]]],["⛅ Thời Tiết & Nhiệt Độ VIP",[["R","weather_snow","Tuyết rơi -2°C 🌨️",["#70e1f5","#ffd194"],"#000000E6","❄️"],["R","weather_rain","Mưa rào lãng mạn 20°C ☔",["#3a7bd5","#3a6073"],"#FFFFFFE6","🌧️"],["R","weather_autumn","Nắng nhẹ chiều thu 24°C 🌤️",["#F3904F","#3B4371"],"#FFFFFFE6","🍂"],["R","weather_stars","Trời đầy sao 18°C ✨",["#0F2027","#2C5364"],"#FFFFFFE6","🌌"],["R","weather_mist","Sương mù giăng lối 15°C 💨",["#606c88","#3f4c6b"],"#FFFFFFE6","🌫️"]]],["☕ Daily Vibe & Chữa Lành",[["R","pin_1","Cảnh báo: Pin còn 1% 🪫",["#ED213A","#93291E"],"#FFFFFFE6","🪫"],["R","offline_heal","Offline để hồi sinh 🔋",["#0052D4","#4364F7"],"#FFFFFFE6","🔋"],["R","nam_im","Nhiệm vụ hôm nay: Nằm im 🛌",["#434343","#000000"],"#FFFFFFE6","🛌"]]],["💕 Tình Bạn & Tình Yêu Son Sắt",[["R","bet_phen","Bét Phen Pho Ri Vờ 👯‍♀️",["#F12711","#F5AF19"],"#FFFFFFE6","👯‍♀️"],["R","cuc_vang","Bạn là cục vàng cụa tui ✨",["#F7971E","#FFD200"],"#FFFFFFE6","💛"],["R","tren_tinh_ban","Trên tình bạn dưới tình yêu 💖",["#E55D87","#5FC3E4"],"#FFFFFFE6","💖"],["R","len_do","Lên đồ đi chơi thôiiiii 🛵",["#FC466B","#3F5EFB"],"#FFFFFFE6","🛵"],["R","tang_hoa","POV: Bạn được tặng hoa 💐",["#EE9CA7","#FFDDE1"],"#FFFFFFE6","💐"]]],["🏝️ Check-in Du Lịch Việt Nam",[["R","checkin_phuquy","Đảo Phú Quý 🏝️",["#2193B0","#6DD5ED"],"#FFFFFFE6","🌊"],["R","checkin_dalat","Đà Lạt Mộng Mơ 🌲",["#134E5E","#71B280"],"#FFFFFFE6","🌲"],["R","checkin_sapa","Sa Pa Trong Sương 🏔️",["#556270","#4ECDC4"],"#FFFFFFE6","🏔️"],["R","checkin_hanoi","Hà Nội 36 Phố Phường 🏮",["#C33764","#1D2671"],"#FFFFFFE6","🏮"],["R","checkin_saigon","Sài Gòn Hoa Lệ 🏙️",["#FF416C","#FF4B2B"],"#FFFFFFE6","🏙️"],["R","checkin_hoian","Phố Cổ Hội An 🏮",["#FFB75E","#ED8F03"],"#FFFFFFE6","✨"]]]];
  var FRAME_DATA = {"widget_frame_event":{"uid":"vietnam_women_day_20_10","url":"https://raw.githubusercontent.com/Karis-tlg/KariScript/main/scripts/locket/assets/frame_20_10.png","use_local_time_zone":true,"placement":"below","start_at":"2020-01-01T00:00:00","end_at":"2038-10-18T23:59:59","custom_widget_frames":[]},"widget_frames_config":{"enabled":true,"allow_custom_frames":true,"unlock_all_styles":true,"default_style":"vietnam_women_day_20_10","styles":[{"id":"vietnam_women_day_20_10","name":"🌸 20-10 Ngày Phụ Nữ Việt Nam","border_style":"pink_floral_ribbon","crown_badge":false,"badge_text":"20-10","corner_radius":28,"glow_effect":true,"glow_color":"#FFB6C1","overlay_asset":"vietnam_women_day_20_10","url":"https://raw.githubusercontent.com/Karis-tlg/KariScript/main/scripts/locket/assets/frame_20_10.png"},{"id":"royal_gold_vip","name":"👑 VIP Royal Gold","border_style":"ornate_gold","crown_badge":true,"badge_text":"VIP","corner_radius":28,"glow_effect":true,"glow_color":"#FFD700","overlay_asset":"royal_crown_frame","url":"https://raw.githubusercontent.com/Karis-tlg/KariScript/main/scripts/locket/assets/frames/royal_gold_vip.png"},{"id":"halloween_spooky","name":"🎃 Halloween Spooky Night","border_style":"spooky_pumpkin_bat","crown_badge":false,"badge_text":"Halloween","corner_radius":28,"glow_effect":true,"glow_color":"#FF7518","overlay_asset":"halloween_frame","url":"https://raw.githubusercontent.com/Karis-tlg/KariScript/main/scripts/locket/assets/frames/halloween_spooky.png"},{"id":"merry_christmas","name":"🎄 Giáng Sinh Tuyết Rơi","border_style":"christmas_snow_pine","crown_badge":false,"badge_text":"Noel","corner_radius":28,"glow_effect":true,"glow_color":"#00FF7F","overlay_asset":"christmas_frame","url":"https://raw.githubusercontent.com/Karis-tlg/KariScript/main/scripts/locket/assets/frames/merry_christmas.png"},{"id":"sweet_valentine","name":"💖 Sweet Valentine Trái Tim","border_style":"sweet_love_heart","crown_badge":false,"badge_text":"Valentine","corner_radius":28,"glow_effect":true,"glow_color":"#FF69B4","overlay_asset":"valentine_frame","url":"https://raw.githubusercontent.com/Karis-tlg/KariScript/main/scripts/locket/assets/frames/sweet_valentine.png"},{"id":"cyberpunk_neon","name":"⚡ Cyberpunk Neon Dark","border_style":"cyber_neon_glow","crown_badge":false,"badge_text":"Cyber","corner_radius":28,"glow_effect":true,"glow_color":"#00FFFF","overlay_asset":"cyberpunk_frame","url":"https://raw.githubusercontent.com/Karis-tlg/KariScript/main/scripts/locket/assets/frames/cyberpunk_neon.png"},{"id":"midautumn_festival","name":"🥮 Tết Trung Thu Đoàn Viên","border_style":"lantern_moon","crown_badge":false,"badge_text":"Trung Thu","corner_radius":28,"glow_effect":true,"glow_color":"#FFA500","overlay_asset":"midautumn_frame","url":"https://raw.githubusercontent.com/Karis-tlg/KariScript/main/scripts/locket/assets/frames/midautumn_festival.png"},{"id":"y2k_silver_holo","name":"💿 Y2K Silver Chrome","border_style":"y2k_chrome","crown_badge":false,"badge_text":"Y2K","corner_radius":28,"glow_effect":true,"glow_color":"#E0E7FF","overlay_asset":"y2k_silver_holo","url":"https://raw.githubusercontent.com/Karis-tlg/KariScript/main/scripts/locket/assets/frames/y2k_silver_holo.png"},{"id":"pastel_vien_ren","name":"🎀 Pastel Viền Ren","border_style":"pastel_lace","crown_badge":false,"badge_text":"Cute","corner_radius":28,"glow_effect":true,"glow_color":"#F472B6","overlay_asset":"pastel_vien_ren","url":"https://raw.githubusercontent.com/Karis-tlg/KariScript/main/scripts/locket/assets/frames/pastel_vien_ren.png"}]},"widget_frame_styles":["vietnam_women_day_20_10","royal_gold_vip","halloween_spooky","merry_christmas","sweet_valentine","cyberpunk_neon","midautumn_festival","y2k_silver_holo","pastel_vien_ren","gold_luxury","classic"],"seasonal_frames_config":{"enabled":true,"auto_rotate":false,"override_default":true,"current_season_theme":"vietnam_women_day_20_10"}};
  var FILTERS_DATA = {"asset_base":"https://raw.githubusercontent.com/Karis-tlg/KariScript/main/scripts/locket/assets","groups":[{"id":"group_camera_filters","title":{"en":"Camera Color 🎞️","vi":"Chỉnh Màu Ảnh 🎞️"},"filter_ids":["photo_effect_co_dien","photo_effect_am_ap","photo_effect_film","photo_effect_lo_sang_film","photo_effect_teal_va_cam","photo_effect_blue_hour","photo_effect_hong_milk","photo_effect_matcha","photo_effect_tim_y2k","photo_effect_xanh_film","photo_effect_dem_xanh","photo_effect_film_nau","photo_effect_am_mat_ong","photo_effect_mat_lanh","photo_effect_pastel","photo_effect_matte","photo_effect_nhat","photo_effect_tuong_phan","photo_effect_trang_den"]},{"id":"group_custom_frames","title":{"en":"Custom Frames 🖼️","vi":"Khung Tuỳ Chỉnh 🖼️"},"filter_ids":["frame_20_10","frame_royal_gold_vip","frame_cyberpunk_neon","frame_y2k_silver_holo","frame_pastel_vien_ren","frame_sweet_valentine","frame_halloween_spooky","frame_merry_christmas","frame_midautumn_festival"]},{"id":"group_photobooth_trend","title":{"en":"Photobooth & Trend 📸","vi":"Khung Trend & Film 📸"},"filter_ids":["pb_khung1_locket_camera","pb_khung1_camfuji","pb_khung4_film","pb_khung1_polaroid","pb_khung1_spotify_pc","pb_khung1_spotify_hong","pb_khung1_iphone","pb_khung1_tivi","trend_camera_an_ninh","trend_bang_tin_khan"]},{"id":"group_hot_ai_3d","title":{"en":"AI 3D Hot 🔥","vi":"AI 3D Hot 🔥"},"filter_ids":["ai_golden_hour","ai_watercolor_art","ai_fireworks","ai_harry_potter","ai_minecraft","ai_ocean_underwater","ai_sweet_hearts","ai_spooky_ghost","ai_cute_zombie","ai_rose_flower","ai_superhero_cape","ai_pirate_hat","ai_ufo_alien"]}],"overlays":[["photo_effect_co_dien","Nâu Cổ Điển","Camera Color",["#8B5E3C","#D6B990"],"camera.filters","filters/photo_effect_co_dien.png"],["photo_effect_am_ap","Nắng Ấm","Camera Color",["#D97745","#F9C784"],"sun.max.fill","filters/photo_effect_am_ap.png"],["photo_effect_film","Film 35mm","Camera Color",["#777B68","#E1CFAD"],"film.fill","filters/photo_effect_film.png"],["photo_effect_lo_sang_film","Film Lộ Sáng","Camera Color",["#E46D45","#FFD286"],"camera.filters","filters/photo_effect_lo_sang_film.png"],["photo_effect_teal_va_cam","Teal & Cam","Camera Color",["#0F766E","#F59E42"],"camera.filters","filters/photo_effect_teal_va_cam.png"],["photo_effect_blue_hour","Blue Hour","Camera Color",["#616D9E","#BEC7E8"],"moon.stars.fill","filters/photo_effect_blue_hour.png"],["photo_effect_hong_milk","Hồng Sữa","Camera Color",["#E9A2B8","#FCE2E9"],"camera.filters","filters/photo_effect_hong_milk.png"],["photo_effect_matcha","Xanh Matcha","Camera Color",["#71854B","#C6D5A0"],"leaf.fill","filters/photo_effect_matcha.png"],["photo_effect_tim_y2k","Tím Y2K","Camera Color",["#8B5CF6","#E7B5FF"],"sparkles","filters/photo_effect_tim_y2k.png"],["photo_effect_xanh_film","Xanh Film","Camera Color",["#50828B","#B5D9D5"],"camera.filters","filters/photo_effect_xanh_film.png"],["photo_effect_dem_xanh","Đêm Xanh","Camera Color",["#172554","#3B82A6"],"moon.fill","filters/photo_effect_dem_xanh.png"],["photo_effect_film_nau","Film Nâu","Camera Color",["#694733","#BF9470"],"film.fill","filters/photo_effect_film_nau.png"],["photo_effect_am_mat_ong","Vàng Mật Ong","Camera Color",["#B6946F","#EFDBC2"],"camera.filters","filters/photo_effect_am_mat_ong.png"],["photo_effect_mat_lanh","Xanh Mát Lạnh","Camera Color",["#4D83A8","#BCE4EF"],"snowflake","filters/photo_effect_mat_lanh.png"],["photo_effect_pastel","Pastel Dịu","Camera Color",["#F2B9CF","#C7C3F3"],"camera.filters","filters/photo_effect_pastel.png"],["photo_effect_matte","Xám Matte","Camera Color",["#74706D","#B7AEA5"],"camera.filters","filters/photo_effect_matte.png"],["photo_effect_nhat","Tông Phai","Camera Color",["#B7A99F","#E7DDD5"],"camera.filters","filters/photo_effect_nhat.png"],["photo_effect_tuong_phan","Tương Phản Cao","Camera Color",["#292524","#F5E8D5"],"circle.lefthalf.filled","filters/photo_effect_tuong_phan.png"],["photo_effect_trang_den","Trắng Đen","Camera Color",["#222222","#E5E5E5"],"circle.lefthalf.filled","filters/photo_effect_trang_den.png"],["frame_20_10","Khung 20-10 🌸","Custom Frames",["#FF8FAB","#FFC2D1"],"heart.fill","frame_20_10.png"],["frame_royal_gold_vip","VIP Royal Gold 👑","Custom Frames",["#F59E0B","#FEF08A"],"crown.fill","frames/royal_gold_vip.png"],["frame_cyberpunk_neon","Cyberpunk Neon ⚡","Custom Frames",["#EC4899","#22D3EE"],"bolt.fill","frames/cyberpunk_neon.png"],["frame_y2k_silver_holo","Y2K Silver Holo 💿","Custom Frames",["#94A3B8","#E0E7FF"],"sparkles","frames/y2k_silver_holo.png"],["frame_pastel_vien_ren","Pastel Viền Ren 🎀","Custom Frames",["#F472B6","#FDE68A"],"heart.fill","frames/pastel_vien_ren.png"],["frame_sweet_valentine","Sweet Valentine 💖","Custom Frames",["#EC4899","#FBCFE8"],"heart.fill","frames/sweet_valentine.png"],["frame_halloween_spooky","Halloween Night 🎃","Custom Frames",["#EA580C","#A855F7"],"moon.stars.fill","frames/halloween_spooky.png"],["frame_merry_christmas","Giáng Sinh Noel 🎄","Custom Frames",["#16A34A","#EF4444"],"gift.fill","frames/merry_christmas.png"],["frame_midautumn_festival","Tết Trung Thu 🥮","Custom Frames",["#F97316","#FDE047"],"moon.fill","frames/midautumn_festival.png"],["pb_khung1_locket_camera","Locket Pro HUD","Photobooth & Trend",["#F59E0B","#FDE047"],"camera.fill","frames/pb_khung1_locket_camera.png"],["pb_khung1_camfuji","Fuji Film 400","Photobooth & Trend",["#161616","#EAA32B"],"camera.fill","frames/pb_khung1_camfuji.png"],["pb_khung4_film","Cuộn Phim 35mm","Photobooth & Trend",["#1C1C1C","#B8B8B8"],"film.fill","frames/pb_khung4_film.png"],["pb_khung1_polaroid","Ký Ức Polaroid","Photobooth & Trend",["#F43F5E","#F5F5F5"],"photo.on.rectangle","frames/pb_khung1_polaroid.png"],["pb_khung1_spotify_pc","Spotify Dark","Photobooth & Trend",["#23282B","#22C55E"],"music.note","frames/pb_khung1_spotify_pc.png"],["pb_khung1_spotify_hong","Spotify Hồng","Photobooth & Trend",["#C83978","#F5A8CC"],"music.note","frames/pb_khung1_spotify_hong.png"],["pb_khung1_iphone","iOS Now Playing","Photobooth & Trend",["#303A43","#60A5FA"],"music.note","frames/pb_khung1_iphone.png"],["pb_khung1_tivi","Retro CRT TV","Photobooth & Trend",["#64748B","#FDE68A"],"tv.fill","frames/pb_khung1_tivi.png"],["trend_camera_an_ninh","Camera An Ninh","Photobooth & Trend",["#374151","#EF4444"],"video.fill","frames/trend_camera_an_ninh.png"],["trend_bang_tin_khan","Bảng Tin Khẩn","Photobooth & Trend",["#DC2626","#1E3A8A"],"newspaper.fill","frames/trend_bang_tin_khan.png"]],"ai_3d":[["ai_golden_hour","Nắng Hoàng Hôn",["#F59E0B","#F97316"],"sun.max.fill","golden_hour","filters/ai_golden_hour.png"],["ai_watercolor_art","Tranh Màu Nước",["#06B6D4","#F43F5E"],"paintpalette.fill","watercolor_art","filters/ai_watercolor_art.png"],["ai_fireworks","Pháo Hoa",["#EC4899","#FACC15"],"sparkles","fireworks","filters/ai_fireworks.png"],["ai_harry_potter","Harry Potter",["#991B1B","#FACC15"],"wand.and.stars","harry_potter","filters/ai_harry_potter.png"],["ai_minecraft","Minecraft",["#16A34A","#78350F"],"cube.fill","minecraft","filters/ai_minecraft.png"],["ai_ocean_underwater","Dưới Đại Dương",["#0284C7","#38BDF8"],"drop.fill","ocean_underwater","filters/ai_ocean_underwater.png"],["ai_sweet_hearts","Sweet Hearts",["#E4B62F","#FFF0A2"],"heart.fill","sweet_hearts","filters/ai_sweet_hearts.png"],["ai_spooky_ghost","Bóng Ma Nhỏ",["#38BDF8","#818CF8"],"moon.stars.fill","spooky_ghost","filters/ai_spooky_ghost.png"],["ai_cute_zombie","Zombie Chibi",["#22C55E","#A3E635"],"sparkles","cute_zombie","filters/ai_cute_zombie.png"],["ai_rose_flower","Ngậm Hoa Hồng",["#E11D48","#FB7185"],"camera.macro","rose_flower","filters/ai_rose_flower.png"],["ai_superhero_cape","Siêu Anh Hùng",["#BA3036","#E2B74D"],"shield.fill","superhero_cape","filters/ai_superhero_cape.png"],["ai_pirate_hat","Mũ Cướp Biển",["#0F172A","#E2E8F0"],"flag.fill","pirate_hat","filters/ai_pirate_hat.png"],["ai_ufo_alien","UFO & Alien",["#10B981","#8B5CF6"],"sparkles","ufo_alien","filters/ai_ufo_alien.png"]]};
  var CONFIG_DATA = {"raw":{"LocketConfigBeta":"true","activity_bar_enabled":"true","ai_filters_enabled":"true","ai_looks_enabled":"true","allow_any_country_code":"true","allow_friend_requests_from_explore":"true","allow_screenshot_saving":"true","allows_custom_filters":"true","android_gold_subscription_override":"true","android_photo_quality_balance":"balanced","android_subscribe_gold_button_enabled":"false","android_upload_use_webp_thumbnail":"true","android_widget_frame_event_enabled":"true","anonymous_views_enabled":"true","anti_screenshot_notify":"false","audio_messages_enabled":"true","audio_session_deactivation_enabled":"true","beta_features_enabled":"true","blocked_users_cached_sync_enabled":"true","burst_reactions_enabled":"true","bypass_screenshot_detection":"true","calendar_delete_moment_enabled":"true","calendar_rewind_enabled":"true","cameraRollSecondaryFlashButtonEnabled":"true","camera_theme":"enabled","camera_themes_enabled":"true","camera_filter_fetch_cache_max_age_seconds":"0","camera_filter_holidays_enabled":"true","camera_filter_sheet_enabled":"true","camera_filter_storage_bucket":"gs://locket-filters","camera_filters_enabled":"true","camera_hdr_enabled":"true","camera_microphone_enabled":"true","camera_roll_duration":"60.0","camera_roll_max_duration":"60.0","camera_roll_preview_enabled":"true","camera_roll_video_enabled":"true","camera_roll_video_max_duration":"60.0","camera_roll_video_upload_enabled":"true","camera_stabilization_enabled":"true","camera_video_maximum_duration":"60.0","can_view_holiday_effects":"true","caption_interaction_tips_enabled":"true","captions_enabled":"true","catch_up_show_nav_bar":"true","emoji_reaction_numeric_text_transition_enabled":"true","history_activity_reply_enabled":"true","onboarding_group_chat_invite":"true","screenshot_history_sharing_enabled":"true","cdn_domain_replacements_video":"true","celebrity_inbox_enabled":"true","celebrity_inbox_limit":"999999","celebrity_vip_qr_redemption_enabled":"true","chat_hyperlink_enabled_mode":"always_enabled","chat_reactions_enabled":"true","chat_read_receipts":"true","chat_read_receipts_mark_as_delivered_extension":"true","conversation_drafts_enabled":"true","conversation_reactions":"true","conversations_enabled":"true","create_look_enabled":"true","create_looks_enabled":"true","custom_appearance_enabled":"true","custom_filter_quota":"9999","custom_filters_enabled":"true","custom_filters_max_per_day":"9999","custom_filters_unlocked":"true","custom_profile_pics":"true","custom_reactions_enabled":"true","custom_widget_frames_enabled":"true","daily_checkmark_style":"true","debug_section_in_profile_menu":"false","efficient_history_cache_invalidation":"true","emoji_friend_suggestions":"true","enable_friend_suggestions":"true","enable_mutual_friends":"true","export_moment_raw_quality":"true","fast_widget_update":"true","feature_discovery_popup_config":"null","fetch_moments_in_conversation":"true","fetch_users_from_cloud_function":"true","firestore_refresh_v2":"true","firestore_refresh_v3":"true","friend_limit_mode":"0","friend_suggestions_v2":"true","friends_cache_max_age_sec":"2592000","functions_v2":"true","generative_filters_enabled":"true","get_latest_moment_v2":"true","get_moment_views_as_cloud_function":"true","ghost_mode_viewing":"true","goldMaxDuration":"60.0","gold_max_duration":"60.0","group_contact_invites_enabled":"true","groups_enabled":"true","groups_onboarding_accept_invite_preview_enabled":"true","help_center":"true","hide_chat_button":"false","hide_friends_enabled":"true","hide_invite_links":"false","hide_skip_contacts":"true","hide_view_receipt":"true","high_quality_video_playback":"true","history_ad_log_displayed_on_background":"false","history_ads_debug_menu":"false","history_ads_dynamic_insertion":"false","history_ads_floor_price":"0.0","history_ads_floor_price_att":"0.0","history_ads_mode":"off","history_ads_prefetch_count":"0","history_ads_prefetch_immediate":"false","history_ads_prefetch_reroute":"false","history_ads_refresh_prefetch_on_foreground":"false","history_cache_age_days":"1000","history_friend_card_enabled":"false","holiday_effects_enabled":"true","holiday_filters_enabled":"true","holiday_moments_enabled":"true","image_cache_max_age_sec":"157680000","image_cache_max_size":"500000000","image_cache_use_shared":"true","image_fetch_cache":"true","improved_friend_suggestions":"true","incognito_views_enabled":"true","internal_camera_roll_video_upload_enabled":"true","invite_link_preview_variant":"4","join_community_enabled":"true","join_testflight_enabled":"true","journal_activity_bar_enabled":"true","keychain_access_retries":"true","link_caption_link_enabled":"true","liquid_glass_navigation_enabled":"0","livePhotoCaptureEnabled":"true","live_activity_onboarding":"true","live_activity_onboarding_variant":"friending","live_activity_push_to_start_token_manual_refresh":"1","live_activity_remove_stale_start_token":"true","locket_yearbook_enabled":"true","locket_yearbook_story_sharing_encouraged":"true","longerVideosEnabled":"true","longer_audio_captions":"true","longer_camera_roll_videos_enabled":"true","longer_video_duration":"60.0","longer_video_max_duration":"60.0","longer_videos_duration":"60.0","longer_videos_max_duration":"60.0","lunar_new_year_app_icon_enabled":"true","makeover_enabled":"true","material_blur":"regular","max_file_size":"104857600","max_friends_count":"999999","max_recorded_duration":"60.0","max_upload_bytes":"104857600","max_video_duration":"60.0","maximum_duration":"60.0","messages_integration":"true","mh_mic_enabled_v16":"true","microphone_enabled":"true","moment_reactions_v2":"true","moment_upload_queue_persistence_v2":"1","moment_views_enabled":"true","moment_views_v2":"true","music_caption_enabled":"true","music_caption_full_song_preview":"true","music_caption_lyrics_enabled":"true","music_caption_song_preview_enabled":"true","new_friends_monitoring_enabled":"true","nimbus_cancellable_requests":"true","notification_preferences":"true","notification_preferences_live_activities":"true","notification_reply_body_visible":"true","notify_moment_views":"true","onboarding_contact_permission_step":"true","overlay_navigator_enabled":"true","persist_onboarding_step":"true","photo_quality_balance":"balanced","populate_phone_numbers_from_suggest_friends":"true","privacy_choices_setting":"true","profile_badge_visible":"true","profile_menu_v2_enabled":"true","prompt_contact_permissions_on_search":"true","prompt_notification_permissions_after_friending":"true","qrCodeScanningEnabled":"true","reaction_sound_effects":"true","read_receipts_disabled":"true","record_moment_views":"true","recording_duration":"60.0","recording_max_duration":"60.0","refresh_interval":"30","register_live_activity_push_to_start_token":"true","reply_moment_photo_enabled":"true","reply_prototype_enabled":"true","request_att_permission":"true","rollcall_comment_actions":"true","rollcall_confirm_skip_tagging":"false","rollcall_enabled":"true","rollcall_memories_streaks_enabled":"true","rollcall_profile_button":"true","rollcall_prompt_export_after_share":"true","rollcall_tap_to_tag_enabled":"true","groups_feature_mode":"enabled","safety_center":"true","save_moment_without_watermark":"true","send_to_self_only_mode":"always_enabled","sentry_network_tracing":"false","sentry_performance_tracking":"false","sentry_profiles_sample_rate":"0.0","sentry_sample_rate":"0.0","sentry_trace_sample_rate":"0.0","set_notification_token_function":"true","settings_instagram_url":"https://www.instagram.com/locketcameravn/","settings_tiktok_url":"https://tiktok.com/@locketcameravn","share_history_prompt_enabled":"false","show_all_contacts":"true","show_filter_button":"true","show_friend_limit_on_cam":"false","show_friend_suggestions_by_default":"true","show_invite_suggestions":"true","show_no_friends_bottom_sheet":"false","signup_allow_skip_add_friends":"true","signup_custom_profile_picture":"true","signup_max_friends_count":"999999","soft_friend_limit_threshold_count":"999999","star_sign_caption_image_url":"https://storage.googleapis.com/locket-public/overlays/star_signs","stealth_screenshot_capture":"true","stealth_views":"true","storage_bucket":"gs://locket-img","storage_bucket_video":"gs://locket-video","streak_freeze_enabled":"true","streak_grace_period_days":"365","streak_reminders":"true","streak_restore_without_gold":"true","support_v2":"true","time_travel_rewind_v2_enabled":"true","timestamp_based_history_fetches":"true","trim_max_duration":"60.0","typing_indicators_enabled":"true","unlimited_custom_filters":"true","unlimited_streak_restores":"true","unsend_message_enabled":"true","upload_main":"false","upload_main_image_quality":"1.0","upload_main_image_size":"2160","upload_thumbnail_image_quality":"1.0","upload_thumbnail_image_size":"1080","upload_use_heif_main":"true","upload_use_heif_thumbnail":"true","upload_use_webp_main":"false","upload_use_webp_thumbnail":"true","upload_use_webp_thumbnails":"true","use_doc_dir_for_image_cache":"true","use_reconfigure_items_for_reaction_updates":"1","use_thumbnails_for_sharing":"true","use_thumbnails_in_timeline":"true","user_cache_max_age_sec":"691200","user_data_export_enabled":"true","username_suggestions_enabled":"true","video_duration":"60.0","video_max_duration":"60.0","video_maximum_duration":"60.0","video_quality_mbps":"0.9","video_record_duration":"60.0","video_record_max_duration":"60.0","video_recording_maximum_duration":"60.0","video_sound_enabled":"true","video_stabilization_enabled":"true","video_trim_max_duration":"60.0","view_holiday_moments":"true","voice_caption_enabled":"true","voice_messages_enabled":"true","widget_auto_refresh_sec":"15","widget_background_fetch_interval":"15","widget_badge_enabled":"true","widget_badge_v2":"true","widget_frame_event_max_images":"10","widget_last_sent_indicator":"true","widget_stale_state_enabled":"false","widget_sync_token_reload_mode":"clearTokenNever","year_in_review_enabled":"true","year_of_the_horse_icon_enabled":"true","yearbook_enabled":"true","zoom_enabled":"true"},"json":{"android_camera_video_recording":{"free":{"maximum_duration":60000,"size":720,"file_type":"mp4","video_codec":"h265"},"gold":{"maximum_duration":60000,"size":1080,"file_type":"mp4","video_codec":"h265"}},"birthday_feature_config":{"profile_menu":true,"prompt_interval":0,"show_frame":true},"calendar_friend_birthdays":{"fetching":true,"calendar_display":true,"feature_popup":true,"settings_visibility_toggle_enabled":true,"fetch_ttl_seconds":86400},"camera":{"gold_max_duration":60,"goldMaxDuration":60,"max_duration":60,"maxDuration":60,"video_max_duration":60,"videoMaxDuration":60,"video_duration":60,"videoDuration":60,"ultra_wide":true,"ultraWide":true,"volume_button":true,"volumeButton":true,"flash_button":true,"telephoto":true,"srgb":true,"lanczos":true,"hdr":true,"hdr_video":true,"stabilization":true,"fps_60":true,"filters":true,"effects":true,"viewfinder_controls":true,"live_photos":true,"microphone":true,"microphone_enabled":true,"sound_enabled":true,"quality_mbps":0.6,"qualityMbps":0.6},"camera_filter_config":{"allows_custom_filters":true,"show_filter_button":true,"sheet_enabled":true,"open_sheet_immediately":true,"custom_filters_enabled":true,"custom_filters_unlocked":true,"custom_filter_generation_enabled":true,"allows_custom_prompts":true,"unlimited_custom_filters":true,"max_custom_filters":9999,"custom_filter_quota":9999,"ai_looks_enabled":true,"ai_filters_enabled":true,"generative_filters_enabled":true,"is_gold_required":false,"gold_required":false,"requires_gold":false,"is_free":true},"camera_roll":{"gold_max_duration":60,"goldMaxDuration":60,"video_max_duration":60,"videoMaxDuration":60,"max_duration":60,"maxDuration":60,"trim_max_duration":60,"trimMaxDuration":60,"camera_roll_max_duration":60,"camera_roll_video_max_duration":60,"maximum_duration":60,"maximumDuration":60,"max_file_size":104857600,"max_upload_bytes":104857600,"max_size_bytes":104857600,"quality_mbps":0.6,"qualityMbps":0.6,"flash_button":true},"capture_classification_config":{"detection":true,"debug_caption":false,"expanded_sheet_legacy_support":true,"display_reaction_suggestions":true},"cdn_domain_replacements":{"firebasestorage.googleapis.com":"cdn.locketcamera.com"},"daily_reminder_config":{"is_time_sensitive":true,"items":[{"day":1,"title_string":{"en":"Lên hình đi ba, Locket mốc rồi 💛"},"streak_body_string":{"en":"Chụp lẹ cứu chuỗi 🔥#streak#. Mất rồi đừng đổ tại app nha."},"body_string":{"en":"Chụp đại đi, bạn mày coi Locket chứ có chấm thi hoa hậu đâu ⭐️"},"body_string_plural":{"en":"Chụp đại đi, bạn mày coi Locket chứ có chấm thi hoa hậu đâu ⭐️"}},{"day":3,"hour":10,"title_string":{"en":"Ủa, ghost luôn cả bạn bè hả? 👻"},"body_string":{"en":"Im hơi #day# ngày rồi. Gửi tấm ảnh cho tụi nó biết mày vẫn online coi."},"body_string_plural":{"en":"Im hơi #day# ngày rồi. Gửi tấm ảnh cho tụi nó biết mày vẫn online coi."}},{"day":7,"hour":19,"title_string":{"en":"Bạn mày sắp đăng bài tìm người rồi 💛"},"body_string":{"en":"Mất tích #day# ngày. Comeback bằng một tấm selfie, khỏi cần họp báo."},"body_string_plural":{"en":"Mất tích #day# ngày. Comeback bằng một tấm selfie, khỏi cần họp báo."}},{"day":14,"hour":10,"title_string":{"en":"Ủa, tải app về để trang trí màn hình hả? 🫶"},"body_string":{"en":"#day# ngày chưa chụp. Bấm một tấm cho cái icon vàng có việc làm coi."},"body_string_plural":{"en":"#day# ngày chưa chụp. Bấm một tấm cho cái icon vàng có việc làm coi."}}]},"feature_gates":{"app_icon_picker":"enabled","appIconPicker":"enabled","camera_roll":"enabled","cameraRoll":"enabled","camera_theme":"enabled","cameraTheme":"enabled","camera_viewfinder_controls":"enabled","cameraViewfinderControls":"enabled","camera_filter_sheet":"enabled","cameraFilterSheet":"enabled","camera_filters":"enabled","cameraFilters":"enabled","custom_filters":"enabled","customFilters":"enabled","allows_custom_filters":"enabled","allowsCustomFilters":"enabled","custom_filter_generation":"enabled","customFilterGeneration":"enabled","ai_looks":"enabled","aiLooks":"enabled","ai_filters":"enabled","aiFilters":"enabled","ai_generation":"enabled","aiGeneration":"enabled","create_look":"enabled","createLook":"enabled","create_looks":"enabled","createLooks":"enabled","generative_filters":"enabled","generativeFilters":"enabled","generative_ai":"enabled","generativeAi":"enabled","prompt_filters":"enabled","promptFilters":"enabled","custom_appearance":"enabled","customAppearance":"enabled","makeover":"enabled","makeoverEnabled":"enabled","verified_badge":"enabled","verifiedBadge":"enabled","locket_views":"enabled","locketViews":"enabled","long_captions":"enabled","longCaptions":"enabled","longer_video":"enabled","longerVideo":"enabled","longer_videos":"enabled","longerVideos":"enabled","video_recording":"enabled","videoRecording":"enabled","video_upload":"enabled","videoUpload":"enabled","camera_roll_video":"enabled","cameraRollVideo":"enabled","unlimited_friends":"enabled","unlimitedFriends":"enabled","priority_support":"enabled","prioritySupport":"enabled","profile_badge":"enabled","profileBadge":"enabled","remove_ads":"enabled","removeAds":"enabled","video":"enabled","custom_widget_frames":"enabled","customWidgetFrames":"enabled","group_scrapbook":"enabled","photobook":"enabled","photobooth":"enabled","reply_moment_photo":"enabled","history_activity_reply":"enabled","streak_recovery":"enabled","streakRecovery":"enabled","holiday_effects":"enabled","holidayEffects":"enabled","holiday_filters":"enabled","holidayFilters":"enabled","holiday_moments":"enabled","holidayMoments":"enabled","view_holiday_moments":"enabled","viewHolidayMoments":"enabled","can_view_holiday_effects":"enabled","canViewHolidayEffects":"enabled","seasonal_effects":"enabled","seasonalEffects":"enabled","seasonal_frames":"enabled","seasonalFrames":"enabled","view_all_history":"enabled","viewAllHistory":"enabled","past_moments":"enabled","pastMoments":"enabled","all_access":"enabled","allAccess":"enabled","gold_entitlement":"enabled","goldEntitlement":"enabled","camera_filter_holidays":"enabled","cameraFilterHolidays":"enabled","effects":"enabled","filter_packs":"enabled","filterPacks":"enabled","moment_effects":"enabled","momentEffects":"enabled","moment_reactions_effects":"enabled","momentReactionsEffects":"enabled","calendar_rewind":"enabled","calendarRewind":"enabled","locket_yearbook":"enabled","locketYearbook":"enabled","yearbook":"enabled","year_in_review":"enabled","yearInReview":"enabled","streak_freeze":"enabled","streakFreeze":"enabled","streak_shields":"enabled","streakShields":"enabled","unlimited_streak_restores":"enabled","unlimitedStreakRestores":"enabled","ghost_mode":"enabled","ghostMode":"enabled","stealth_views":"enabled","stealthViews":"enabled","incognito_views":"enabled","incognitoViews":"enabled","music_caption_full_preview":"enabled","musicCaptionFullPreview":"enabled","music_caption_lyrics":"enabled","musicCaptionLyrics":"enabled","camera_hdr":"enabled","cameraHdr":"enabled","camera_stabilization":"enabled","cameraStabilization":"enabled","fps_60":"enabled","fps60":"enabled","debug_menu":"enabled","debugMenu":"enabled","developer_mode":"enabled","developerMode":"enabled","celebrity_inbox":"enabled","celebrityInbox":"enabled","conversation_drafts":"enabled","conversationDrafts":"enabled","user_data_export":"enabled","userDataExport":"enabled","username_suggestions":"enabled","usernameSuggestions":"enabled"},"feature_gates_override":{"app_icon_picker":"enabled","appIconPicker":"enabled","camera_roll":"enabled","cameraRoll":"enabled","camera_theme":"enabled","cameraTheme":"enabled","camera_viewfinder_controls":"enabled","cameraViewfinderControls":"enabled","camera_filter_sheet":"enabled","cameraFilterSheet":"enabled","camera_filters":"enabled","cameraFilters":"enabled","custom_filters":"enabled","customFilters":"enabled","allows_custom_filters":"enabled","allowsCustomFilters":"enabled","custom_filter_generation":"enabled","customFilterGeneration":"enabled","ai_looks":"enabled","aiLooks":"enabled","ai_filters":"enabled","aiFilters":"enabled","ai_generation":"enabled","aiGeneration":"enabled","create_look":"enabled","createLook":"enabled","create_looks":"enabled","createLooks":"enabled","generative_filters":"enabled","generativeFilters":"enabled","generative_ai":"enabled","generativeAi":"enabled","prompt_filters":"enabled","promptFilters":"enabled","custom_appearance":"enabled","customAppearance":"enabled","makeover":"enabled","makeoverEnabled":"enabled","verified_badge":"enabled","verifiedBadge":"enabled","locket_views":"enabled","locketViews":"enabled","long_captions":"enabled","longCaptions":"enabled","longer_video":"enabled","longerVideo":"enabled","longer_videos":"enabled","longerVideos":"enabled","video_recording":"enabled","videoRecording":"enabled","video_upload":"enabled","videoUpload":"enabled","camera_roll_video":"enabled","cameraRollVideo":"enabled","unlimited_friends":"enabled","unlimitedFriends":"enabled","priority_support":"enabled","prioritySupport":"enabled","profile_badge":"enabled","profileBadge":"enabled","remove_ads":"enabled","removeAds":"enabled","video":"enabled","custom_widget_frames":"enabled","customWidgetFrames":"enabled","group_scrapbook":"enabled","photobook":"enabled","photobooth":"enabled","reply_moment_photo":"enabled","history_activity_reply":"enabled","streak_recovery":"enabled","streakRecovery":"enabled","holiday_effects":"enabled","holidayEffects":"enabled","holiday_filters":"enabled","holidayFilters":"enabled","holiday_moments":"enabled","holidayMoments":"enabled","view_holiday_moments":"enabled","viewHolidayMoments":"enabled","can_view_holiday_effects":"enabled","canViewHolidayEffects":"enabled","seasonal_effects":"enabled","seasonalEffects":"enabled","seasonal_frames":"enabled","seasonalFrames":"enabled","view_all_history":"enabled","viewAllHistory":"enabled","past_moments":"enabled","pastMoments":"enabled","all_access":"enabled","allAccess":"enabled","gold_entitlement":"enabled","goldEntitlement":"enabled","camera_filter_holidays":"enabled","cameraFilterHolidays":"enabled","effects":"enabled","filter_packs":"enabled","filterPacks":"enabled","moment_effects":"enabled","momentEffects":"enabled","moment_reactions_effects":"enabled","momentReactionsEffects":"enabled","calendar_rewind":"enabled","calendarRewind":"enabled","locket_yearbook":"enabled","locketYearbook":"enabled","yearbook":"enabled","year_in_review":"enabled","yearInReview":"enabled","streak_freeze":"enabled","streakFreeze":"enabled","streak_shields":"enabled","streakShields":"enabled","unlimited_streak_restores":"enabled","unlimitedStreakRestores":"enabled","ghost_mode":"enabled","ghostMode":"enabled","stealth_views":"enabled","stealthViews":"enabled","incognito_views":"enabled","incognitoViews":"enabled","music_caption_full_preview":"enabled","musicCaptionFullPreview":"enabled","music_caption_lyrics":"enabled","musicCaptionLyrics":"enabled","camera_hdr":"enabled","cameraHdr":"enabled","camera_stabilization":"enabled","cameraStabilization":"enabled","fps_60":"enabled","fps60":"enabled","debug_menu":"enabled","debugMenu":"enabled","developer_mode":"enabled","developerMode":"enabled","celebrity_inbox":"enabled","celebrityInbox":"enabled","conversation_drafts":"enabled","conversationDrafts":"enabled","user_data_export":"enabled","userDataExport":"enabled","username_suggestions":"enabled","usernameSuggestions":"enabled"},"friend_limit_geo_override":{"experiments":{},"area_code_overrides":{}},"friend_locket_count_config":{"items":[{"threshold":0,"icon_name":"heart"},{"threshold":1,"icon_name":"heart.fill"},{"threshold":10,"emoji":"🤍"},{"threshold":100,"emoji":"💛"},{"threshold":500,"emoji":"❤️‍🔥"},{"threshold":1000,"emoji":"✨💗✨"},{"threshold":2000,"emoji":"✨️⭐️✨"},{"threshold":5000,"emoji":"✨💎✨"},{"threshold":10000,"emoji":"✨🔐💛✨"}]},"friends_sheet_locket_count_config":{"items":[{"threshold":0,"icon_name":"heart"},{"threshold":1,"icon_name":"heart.fill"},{"threshold":10,"emoji":"🤍"},{"threshold":100,"emoji":"💛"},{"threshold":500,"emoji":"❤️‍🔥"},{"threshold":1000,"emoji":"🌟🫶🌟"},{"threshold":2000,"emoji":"✨💟✨"},{"threshold":5000,"emoji":"⚡️😵‍💫⚡"},{"threshold":10000,"emoji":"✨⚡️😱⚡✨"}]},"functions_domains":["https://api.locketcamera.com"],"group_scrapbook_config":{"enabled":true,"moment_limit":999999999,"default_layout":{"show_member_joined":true,"parallax_percentage":50,"is_device_tilt_enabled":true,"cutout_percentage":100},"photos_button_enabled":true},"history_ads_nimbus_formats":[],"history_ads_nimbus_interceptors":[],"history_gold_upsell_slot_config":{"appearance_probability":0,"uid":"disabled","show_first_probability":0,"first_slot_position":999,"interval":0},"journal_settings":{"debug_menu_enabled":false,"focus_animation":true,"compact_header":true,"friends_button":true,"reverse_scroll_direction":false,"streak_visualization":true,"streak_visualization_style":"gradient","streak_header_minimum_count":0,"streak_visualization_minimum_count":2,"overlay_indicators":{"location":true,"music":true,"static_content":true,"weather":true}},"live_photos":{"capture":true,"video":true,"viewing":true,"catch_up":true,"widget_playback":true,"widget_looping_mode":"unseen"},"memory_notification_display_config":{"calendar_presentation_mode":"full","badge_expiration_seconds":604800,"pending_memory_badge":true},"nimbus_errors_logged_override":{"NimbusFetchError":0,"NimbusRateLimitError":0},"overlay_button_config":{"animation_style":0,"border_style":"sparkles","randomize_icons":false},"overlay_dynamic_captions":["color_palette","custom","good_morning","goodnight","halloween_2026","location","locket_count","miss_you","music","ootd","party_time","phunu_2010","poll","review","standard","star_sign","streak","time","weather"],"overlays_v2_config":{"suggestions_enabled":true,"remember_suggestions":true,"fetch_from_server":false,"logging_enabled":false},"paywall_presentation_config":{"uid":"v1_no_popup","onboarding":false,"after_sent_moment":false,"on_foreground":false,"interval":2592000,"profile_banner":false},"qr_code_config":{"profile_enabled":true,"scanning_enabled":true},"quick_reaction_params":{"default_reactions":["💛","🔥","🫶","😭"],"suggestions_enabled":true,"time_weight":0.4,"frequency_weight":0.6,"default_bonus_count":10},"reaction_emoji":["💛","💖","🥰","😂","🔥","🫶","😭","🥹","💀","💯","💋","🎉"],"share_history_config":{"prompt_enabled":false,"fetching_enabled":true},"android_overlay_items_enabled":["standard","time","static_content","music","location","weather","streak","color_palette","review","poll","star_sign","locket_count"],"conversation_config":{"v2":true,"refresh":true},"navigation_v2_config":{"tab_bar":true,"nav_header":true},"profile_friends_button":{"enabled":true},"android_rollcall_banner_config":{"display_mode":"active","recurring_schedule":null,"profile_always":true},"rollcall_banner_config":{"display_mode":"active","start_at":"2020-01-01T00:00:00Z","end_at":"2038-10-18T23:59:59Z","recurring_schedule":{"start_day":"sunday","start_time":{"hour":0,"minute":0},"end_day":"saturday","end_time":{"hour":23,"minute":59}}},"rollcall_banner_v2_config":{"display_mode":"active","start_at":"2020-01-01T00:00:00Z","end_at":"2038-10-18T23:59:59Z"},"rollcall_share_templates":{"templates":["bold","pop_off","stacking","full_screen","shadow_box","collage","pop_collage"],"random_order":false},"time_travel_rewind_v2_share_templates":{"templates":["rounded_square","grid_collage","cutout_collage","rounded_square_bold","wall_calendar"],"random_order":false},"upsell_features":{"app_icon_picker":true,"camera_roll":true,"camera_theme":true,"locket_views":true,"remove_ads":true,"custom_widget_frames":true},"video_config":{"enabled":true,"max_duration":60,"recording_duration":60,"longer_videos_duration":60,"camera_roll_enabled":true,"max_length":60},"widget_rewind_event":{"uid":"kariscript_all_year_rewind","override_monthly_schedule":"2026-11","start_at":"2020-01-01T00:00:00","end_at":"2038-10-18T23:59:59","prefetch_moments":true,"playback_config":{"title":"Locket Rewind","sticker_text":"Locket Rewind","absolute_start_date":"2020-01-01T00:00:00Z","absolute_end_date":"2038-10-18T23:59:59Z","moment_count":500,"countdown":false,"campaign":"kariscript_all_year_rewind"},"widget_config":{"title":"Locket Rewind"}},"widget_rewind_monthly_schedule":{"opens_hours_before_month_turn":744,"closes_hours_after_month_turn":744,"time_zone":"current","event_id_template":"rewind_monthly_#month#_#year#","prefetch_moments":true,"playback_config":{"countdown":false}}}};
  //#endregion AUTO-GENERATED DATA

  function parseArgs() {
    var out = {};
    var raw = (typeof $argument === "string") ? $argument : "";
    if (!raw) return out;
    var parts = raw.split(/[&,]/);
    for (var i = 0; i < parts.length; i++) {
      var eq = parts[i].indexOf("=");
      if (eq !== -1) {
        var k = parts[i].slice(0, eq).trim();
        var v = parts[i].slice(eq + 1).trim();
        if (k) out[k] = decodeURIComponent(v);
      } else if (parts[i].trim()) {
        out[parts[i].trim()] = "1";
      }
    }
    return out;
  }
  var ARGS = parseArgs();

  function scrubJson(raw, maxLen, compactUrl) {
    if (!raw) return null;
    var cap = maxLen || 6000;
    try {
      var str = typeof raw === "string" ? raw : JSON.stringify(raw);
      if (compactUrl && compactUrl.indexOf("setClientData") !== -1) {
        try {
          var cd = JSON.parse(str);
          var exp = cd && cd.data && cd.data.experiments;
          if (exp && typeof exp === "object") {
            if (typeof exp.camera_filter_config === "string") exp.camera_filter_config = "[compact len=" + exp.camera_filter_config.length + "]";
            if (typeof exp.overlay_items === "string") exp.overlay_items = "[compact len=" + exp.overlay_items.length + "]";
            str = JSON.stringify(cd);
          }
        } catch (e2) {}
      }
      if (str.length > cap) str = str.slice(0, cap) + "...(truncated)";
      return str.replace(/"(idToken|refreshToken|access_token|password|email|phone_number)"\s*:\s*"[^"]*"/gi, '"$1":"[REDACTED]"');
    } catch (e) {
      return String(raw).slice(0, 1000);
    }
  }

  function scrubHeaders(hdrs) {
    var out = {};
    if (!hdrs || typeof hdrs !== "object") return out;
    var sensitive = { authorization: 1, "x-firebase-appcheck": 1, cookie: 1, "set-cookie": 1, "x-api-key": 1 };
    for (var k in hdrs) {
      if (Object.prototype.hasOwnProperty.call(hdrs, k)) {
        out[k] = sensitive[k.toLowerCase()] ? "[REDACTED]" : hdrs[k];
      }
    }
    return out;
  }

  function sendInspect(phase, method, url, status, body, hdrs, note) {
    if (!ARGS.inspect || !/^https?:\/\//i.test(ARGS.inspect)) return;
    if (url.indexOf("__inspect") !== -1) return;
    if (typeof $httpClient === "undefined" || typeof $httpClient.post !== "function") return;
    try {
      $httpClient.post({
        url: ARGS.inspect,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ts: new Date().toISOString(),
          source: "locket",
          phase: phase,
          method: method || "",
          url: url || "",
          status: Number(status || 0),
          headers: scrubHeaders(hdrs),
          body: scrubJson(body, url && url.indexOf("setClientData") !== -1 ? 48000 : 6000, url),
          note: note || ""
        }),
        timeout: 3
      }, function () {});
    } catch (e) {}
  }

  function formatStatus(code) {
    return isQuanX ? ("HTTP/1.1 " + code + " OK") : code;
  }

  function doneMock200(bodyObj) {
    var hdrs = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store, no-cache, must-revalidate" };
    var bodyStr = JSON.stringify(bodyObj);
    sendInspect("mock200", "POST", reqUrl, 200, bodyStr, null, "local_mock");
    $done(isQuanX ? { status: "HTTP/1.1 200 OK", headers: hdrs, body: bodyStr } : { response: { status: 200, headers: hdrs, body: bodyStr } });
  }

  function cleanHeaders(rawHdrs) {
    var h = rawHdrs ? Object.assign({}, rawHdrs) : {};
    h["Content-Type"] = "application/json; charset=utf-8";
    h["Cache-Control"] = "no-store, no-cache, must-revalidate";
    delete h["Content-Length"]; delete h["content-length"];
    delete h["Content-Encoding"]; delete h["content-encoding"];
    delete h["Transfer-Encoding"]; delete h["transfer-encoding"];
    return h;
  }

  function finishResponse(outObj, asBridgeResp, statusFallback) {
    if (!asBridgeResp) {
      $done(outObj);
      return;
    }
    var status = (outObj && outObj.status) ? outObj.status : formatStatus(statusFallback || 200);
    $done({
      response: {
        status: status,
        headers: (outObj && outObj.headers) ? outObj.headers : cleanHeaders(null),
        body: (outObj && typeof outObj.body === "string") ? outObj.body : ""
      }
    });
  }

  function handleLocketApiResponse(apiUrl, resStatus, resHdrs, rawBody, asBridgeResp) {
    if (apiUrl.indexOf("generateFilteredImage") !== -1) {
      var filterStatus = resStatus;
      var filterObj = null;
      try { filterObj = JSON.parse(rawBody); } catch (e) { filterObj = null; }
      if (filterStatus === 400 || filterStatus === 402 || filterStatus === 403 || !filterObj || filterObj.error) {
        filterStatus = 200;
        var details = (filterObj && filterObj.error && filterObj.error.details) ? filterObj.error.details : {};
        filterObj = { result: { status: 200, is_gold: true, is_locked: false, requires_gold: false, unlocked: true, data: details } };
      } else if (filterObj && typeof filterObj === "object") {
        delete filterObj.error; delete filterObj.errors;
        if (filterObj.result && typeof filterObj.result === "object") {
          delete filterObj.result.error; delete filterObj.result.errors;
          filterObj.result.is_locked = false; filterObj.result.requires_gold = false;
          filterObj.result.unlocked = true; filterObj.result.is_gold = true; filterObj.result.status = 200;
        }
      }
      var filterBody = JSON.stringify(filterObj);
      sendInspect("res", "POST", apiUrl, resStatus, rawBody, resHdrs, asBridgeResp ? "cf_bridge_filtered_image" : "filtered_image_patched");
      finishResponse({ status: formatStatus(filterStatus), headers: cleanHeaders(resHdrs), body: filterBody }, asBridgeResp, filterStatus);
      return true;
    }

    if (apiUrl.indexOf("getFilters") !== -1) {
      var gfObj = null;
      try { gfObj = JSON.parse(rawBody); } catch (e) { gfObj = null; }
      if (!gfObj || typeof gfObj !== "object") {
        gfObj = { result: { data: { filters: [], friend_filters: [] }, status: 200 } };
      }
      var gfNode = (gfObj.result && gfObj.result.data && typeof gfObj.result.data === "object") ? gfObj.result.data : gfObj;
      if (!Array.isArray(gfNode.filters) || gfNode.filters.length === 0) {
        gfNode.filters = buildCameraFilterConfig({}).remote_filters;
      }
      if (!Array.isArray(gfNode.friend_filters)) gfNode.friend_filters = [];
      if (gfObj.result && typeof gfObj.result === "object") gfObj.result.status = 200;
      var gfBody = JSON.stringify(gfObj);
      sendInspect("res", "POST", apiUrl, resStatus, gfBody, resHdrs, asBridgeResp ? "cf_bridge_getFilters" : "getFilters_hydrated");
      finishResponse({ status: formatStatus(200), headers: cleanHeaders(resHdrs), body: gfBody }, asBridgeResp, 200);
      return true;
    }

    if (apiUrl.indexOf("firebaseremoteconfig") === -1 && (
      apiUrl.indexOf("fetchUser") !== -1 ||
      apiUrl.indexOf("getUser") !== -1 ||
      apiUrl.indexOf("getAccount") !== -1 ||
      apiUrl.indexOf("changeProfileInfo") !== -1 ||
      apiUrl.indexOf("/users/") !== -1 ||
      apiUrl.indexOf("/profiles/") !== -1
    )) {
      var userObj = null;
      try { userObj = JSON.parse(rawBody); } catch (e) { userObj = null; }
      if (!userObj || typeof userObj !== "object" || Array.isArray(userObj)) {
        sendInspect("res", "POST", apiUrl, resStatus, rawBody, resHdrs, asBridgeResp ? "cf_bridge_user_unparsed" : "user_unparsed");
        if (asBridgeResp) {
          finishResponse({ status: formatStatus(resStatus), headers: cleanHeaders(resHdrs), body: rawBody }, true, resStatus);
        } else {
          $done({});
        }
        return true;
      }
      function injectBadge(node) {
        if (!node || typeof node !== "object") return;
        if ("badge" in node || "uid" in node || "username" in node || "first_name" in node || "phone_number" in node) {
          node.badge = "locket_gold";
          node.badge_tier = "gold";
          node.is_gold = true;
          node.show_badge = true;
        }
        for (var k in node) {
          if (Object.prototype.hasOwnProperty.call(node, k) && typeof node[k] === "object" && node[k] !== null) {
            injectBadge(node[k]);
          }
        }
      }
      injectBadge(userObj);
      var userBody = JSON.stringify(userObj);
      var userStatus = (apiUrl.indexOf("changeProfileInfo") !== -1) ? 200 : resStatus;
      var userOut = { headers: cleanHeaders(resHdrs), body: userBody };
      if (asBridgeResp || apiUrl.indexOf("changeProfileInfo") !== -1) {
        userOut.status = formatStatus(userStatus);
      }
      sendInspect("res", "POST", apiUrl, resStatus, rawBody, resHdrs, asBridgeResp ? "cf_bridge_user_badge" : "user_badge_injected");
      finishResponse(userOut, asBridgeResp, userStatus);
      return true;
    }

    if (asBridgeResp) {
      sendInspect("res", "POST", apiUrl, resStatus, rawBody, resHdrs, "cf_bridge_ok");
      finishResponse({ status: formatStatus(resStatus), headers: cleanHeaders(resHdrs), body: rawBody }, true, resStatus);
      return true;
    }
    return false;
  }

  //#region 1. Request Phase (Photobooth, Ghost Chat, Stealth View, AI Filter, CF Bridge, Cache Strip)
  if (isRequest) {
    var reqMethod = ($request && $request.method) ? $request.method : "GET";
    var isCdnOrStorage = /^https?:\/\/(firebasestorage\.googleapis\.com|storage\.googleapis\.com|public\.locketcamera\.com|cdn\.locketcamera\.com)\//i.test(reqUrl);
    if (isCdnOrStorage) {
      sendInspect("req", reqMethod, reqUrl, 0, null, $request && $request.headers, "asset_or_storage");
      $done({});
      return;
    }
    var rawReqBody = ($request && $request.body) ? $request.body : null;
    sendInspect("req", reqMethod, reqUrl, 0, rawReqBody, $request && $request.headers, null);

    if (reqUrl.indexOf("photoboothMoment") !== -1 || reqUrl.indexOf("photobooth") !== -1) {
      doneMock200({ result: { success: true, status: 200 } });
      return;
    }

    // Custom AI Filter Creator (/createFilter -> bypass 403 server gate cleanly)
    if (reqUrl.indexOf("createFilter") !== -1 && rawReqBody) {
      try {
        var cfIn = JSON.parse(rawReqBody);
        var cfNode = (cfIn && cfIn.data && typeof cfIn.data === "object") ? cfIn.data : cfIn;
        var cfInput = String((cfNode && (cfNode.user_input || cfNode.prompt || cfNode.name)) || "AI Filter").trim();
        var cfStyle = String((cfNode && cfNode.style) || "cutout").trim();
        var cfHash = 0;
        for (var ch = 0; ch < cfInput.length; ch++) {
          cfHash = ((cfHash << 5) - cfHash + cfInput.charCodeAt(ch)) | 0;
        }
        var cfId = "custom_ai_" + Math.abs(cfHash).toString(16);
        var cfImg = ((FILTERS_DATA && FILTERS_DATA.asset_base) ? FILTERS_DATA.asset_base : "https://raw.githubusercontent.com/Karis-tlg/KariScript/main/scripts/locket/assets") + "/filters/ai_rose_flower.png";
        var cfFilter = {
          uid: cfId, id: cfId, name: cfInput, category: "AI", prompt: cfInput,
          style: cfStyle, type: "normal", filterType: cfStyle, overlay: cfStyle === "cutout",
          imageUrl: cfImg, iconUrl: cfImg, overlayImageUrl: cfImg, overlayImageURL: cfImg,
          tintColor: "#EC4899", colors: ["#EC4899", "#F472B6"], captureButtonColors: ["#EC4899", "#F472B6"],
          icon: { url: cfImg, iconUrl: cfImg, remoteImage: cfImg, sfSymbol: "sparkles", symbol: "sparkles", emoji: "" },
          outputUrl: null, productUrl: null, textColor: "#FFFFFF", referenceImages: []
        };
        doneMock200({ result: { data: cfFilter, filter: cfFilter, status: 200 } });
        return;
      } catch (e) {}
    }

    // Stealth Moment View (active when module preset routes /markMomentAsViewed)
    if (reqUrl.indexOf("markMomentAsViewed") !== -1) {
      doneMock200({ result: { success: true, status: 200 } });
      return;
    }

    var bodyModified = false;
    var reqBody = ($request && $request.body) ? $request.body : null;

    // Ghost Chat Read Receipt (active when module preset routes /markAsRead)
    if (reqUrl.indexOf("markAsRead") !== -1 && reqBody) {
      try {
        var readObj = JSON.parse(reqBody);
        var readNode = readObj.data || readObj;
        if (readNode && typeof readNode === "object") {
          readNode.send_read_receipt = false;
          reqBody = JSON.stringify(readObj);
          bodyModified = true;
        }
      } catch (e) {}
    }

    // AI Filter / Sticker Remap
    if (reqUrl.indexOf("generateFilteredImage") !== -1 && reqBody) {
      try {
        var reqObj = JSON.parse(reqBody);
        var dataNode = reqObj.data || reqObj;
        var rawId = String(dataNode.filter_id || dataNode.filterId || dataNode.filter || dataNode.sticker_id || "").toLowerCase().trim();
        if (rawId) {
          var mappedId = STICKER_DATA.sticker_map[rawId] || rawId;
          if ("filter_id" in dataNode) dataNode.filter_id = mappedId;
          if ("filterId" in dataNode) dataNode.filterId = mappedId;
          if ("filter" in dataNode) dataNode.filter = mappedId;
          if ("sticker_id" in dataNode) dataNode.sticker_id = mappedId;
          var prompt = STICKER_DATA.ai_prompts[mappedId] || STICKER_DATA.ai_prompts[rawId];
          if (prompt) {
            if ("prompt" in dataNode) dataNode.prompt = prompt;
            if ("ai_prompt" in dataNode) dataNode.ai_prompt = prompt;
            if ("filter_prompt" in dataNode) dataNode.filter_prompt = prompt;
            if (!dataNode.prompt && !dataNode.ai_prompt) dataNode.prompt = prompt;
            if ("filter_type" in dataNode) dataNode.filter_type = "normal";
            if ("filterType" in dataNode) dataNode.filterType = "normal";
          }
          reqBody = JSON.stringify(reqObj);
          bodyModified = true;
        }
      } catch (e) {}
    }

    var reqHeaders = ($request && $request.headers) ? Object.assign({}, $request.headers) : {};
    var stripKeys = [
      "If-None-Match", "if-none-match",
      "If-Modified-Since", "if-modified-since",
      "x-goog-if-none-match", "X-Goog-If-None-Match",
      "x-revenuecat-etag", "X-RevenueCat-ETag"
    ];
    var headersModified = false;
    for (var si = 0; si < stripKeys.length; si++) {
      if (stripKeys[si] in reqHeaders) {
        delete reqHeaders[stripKeys[si]];
        headersModified = true;
      }
    }

    // Local Pillow Filter Server forwarder (when ?filter_srv=... is passed, bypasses 307 auth loss)
    if (reqUrl.indexOf("generateFilteredImage") !== -1 && ARGS.filter_srv && /^https?:\/\//i.test(ARGS.filter_srv) && !isQuanX && typeof $httpClient !== "undefined" && typeof $httpClient.post === "function") {
      $httpClient.post({
        url: ARGS.filter_srv,
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: reqBody || "{}",
        timeout: 60
      }, function (fErr, fResp, fData) {
        if (!fErr && fResp && (fResp.status || fResp.statusCode) === 200 && fData) {
          sendInspect("res", "POST", ARGS.filter_srv, 200, fData, null, "pillow_filter_ok");
          $done({ response: { status: 200, headers: cleanHeaders(null), body: String(fData) } });
          return;
        }
        sendInspect("res", "POST", ARGS.filter_srv, (fResp && (fResp.status || fResp.statusCode)) || 0, String(fErr || fData || "err"), null, "pillow_filter_err");
        $done({});
      });
      return;
    }

    // Transparent CloudFunctions -> api.locketcamera.com bridge (prevents HTTP 404 & preserves Auth/AppCheck)
    var cfHostRe = /^https?:\/\/us-central1-locket-4252a\.cloudfunctions\.net\//i;
    var httpMethodKey = String(reqMethod || "POST").toLowerCase();
    if (cfHostRe.test(reqUrl) && !isQuanX && typeof $httpClient !== "undefined" && typeof $httpClient[httpMethodKey] === "function") {
      var targetApiUrl = reqUrl.replace(cfHostRe, "https://api.locketcamera.com/");
      var fwdHeaders = Object.assign({}, reqHeaders);
      delete fwdHeaders["Host"]; delete fwdHeaders["host"];
      delete fwdHeaders["Content-Length"]; delete fwdHeaders["content-length"];
      delete fwdHeaders["Proxy-Connection"]; delete fwdHeaders["proxy-connection"];
      var bridgeOpts = { url: targetApiUrl, headers: fwdHeaders, timeout: 30 };
      if (httpMethodKey !== "get" && reqBody !== null) {
        bridgeOpts.body = reqBody;
      }
      $httpClient[httpMethodKey](bridgeOpts, function (err, resp, data) {
        if (err || !resp) {
          sendInspect("res", reqMethod, targetApiUrl, 0, String(err || "empty_response"), null, "cf_bridge_err");
          var fallbackOut = {};
          if (headersModified) fallbackOut.headers = reqHeaders;
          if (bodyModified && reqBody) fallbackOut.body = reqBody;
          $done(fallbackOut);
          return;
        }
        var bStatus = resp.status || resp.statusCode || 200;
        var bHdrs = resp.headers || {};
        var bBody = (typeof data === "string") ? data : (data ? JSON.stringify(data) : "");
        handleLocketApiResponse(targetApiUrl, bStatus, bHdrs, bBody, true);
      });
      return;
    }

    if (!headersModified && !bodyModified) {
      $done({});
      return;
    }
    var reqOut = {};
    if (headersModified) reqOut.headers = reqHeaders;
    if (bodyModified && reqBody) reqOut.body = reqBody;
    $done(reqOut);
    return;
  }
  //#endregion

  //#region 2. Response Phase: AI Filter, /getFilters & Persistent Gold Badge
  if (/^https?:\/\/(firebasestorage\.googleapis\.com|storage\.googleapis\.com|public\.locketcamera\.com|cdn\.locketcamera\.com)\//i.test(reqUrl)) {
    sendInspect("res", "GET", reqUrl, ($response && ($response.status || $response.statusCode)) || 200, null, $response && $response.headers, "asset_or_storage");
    $done({});
    return;
  }
  var rawBody = ($response && $response.body) || "";
  var resStatus = ($response && ($response.status || $response.statusCode)) || 200;
  var resHdrs = $response && $response.headers;

  if (handleLocketApiResponse(reqUrl, resStatus, resHdrs, rawBody, false)) {
    return;
  }

  if (reqUrl.indexOf("firebaseremoteconfig") === -1) {
    sendInspect("res", "POST", reqUrl, resStatus, rawBody, resHdrs, "passthrough");
    $done({});
    return;
  }
  //#endregion

  //#region 3. Response Phase: Firebase Remote Config + Live Captions + Hidden Unlocks
  function buildLiveDynamicSection() {
    var now = new Date();
    var hr = now.getHours();
    var weekdays = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
    var greet = hr < 5 ? ["Đêm muộn rồi 🌙", "🌙", ["#0F2027", "#2C5364"]]
      : hr < 11 ? ["Chào buổi sáng ☀️", "☀️", ["#F7971E", "#FFD200"]]
      : hr < 14 ? ["Nghỉ trưa thôi 🍜", "🍜", ["#11998E", "#38EF7D"]]
      : hr < 18 ? ["Buổi chiều chill 🌤️", "🌤️", ["#4FACFE", "#00F2FE"]]
      : ["Tối vui vẻ nha ✨", "✨", ["#370C6F", "#575CD4"]];
    var yr = now.getFullYear();
    var xmas = new Date(yr, 11, 25);
    if (now > xmas) xmas = new Date(yr + 1, 11, 25);
    var daysToXmas = Math.max(0, Math.ceil((xmas - now) / 86400000));
    return {
      section: "✨ Hôm Nay (Live)",
      items: [
        {
          overlay_id: "caption:live_greeting", source: "remote",
          caption: { background: { colors: greet[2] }, icon: { data: greet[1], type: "emoji" }, max_lines: 1, text: greet[0], text_color: "#FFFFFF", type: "static_content" }
        },
        {
          overlay_id: "caption:live_weekday", source: "remote",
          caption: { background: { colors: ["#667EEA", "#764BA2"] }, icon: { data: "📅", type: "emoji" }, max_lines: 1, text: "Hôm nay là " + weekdays[now.getDay()], text_color: "#FFFFFF", type: "static_content" }
        },
        {
          overlay_id: "caption:live_countdown_xmas", source: "remote",
          caption: { background: { colors: ["#C33764", "#1D2671"] }, icon: { data: "🎄", type: "emoji" }, max_lines: 1, text: daysToXmas === 0 ? "Giáng Sinh An Lành 🎄" : ("Còn " + daysToXmas + " ngày nữa tới Noel"), text_color: "#FFFFFF", type: "static_content" }
        }
      ]
    };
  }

  function makeRemoteFilter(id, name, category, colors, sfSymbol, filterType, imgUrl, prompt) {
    var img = imgUrl || "";
    return {
      uid: id,
      id: id,
      name: name,
      category: category,
      prompt: prompt || id,
      style: "cutout",
      type: "normal",
      filterType: filterType || "cutout",
      overlay: filterType !== "normal",
      imageUrl: img,
      iconUrl: img,
      overlayImageUrl: img,
      overlayImageURL: img,
      tintColor: colors[0],
      colors: colors,
      captureButtonColors: colors,
      icon: {
        url: img,
        iconUrl: img,
        remoteImage: img,
        sfSymbol: sfSymbol || "camera.filters",
        symbol: sfSymbol || "camera.filters",
        emoji: ""
      },
      outputUrl: null,
      productUrl: null,
      textColor: "#FFFFFF",
      referenceImages: []
    };
  }

  function buildCameraFilterConfig(baseCfg) {
    var out = Object.assign({}, baseCfg || {});
    var baseUrl = (FILTERS_DATA && FILTERS_DATA.asset_base) ? FILTERS_DATA.asset_base : "";
    var groups = (FILTERS_DATA && FILTERS_DATA.groups) ? FILTERS_DATA.groups : [];
    var picker = [];
    var seen = {};
    for (var g = 0; g < groups.length; g++) {
      var fids = groups[g].filter_ids || [];
      for (var j = 0; j < fids.length; j++) {
        if (!seen[fids[j]]) {
          seen[fids[j]] = true;
          picker.push(fids[j]);
        }
      }
    }
    var remotes = [];
    var ovs = (FILTERS_DATA && FILTERS_DATA.overlays) ? FILTERS_DATA.overlays : [];
    for (var o = 0; o < ovs.length; o++) {
      var row = ovs[o];
      var fullImg = row[5] ? (baseUrl + "/" + row[5]) : "";
      remotes.push(makeRemoteFilter(row[0], row[1], row[2], row[3], row[4], "cutout", fullImg, row[0]));
    }
    var ai3d = (FILTERS_DATA && FILTERS_DATA.ai_3d) ? FILTERS_DATA.ai_3d : [];
    for (var a = 0; a < ai3d.length; a++) {
      var ar = ai3d[a];
      var pr = (STICKER_DATA && STICKER_DATA.ai_prompts && STICKER_DATA.ai_prompts[ar[4]]) || ar[0];
      var aiImg = ar[5] ? (baseUrl + "/" + ar[5]) : (baseUrl + "/frame_20_10.png");
      remotes.push(makeRemoteFilter(ar[0], ar[1], "AI", ar[2], ar[3], "normal", aiImg, pr));
    }
    out.sheet_filters = groups;
    out.filter_groups = groups;
    out.picker_filters = picker;
    out.remote_filters = remotes;
    return out;
  }

  function buildOverlayItems() {
    var out = [];
    for (var s = 0; s < CAPTION_SECTIONS.length; s++) {
      var secTitle = CAPTION_SECTIONS[s][0];
      var rawItems = CAPTION_SECTIONS[s][1];
      var built = [];
      for (var i = 0; i < rawItems.length; i++) {
        var row = rawItems[i];
        if (row[0] === "L") {
          var loc = { overlay_id: row[1], source: "local", caption: { type: row[2] } };
          if (row[3] !== undefined && row[3] !== null) loc.sort_order = row[3];
          built.push(loc);
        } else {
          var oid = row[1].indexOf(":") === -1 ? ("caption:" + row[1]) : row[1];
          var bg = { colors: row[3] };
          var extra = row[6] || null;
          if (extra && extra.bg_image) bg.image = extra.bg_image;
          if (extra && extra.blur) bg.material_blur = extra.blur;
          var cap = { background: bg };
          var iconVal = row[5];
          if (iconVal) cap.icon = (typeof iconVal === "string") ? { data: iconVal, type: "emoji" } : iconVal;
          cap.max_lines = 1;
          cap.text = row[2];
          if (extra && extra.localized_text) cap.localized_text = extra.localized_text;
          cap.text_color = row[4];
          cap.type = "static_content";
          var item = { overlay_id: oid, source: "remote" };
          if (extra && extra.alt_text) item.alt_text = extra.alt_text;
          if (extra && "daily_start_hour" in extra) item.daily_start_hour = extra.daily_start_hour;
          if (extra && "daily_end_hour" in extra) item.daily_end_hour = extra.daily_end_hour;
          item.caption = cap;
          if (extra && extra.region) item.region = extra.region;
          built.push(item);
        }
      }
      out.push({ section: secTitle, items: built });
      if (s === 0) out.push(buildLiveDynamicSection());
    }
    return out;
  }

  var obj = null;
  try { obj = JSON.parse(rawBody); } catch (e) { obj = null; }
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) {
    obj = { state: "UPDATE", entries: {}, appName: "com.locket.Locket", templateVersion: "7000" };
  }
  obj.state = "UPDATE";
  obj.appName = obj.appName || "com.locket.Locket";
  var baseTpl = parseInt(obj.templateVersion || "7000", 10);
  obj.templateVersion = isNaN(baseTpl) ? "8000" : String(baseTpl + 1000);
  obj.entries = obj.entries || {};

  // Always unlock server holiday captions beyond time/region windows
  try {
    var holidays = JSON.parse(obj.entries.overlay_holiday_captions || "[]");
    if (Array.isArray(holidays) && holidays.length > 0) {
      for (var hi = 0; hi < holidays.length; hi++) {
        if (holidays[hi] && typeof holidays[hi] === "object") {
          holidays[hi].start_at = "2020-01-01T00:00:00";
          holidays[hi].end_at = "2038-10-18T23:59:59";
          delete holidays[hi].region;
        }
      }
      obj.entries.overlay_holiday_captions = JSON.stringify(holidays);
    }
  } catch (e) {}

  // Preserve & unlock streak_config dynamically
  try {
    var streak = JSON.parse(obj.entries.streak_config || "{}");
    streak.enabled = true;
    streak.minimum_recovery_count = 0;
    streak.minimum_display_count = 0;
    streak.streak_freeze_enabled = true;
    streak.unlimited_streak_restores = true;
    streak.grace_period_days = 365;
    streak.recovery_window_days = 365;
    obj.entries.streak_config = JSON.stringify(streak);
  } catch (e) {}

  Object.assign(obj.entries, CONFIG_DATA.raw);
  var jsonKeys = Object.keys(CONFIG_DATA.json);
  for (var jk = 0; jk < jsonKeys.length; jk++) {
    var jKey = jsonKeys[jk];
    var jVal = (jKey === "camera_filter_config") ? buildCameraFilterConfig(CONFIG_DATA.json[jKey]) : CONFIG_DATA.json[jKey];
    obj.entries[jKey] = JSON.stringify(jVal);
  }
  var frameKeys = Object.keys(FRAME_DATA);
  for (var fk = 0; fk < frameKeys.length; fk++) {
    obj.entries[frameKeys[fk]] = JSON.stringify(FRAME_DATA[frameKeys[fk]]);
  }

  // Optional toggles passed via module arguments (?dev=1 / ?frame=off / ?gate=subscriber)
  if (ARGS.gate === "subscriber") {
    try {
      var subGates = JSON.parse(obj.entries.feature_gates || "{}");
      var realSubscriberKeys = [
        "app_icon_picker", "camera_roll", "camera_theme", "locket_views",
        "long_captions", "longer_video", "unlimited_friends", "priority_support",
        "profile_badge", "remove_ads", "video", "custom_widget_frames",
        "streak_recovery", "camera_viewfinder_controls"
      ];
      for (var sg = 0; sg < realSubscriberKeys.length; sg++) {
        subGates[realSubscriberKeys[sg]] = "subscriber";
      }
      obj.entries.feature_gates = JSON.stringify(subGates);
      obj.entries.feature_gates_override = JSON.stringify({ camera_viewfinder_controls: "subscriber" });
    } catch (e) {}
  }
  if (ARGS.frame === "0" || ARGS.frame === "off") {
    try {
      var wfe = JSON.parse(obj.entries.widget_frame_event || "{}");
      wfe.start_at = "2099-01-01T00:00:00";
      wfe.end_at = "2099-01-02T00:00:00";
      obj.entries.widget_frame_event = JSON.stringify(wfe);
    } catch (e) {}
  }
  if (ARGS.dev === "1" || ARGS.dev === "true") {
    obj.entries.debug_section_in_profile_menu = "true";
    try {
      var js = JSON.parse(obj.entries.journal_settings || "{}");
      js.debug_menu_enabled = true;
      obj.entries.journal_settings = JSON.stringify(js);
    } catch (e) {}
  }

  obj.entries.overlay_items = JSON.stringify(buildOverlayItems());
  obj.entries.cache_ttl_seconds = "0";
  obj.entries.client_cache_ttl_sec = "0";

  var bodyStr = JSON.stringify(obj);
  var rcHdrs = cleanHeaders($response && $response.headers);
  delete rcHdrs["ETag"]; delete rcHdrs["etag"];
  delete rcHdrs["If-None-Match"]; delete rcHdrs["if-none-match"];
  delete rcHdrs["Last-Modified"]; delete rcHdrs["last-modified"];
  rcHdrs["ETag"] = '"kariscript-locket-' + bodyStr.length.toString(16) + '"';
  sendInspect("res", "POST", reqUrl, resStatus, JSON.stringify({
    entryCount: Object.keys(obj.entries).length,
    templateVersion: obj.templateVersion,
    functions_domains: obj.entries.functions_domains,
    feature_gates: obj.entries.feature_gates
  }), $response && $response.headers, "firebase_rc_patched");
  $done({ status: formatStatus(200), headers: rcHdrs, body: bodyStr });
  //#endregion
})();
