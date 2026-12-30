// Dữ liệu từ vựng. Mỗi dòng:
// từ | nghĩa Nhật | nghĩa Việt | tên hình (img/<tên>.webp, hoặc #màu, hoặc số) | câu ví dụ | câu Nhật | câu Việt
// Sửa/thêm từ xong thì chạy: python tools/make_assets.py  (tạo giọng đọc + hình còn thiếu)
const RAW = {
animals: `
dog|いぬ|con chó|dog-face|This is my dog.|これは わたしの いぬです。|Đây là con chó của tớ.
cat|ねこ|con mèo|cat-face|The cat is cute.|その ねこは かわいいです。|Con mèo thật dễ thương.
bird|とり|con chim|bird|The bird can fly.|とりは とべます。|Con chim biết bay.
fish|さかな|con cá|tropical-fish|The fish can swim.|さかなは およげます。|Con cá biết bơi.
pig|ぶた|con lợn (heo)|pig-face|The pig is pink.|その ぶたは ピンクいろです。|Con lợn màu hồng.
cow|うし|con bò|cow-face|The cow is big.|その うしは おおきいです。|Con bò to lớn.
bear|くま|con gấu|bear|The bear is brown.|その くまは ちゃいろです。|Con gấu màu nâu.
lion|ライオン|sư tử|lion|The lion is strong.|ライオンは つよいです。|Sư tử rất khỏe.
rabbit|うさぎ|con thỏ|rabbit-face|The rabbit is white.|その うさぎは しろいです。|Con thỏ màu trắng.
monkey|さる|con khỉ|monkey-face|The monkey is funny.|その さるは おもしろいです。|Con khỉ thật vui nhộn.`,
fruits: `
apple|りんご|quả táo|red-apple|I like apples.|わたしは りんごが すきです。|Tớ thích táo.
banana|バナナ|quả chuối|banana|The banana is yellow.|その バナナは きいろです。|Quả chuối màu vàng.
orange|オレンジ|quả cam|tangerine|This orange is sweet.|この オレンジは あまいです。|Quả cam này ngọt.
grapes|ぶどう|quả nho|grapes|I eat grapes.|わたしは ぶどうを たべます。|Tớ ăn nho.
peach|もも|quả đào|peach|This peach is soft.|この ももは やわらかいです。|Quả đào này mềm.
lemon|レモン|quả chanh vàng|lemon|Lemons are sour.|レモンは すっぱいです。|Chanh thì chua.
melon|メロン|quả dưa lưới|melon|I want a melon.|わたしは メロンが ほしいです。|Tớ muốn một quả dưa lưới.
cherry|さくらんぼ|quả anh đào|cherries|The cherry is small.|その さくらんぼは ちいさいです。|Quả anh đào nhỏ xíu.
strawberry|いちご|quả dâu tây|strawberry|The strawberry is red.|その いちごは あかいです。|Quả dâu tây màu đỏ.
pineapple|パイナップル|quả dứa (thơm)|pineapple|The pineapple is big.|その パイナップルは おおきいです。|Quả dứa to.`,
colors: `
red|あか|màu đỏ|#e8322b|I like red.|わたしは あかが すきです。|Tớ thích màu đỏ.
blue|あお|màu xanh dương|#1f6fe0|The sky is blue.|そらは あおいです。|Bầu trời màu xanh.
yellow|きいろ|màu vàng|#ffd21f|My hat is yellow.|わたしの ぼうしは きいろです。|Mũ của tớ màu vàng.
green|みどり|màu xanh lá|#2ea44b|The tree is green.|その きは みどりいろです。|Cái cây màu xanh lá.
pink|ピンク|màu hồng|#ff8fc0|I have a pink bag.|わたしは ピンクの かばんを もっています。|Tớ có cái cặp màu hồng.
black|くろ|màu đen|#23242a|The cat is black.|その ねこは くろいです。|Con mèo màu đen.
white|しろ|màu trắng|#ffffff|Snow is white.|ゆきは しろいです。|Tuyết màu trắng.
brown|ちゃいろ|màu nâu|#8a5230|The dog is brown.|その いぬは ちゃいろです。|Con chó màu nâu.
purple|むらさき|màu tím|#8b46c9|The grapes are purple.|その ぶどうは むらさきいろです。|Chùm nho màu tím.
gray|はいいろ|màu xám|#9aa1a8|The mouse is gray.|その ねずみは はいいろです。|Con chuột màu xám.`,
numbers: `
one|1（いち）|số một|1|I have one apple.|りんごを 1こ もっています。|Tớ có một quả táo.
two|2（に）|số hai|2|I have two hands.|ては 2つ あります。|Tớ có hai bàn tay.
three|3（さん）|số ba|3|I see three birds.|とりが 3わ みえます。|Tớ thấy ba con chim.
four|4（よん）|số bốn|4|The dog has four legs.|いぬの あしは 4ほんです。|Con chó có bốn chân.
five|5（ご）|số năm|5|I have five books.|ほんを 5さつ もっています。|Tớ có năm quyển sách.
six|6（ろく）|số sáu|6|I see six cars.|くるまが 6だい みえます。|Tớ thấy sáu chiếc ô tô.
seven|7（なな）|số bảy|7|The rainbow has seven colors.|にじは 7しょくです。|Cầu vồng có bảy màu.
eight|8（はち）|số tám|8|I am eight years old.|わたしは 8さいです。|Tớ tám tuổi.
nine|9（きゅう）|số chín|9|I see nine stars.|ほしが 9つ みえます。|Tớ thấy chín ngôi sao.
ten|10（じゅう）|số mười|10|I can count to ten.|10まで かぞえられます。|Tớ đếm được đến mười.`,
body: `
eye|め|mắt|eye|I close one eye.|かためを とじます。|Tớ nhắm một mắt.
ear|みみ|tai|ear|Touch your ear.|みみを さわってね。|Hãy chạm vào tai.
nose|はな|mũi|nose|My nose is small.|わたしの はなは ちいさいです。|Mũi của tớ nhỏ.
mouth|くち|miệng|mouth|Open your mouth.|くちを あけてね。|Hãy há miệng ra.
hand|て|bàn tay|raised-hand|Wash your hands.|てを あらってね。|Hãy rửa tay nhé.
foot|あし（あしくびから さき）|bàn chân|foot|This is my foot.|これは わたしの あしです。|Đây là bàn chân của tớ.
leg|あし（ぜんたい）|cẳng chân, chân|leg|My leg is long.|わたしの あしは ながいです。|Chân của tớ dài.
arm|うで|cánh tay|flexed-biceps|My arm is strong.|わたしの うでは つよいです。|Cánh tay tớ khỏe.
tooth|は|răng|tooth|I lost a tooth.|はが 1ぽん ぬけました。|Tớ bị rụng một cái răng.
tongue|した|lưỡi|tongue|My tongue is red.|わたしの したは あかいです。|Lưỡi của tớ màu đỏ.`,
food: `
egg|たまご|quả trứng|egg|I eat an egg.|わたしは たまごを たべます。|Tớ ăn một quả trứng.
milk|ぎゅうにゅう|sữa|glass-of-milk|I drink milk.|わたしは ぎゅうにゅうを のみます。|Tớ uống sữa.
rice|ごはん|cơm|cooked-rice|I like rice.|わたしは ごはんが すきです。|Tớ thích cơm.
bread|パン|bánh mì|bread|The bread is warm.|その パンは あたたかいです。|Bánh mì còn ấm.
cake|ケーキ|bánh kem|shortcake|I want some cake.|わたしは ケーキが ほしいです。|Tớ muốn ăn bánh kem.
pizza|ピザ|bánh pizza|pizza|The pizza is hot.|その ピザは あついです。|Bánh pizza nóng.
candy|あめ|kẹo|candy|The candy is sweet.|その あめは あまいです。|Kẹo thì ngọt.
cheese|チーズ|phô mai|cheese-wedge|Mice like cheese.|ねずみは チーズが すきです。|Chuột thích phô mai.
cookie|クッキー|bánh quy|cookie|Can I have a cookie?|クッキーを たべても いい？|Tớ ăn bánh quy được không?
sandwich|サンドイッチ|bánh mì kẹp|sandwich|I make a sandwich.|わたしは サンドイッチを つくります。|Tớ làm bánh mì kẹp.`,
school: `
book|ほん|quyển sách|blue-book|I read a book.|わたしは ほんを よみます。|Tớ đọc sách.
bag|かばん|cặp sách|backpack|My bag is heavy.|わたしの かばんは おもいです。|Cặp của tớ nặng.
pencil|えんぴつ|bút chì|pencil|I have a pencil.|わたしは えんぴつを もっています。|Tớ có một cây bút chì.
ruler|じょうぎ|thước kẻ|straight-ruler|The ruler is long.|その じょうぎは ながいです。|Cây thước dài.
clock|とけい|đồng hồ|mantelpiece-clock|Look at the clock.|とけいを みてね。|Hãy nhìn đồng hồ.
chair|いす|cái ghế|chair|Sit on the chair.|いすに すわってね。|Hãy ngồi lên ghế.
crayon|クレヨン|bút sáp màu|crayon|I draw with a crayon.|わたしは クレヨンで かきます。|Tớ vẽ bằng bút sáp.
school|がっこう|trường học|school|I go to school.|わたしは がっこうへ いきます。|Tớ đi học.
notebook|ノート|quyển vở|notebook|This is my notebook.|これは わたしの ノートです。|Đây là quyển vở của tớ.
scissors|はさみ|cái kéo|scissors|I cut paper with scissors.|わたしは はさみで かみを きります。|Tớ cắt giấy bằng kéo.`,
vehicles: `
car|くるま|ô tô|automobile|The car is fast.|その くるまは はやいです。|Chiếc ô tô chạy nhanh.
bus|バス|xe buýt|bus|I take the bus.|わたしは バスに のります。|Tớ đi xe buýt.
bike|じてんしゃ|xe đạp|bicycle|I ride my bike.|わたしは じてんしゃに のります。|Tớ đạp xe đạp.
ship|ふね|con tàu (thủy)|ship|The ship is on the sea.|ふねは うみの うえに います。|Con tàu ở trên biển.
taxi|タクシー|xe taxi|taxi|The taxi is yellow.|その タクシーは きいろです。|Chiếc taxi màu vàng.
train|でんしゃ|tàu hỏa, tàu điện|locomotive|The train is long.|その でんしゃは ながいです。|Đoàn tàu dài.
truck|トラック|xe tải|delivery-truck|The truck is big.|その トラックは おおきいです。|Chiếc xe tải to.
plane|ひこうき|máy bay|airplane|The plane is in the sky.|ひこうきは そらに います。|Máy bay ở trên trời.
rocket|ロケット|tên lửa|rocket|The rocket goes to the moon.|ロケットは つきへ いきます。|Tên lửa bay lên mặt trăng.
helicopter|ヘリコプター|trực thăng|helicopter|I see a helicopter.|ヘリコプターが みえます。|Tớ thấy trực thăng.`,
nature: `
sun|たいよう|mặt trời|sun|The sun is hot.|たいようは あついです。|Mặt trời nóng.
moon|つき|mặt trăng|crescent-moon|I see the moon.|つきが みえます。|Tớ thấy mặt trăng.
star|ほし|ngôi sao|star|The star is bright.|その ほしは あかるいです。|Ngôi sao sáng.
tree|き|cái cây|deciduous-tree|The tree is tall.|その きは たかいです。|Cái cây cao.
rain|あめ（そらから ふる）|mưa|cloud-with-rain|I hear the rain.|あめの おとが きこえます。|Tớ nghe tiếng mưa.
snow|ゆき|tuyết|snowflake|I play in the snow.|わたしは ゆきで あそびます。|Tớ chơi trong tuyết.
cloud|くも|đám mây|cloud|The cloud is white.|その くもは しろいです。|Đám mây màu trắng.
flower|はな（さく はな）|bông hoa|hibiscus|This flower is pretty.|この はなは きれいです。|Bông hoa này đẹp.
rainbow|にじ|cầu vồng|rainbow|Look at the rainbow!|にじを みて！|Nhìn cầu vồng kìa!
mountain|やま|ngọn núi|snow-capped-mountain|The mountain is high.|その やまは たかいです。|Ngọn núi cao.`,
home: `
bed|ベッド|cái giường|bed|I sleep in my bed.|わたしは ベッドで ねます。|Tớ ngủ trên giường.
key|かぎ|chìa khóa|key|Where is the key?|かぎは どこ？|Chìa khóa ở đâu?
door|ドア|cánh cửa|door|Open the door.|ドアを あけてね。|Hãy mở cửa ra.
house|いえ|ngôi nhà|house|This is my house.|これは わたしの いえです。|Đây là nhà của tớ.
sofa|ソファー|ghế sofa|couch-and-lamp|I sit on the sofa.|わたしは ソファーに すわります。|Tớ ngồi trên ghế sofa.
spoon|スプーン|cái thìa (muỗng)|spoon|I use a spoon.|わたしは スプーンを つかいます。|Tớ dùng thìa.
phone|でんわ|điện thoại|telephone|The phone is ringing.|でんわが なっています。|Điện thoại đang reo.
window|まど|cửa sổ|window|Close the window.|まどを しめてね。|Hãy đóng cửa sổ.
bathtub|おふろ（よくそう）|bồn tắm|bathtub|The bathtub is full.|おふろが いっぱいです。|Bồn tắm đầy nước.
umbrella|かさ|cái ô (dù)|umbrella|I need an umbrella.|かさが ひつようです。|Tớ cần một cái ô.`,
clothes: `
hat|ぼうし|cái mũ|top-hat|I like your hat.|あなたの ぼうし、すてきだね。|Tớ thích cái mũ của bạn.
ring|ゆびわ|chiếc nhẫn|ring|The ring is shiny.|その ゆびわは ぴかぴかです。|Chiếc nhẫn lấp lánh.
coat|コート|áo khoác|coat|Put on your coat.|コートを きてね。|Hãy mặc áo khoác vào.
shirt|シャツ|áo sơ mi, áo phông|t-shirt|My shirt is blue.|わたしの シャツは あおいです。|Áo của tớ màu xanh.
dress|ワンピース|váy liền|dress|The dress is pretty.|その ワンピースは かわいいです。|Chiếc váy thật xinh.
socks|くつした|đôi tất (vớ)|socks|My socks are warm.|わたしの くつしたは あたたかいです。|Đôi tất của tớ ấm.
shoes|くつ|đôi giày|running-shoe|I have new shoes.|わたしは あたらしい くつを もっています。|Tớ có giày mới.
pants|ズボン|cái quần|jeans|These pants are long.|この ズボンは ながいです。|Cái quần này dài.
gloves|てぶくろ|găng tay|gloves|I wear gloves in winter.|ふゆは てぶくろを します。|Mùa đông tớ đeo găng tay.
glasses|めがね|kính mắt|glasses|Grandpa wears glasses.|おじいちゃんは めがねを かけています。|Ông đeo kính.`,
actions: `
run|はしる|chạy|person-running|I can run fast.|わたしは はやく はしれます。|Tớ chạy nhanh được.
cry|なく|khóc|loudly-crying-face|Don't cry.|なかないで。|Đừng khóc nhé.
walk|あるく|đi bộ|person-walking|I walk to school.|わたしは あるいて がっこうへ いきます。|Tớ đi bộ đến trường.
swim|およぐ|bơi|person-swimming|I can swim.|わたしは およげます。|Tớ biết bơi.
sleep|ねむる|ngủ|sleeping-face|I sleep at night.|わたしは よる ねむります。|Tớ ngủ vào ban đêm.
laugh|わらう|cười|face-with-tears-of-joy|We laugh a lot.|わたしたちは たくさん わらいます。|Chúng tớ cười thật nhiều.
dance|おどる|nhảy múa|woman-dancing|Let's dance!|おどろう！|Cùng nhảy nào!
climb|のぼる|leo trèo|person-climbing|I climb the mountain.|わたしは やまに のぼります。|Tớ leo núi.
think|かんがえる|suy nghĩ|thinking-face|Let me think.|ちょっと かんがえさせて。|Để tớ nghĩ đã.
write|かく（じを かく）|viết|writing-hand|I write my name.|わたしは なまえを かきます。|Tớ viết tên mình.`,
people: `
mom|おかあさん|mẹ|woman|I love my mom.|わたしは おかあさんが だいすきです。|Tớ yêu mẹ.
dad|おとうさん|bố (ba)|man|My dad is tall.|おとうさんは せが たかいです。|Bố tớ cao.
baby|あかちゃん|em bé|baby|The baby is sleeping.|あかちゃんは ねています。|Em bé đang ngủ.
boy|おとこのこ|bạn trai, cậu bé|boy|The boy is happy.|その おとこのこは うれしそうです。|Cậu bé vui vẻ.
girl|おんなのこ|bạn gái, cô bé|girl|The girl is kind.|その おんなのこは やさしいです。|Cô bé tốt bụng.
king|おうさま|nhà vua|person-with-crown|The king has a crown.|おうさまは かんむりを もっています。|Nhà vua có vương miện.
queen|じょおうさま|nữ hoàng|princess|The queen is pretty.|じょおうさまは きれいです。|Nữ hoàng thật đẹp.
friend|ともだち|bạn bè|people-hugging|You are my friend.|あなたは わたしの ともだちです。|Bạn là bạn của tớ.
grandma|おばあさん|bà|old-woman|Grandma makes cookies.|おばあさんは クッキーを つくります。|Bà làm bánh quy.
grandpa|おじいさん|ông|old-man|I walk with Grandpa.|わたしは おじいさんと さんぽします。|Tớ đi dạo với ông.`,
toys: `
ball|ボール|quả bóng|soccer-ball|Kick the ball!|ボールを けって！|Đá bóng đi!
doll|にんぎょう|búp bê|nesting-dolls|This is my doll.|これは わたしの にんぎょうです。|Đây là búp bê của tớ.
kite|たこ（そらに あげる）|cái diều|kite|The kite is flying.|たこが とんでいます。|Diều đang bay.
drum|たいこ|cái trống|drum|I play the drum.|わたしは たいこを たたきます。|Tớ đánh trống.
robot|ロボット|rô-bốt|robot|The robot can talk.|その ロボットは はなせます。|Rô-bốt biết nói.
piano|ピアノ|đàn piano|musical-keyboard|She plays the piano.|かのじょは ピアノを ひきます。|Bạn ấy chơi đàn piano.
guitar|ギター|đàn ghi-ta|guitar|My dad has a guitar.|おとうさんは ギターを もっています。|Bố tớ có đàn ghi-ta.
puzzle|パズル|trò xếp hình|puzzle-piece|This puzzle is hard.|この パズルは むずかしいです。|Trò xếp hình này khó.
balloon|ふうせん|bóng bay|balloon|I have a red balloon.|わたしは あかい ふうせんを もっています。|Tớ có quả bóng bay màu đỏ.
trumpet|トランペット|kèn trumpet|trumpet|The trumpet is loud.|トランペットの おとは おおきいです。|Tiếng kèn trumpet rất to.`,
sea: `
crab|かに|con cua|crab|The crab walks sideways.|かには よこに あるきます。|Con cua đi ngang.
seal|あざらし|hải cẩu|seal|The seal is round.|その あざらしは まるいです。|Hải cẩu tròn vo.
shark|さめ|cá mập|shark|The shark has big teeth.|その さめの はは おおきいです。|Cá mập có răng to.
squid|いか|con mực|squid|A squid has ten arms.|いかの うでは 10ぽんです。|Con mực có mười cánh tay.
whale|くじら|cá voi|spouting-whale|The whale is very big.|くじらは とても おおきいです。|Cá voi rất to.
shrimp|えび|con tôm|shrimp|The shrimp is small.|その えびは ちいさいです。|Con tôm nhỏ.
turtle|かめ|con rùa|turtle|The turtle is slow.|かめは おそいです。|Con rùa chậm chạp.
dolphin|いるか|cá heo|dolphin|The dolphin can jump.|いるかは ジャンプできます。|Cá heo biết nhảy.
octopus|たこ（うみの いきもの）|bạch tuộc|octopus|The octopus has eight arms.|たこの うでは 8ほんです。|Bạch tuộc có tám cánh tay.
penguin|ペンギン|chim cánh cụt|penguin|Penguins can swim.|ペンギンは およげます。|Chim cánh cụt biết bơi.`,
veggies: `
corn|とうもろこし|bắp ngô|ear-of-corn|The corn is sweet.|その とうもろこしは あまいです。|Bắp ngô ngọt.
onion|たまねぎ|hành tây|onion|Onions make me cry.|たまねぎを きると なみだが でます。|Hành tây làm tớ chảy nước mắt.
carrot|にんじん|cà rốt|carrot|Rabbits like carrots.|うさぎは にんじんが すきです。|Thỏ thích cà rốt.
potato|じゃがいも|khoai tây|potato|I wash the potato.|わたしは じゃがいもを あらいます。|Tớ rửa củ khoai tây.
tomato|トマト|cà chua|tomato|The tomato is red.|その トマトは あかいです。|Quả cà chua màu đỏ.
garlic|にんにく|tỏi|garlic|Garlic smells strong.|にんにくは においが つよいです。|Tỏi có mùi nồng.
lettuce|レタス|rau xà lách|leafy-green|I put lettuce in my sandwich.|サンドイッチに レタスを いれます。|Tớ cho xà lách vào bánh mì kẹp.
broccoli|ブロッコリー|súp lơ xanh|broccoli|Broccoli is green.|ブロッコリーは みどりいろです。|Súp lơ màu xanh lá.
cucumber|きゅうり|dưa chuột (dưa leo)|cucumber|The cucumber is long.|その きゅうりは ながいです。|Quả dưa chuột dài.
mushroom|きのこ|cây nấm|mushroom|I found a mushroom!|きのこを みつけた！|Tớ tìm thấy cây nấm!`,
feelings: `
hot|あつい|nóng|hot-face|I am hot.|わたしは あついです。|Tớ nóng quá.
sad|かなしい|buồn|disappointed-face|Are you sad?|かなしいの？|Bạn buồn à?
sick|ぐあいが わるい|bị ốm (bệnh)|face-with-thermometer|I am sick today.|きょうは ぐあいが わるいです。|Hôm nay tớ bị ốm.
cold|さむい|lạnh|cold-face|I am cold.|わたしは さむいです。|Tớ lạnh quá.
cool|かっこいい|ngầu|smiling-face-with-sunglasses|You look cool!|かっこいいね！|Trông bạn ngầu quá!
happy|うれしい|vui|grinning-face-with-big-eyes|I am happy.|わたしは うれしいです。|Tớ vui lắm.
angry|おこっている|tức giận|pouting-face|Don't be angry.|おこらないで。|Đừng giận nhé.
hungry|おなかが すいた|đói bụng|drooling-face|I am hungry.|おなかが すきました。|Tớ đói bụng rồi.
sleepy|ねむい|buồn ngủ|yawning-face|The baby is sleepy.|あかちゃんは ねむいです。|Em bé buồn ngủ.
scared|こわい|sợ hãi|face-screaming-in-fear|I am not scared.|わたしは こわくないです。|Tớ không sợ đâu.`,
zoo: `
tiger|とら|con hổ (cọp)|tiger-face|The tiger is strong.|とらは つよいです。|Con hổ rất khỏe.
panda|パンダ|gấu trúc|panda|The panda is black and white.|パンダは しろと くろです。|Gấu trúc có màu đen và trắng.
koala|コアラ|gấu túi koala|koala|The koala sleeps a lot.|コアラは たくさん ねます。|Gấu koala ngủ rất nhiều.
zebra|しまうま|ngựa vằn|zebra|The zebra has stripes.|しまうまには しまが あります。|Ngựa vằn có sọc.
camel|らくだ|lạc đà|two-hump-camel|The camel walks in the desert.|らくだは さばくを あるきます。|Lạc đà đi trong sa mạc.
snake|へび|con rắn|snake|The snake is long.|その へびは ながいです。|Con rắn dài.
hippo|かば|hà mã|hippopotamus|The hippo has a big mouth.|かばの くちは おおきいです。|Hà mã có cái miệng to.
giraffe|きりん|hươu cao cổ|giraffe|The giraffe is tall.|きりんは せが たかいです。|Hươu cao cổ rất cao.
gorilla|ゴリラ|khỉ đột|gorilla|The gorilla eats bananas.|ゴリラは バナナを たべます。|Khỉ đột ăn chuối.
elephant|ぞう|con voi|elephant|The elephant has a long nose.|ぞうの はなは ながいです。|Con voi có cái vòi dài.`,
town: `
shop|おみせ|cửa hàng|convenience-store|I buy candy at the shop.|おみせで あめを かいます。|Tớ mua kẹo ở cửa hàng.
park|こうえん|công viên|playground-slide|Let's go to the park!|こうえんへ いこう！|Cùng đi công viên nào!
hotel|ホテル|khách sạn|hotel|We stay at a hotel.|わたしたちは ホテルに とまります。|Nhà tớ ở khách sạn.
beach|はまべ|bãi biển|beach-with-umbrella|I play at the beach.|わたしは はまべで あそびます。|Tớ chơi ở bãi biển.
tower|タワー|tòa tháp|tokyo-tower|The tower is very tall.|その タワーは とても たかいです。|Tòa tháp rất cao.
castle|おしろ|lâu đài|castle|The king lives in a castle.|おうさまは おしろに すんでいます。|Nhà vua sống trong lâu đài.
bridge|はし|cây cầu|bridge-at-night|The bridge is long.|その はしは ながいです。|Cây cầu dài.
station|えき|nhà ga|station|The train is at the station.|でんしゃが えきに います。|Tàu đang ở nhà ga.
factory|こうじょう|nhà máy|factory|They make cars at the factory.|こうじょうで くるまを つくります。|Người ta làm ô tô ở nhà máy.
hospital|びょういん|bệnh viện|hospital|The doctor is at the hospital.|おいしゃさんは びょういんに います。|Bác sĩ ở bệnh viện.`,
jobs: `
cook|コック（りょうりを する ひと）|đầu bếp|cook|The cook makes pizza.|コックさんが ピザを つくります。|Đầu bếp làm bánh pizza.
ninja|にんじゃ|ninja|ninja|The ninja is quiet.|にんじゃは しずかです。|Ninja rất lặng lẽ.
pilot|パイロット|phi công|pilot|The pilot flies a plane.|パイロットは ひこうきを そうじゅうします。|Phi công lái máy bay.
artist|がか|họa sĩ|artist|The artist paints flowers.|がかは はなの えを かきます。|Họa sĩ vẽ hoa.
doctor|おいしゃさん|bác sĩ|health-worker|The doctor helps me.|おいしゃさんは わたしを たすけてくれます。|Bác sĩ giúp tớ.
farmer|のうかの ひと|bác nông dân|farmer|The farmer has ten cows.|のうかの ひとは うしを 10とう かっています。|Bác nông dân có mười con bò.
police|けいさつ|cảnh sát|police-officer|The police help people.|けいさつは ひとを たすけます。|Cảnh sát giúp đỡ mọi người.
singer|かしゅ|ca sĩ|singer|The singer has a nice voice.|その かしゅは こえが きれいです。|Ca sĩ có giọng hát hay.
teacher|せんせい|thầy cô giáo|teacher|My teacher is kind.|わたしの せんせいは やさしいです。|Cô giáo của tớ hiền.
astronaut|うちゅうひこうし|phi hành gia|astronaut|The astronaut is in space.|うちゅうひこうしは うちゅうに います。|Phi hành gia ở ngoài vũ trụ.`,
bugs: `
ant|あり|con kiến|ant|The ant is very small.|その ありは とても ちいさいです。|Con kiến rất nhỏ.
bee|はち|con ong|honeybee|The bee makes sweet honey.|はちは あまい はちみつを つくります。|Con ong làm mật ngọt.
butterfly|ちょうちょ|con bướm|butterfly|Look at the pretty butterfly.|きれいな ちょうちょを みてね。|Nhìn con bướm xinh kìa.
ladybug|てんとうむし|bọ rùa|lady-beetle|The ladybug has black spots.|てんとうむしには くろい てんが あります。|Bọ rùa có chấm đen.
spider|くも（むし）|con nhện|spider|The spider has eight legs.|くもの あしは 8ほんです。|Con nhện có tám chân.
snail|かたつむり|ốc sên|snail|The snail moves very slowly.|かたつむりは とても ゆっくり うごきます。|Ốc sên bò rất chậm.
worm|みみず|con giun|worm|The worm lives in dirt.|みみずは つちの なかに すんでいます。|Con giun sống trong đất.
frog|かえる|con ếch|frog|The green frog can jump.|みどりの かえるは ジャンプできます。|Con ếch xanh biết nhảy.
beetle|かぶとむし|bọ cánh cứng|beetle|I found a big beetle.|おおきな かぶとむしを みつけました。|Tớ tìm thấy con bọ cánh cứng to.
mosquito|か（むし）|con muỗi|mosquito|A mosquito bit my arm.|かが わたしの うでを さしました。|Con muỗi đốt tay tớ.`,
farm: `
duck|あひる|con vịt|duck|The duck swims in water.|あひるは みずの なかを およぎます。|Con vịt bơi dưới nước.
sheep|ひつじ|con cừu|ewe|The sheep has soft wool.|ひつじの けは ふわふわです。|Con cừu có bộ lông mềm.
goat|やぎ|con dê|goat|The goat eats green grass.|やぎは みどりの くさを たべます。|Con dê ăn cỏ xanh.
horse|うま|con ngựa|horse|The brown horse runs fast.|ちゃいろの うまは はやく はしります。|Con ngựa nâu chạy nhanh.
mouse|ねずみ|con chuột|mouse|A little mouse ran away.|ちいさな ねずみが にげました。|Một chú chuột nhỏ chạy mất.
owl|ふくろう|con cú mèo|owl|The owl wakes up at night.|ふくろうは よるに おきます。|Con cú mèo thức vào ban đêm.
eagle|わし|chim đại bàng|eagle|The eagle flies very high.|わしは とても たかく とびます。|Chim đại bàng bay rất cao.
swan|はくちょう|thiên nga|swan|The white swan is pretty.|しろい はくちょうは きれいです。|Thiên nga trắng thật đẹp.
parrot|オウム|con vẹt|parrot|The parrot can say hello.|オウムは あいさつが できます。|Con vẹt biết nói xin chào.
chicken|にわとり|con gà|chicken|The chicken lays fresh eggs.|にわとりは たまごを うみます。|Con gà đẻ trứng tươi.`,
snacks: `
donut|ドーナツ|bánh rán vòng|doughnut|I eat a pink donut.|わたしは ピンクの ドーナツを たべます。|Tớ ăn bánh rán vòng màu hồng.
chocolate|チョコレート|sô-cô-la|chocolate-bar|This chocolate tastes very good.|この チョコレートは とても おいしいです。|Thanh sô-cô-la này rất ngon.
honey|はちみつ|mật ong|honey-pot|Bears love to eat honey.|くまは はちみつが だいすきです。|Gấu rất thích ăn mật ong.
popcorn|ポップコーン|bắp rang bơ|popcorn|We eat popcorn at the movies.|えいがで ポップコーンを たべます。|Chúng tớ ăn bắp rang bơ khi xem phim.
pie|パイ|bánh nướng|pie|Mom baked an apple pie.|おかあさんが アップルパイを やきました。|Mẹ nướng một chiếc bánh táo.
pudding|プリン|bánh pudding|custard|The yellow pudding is soft.|きいろい プリンは やわらかいです。|Bánh pudding màu vàng thật mềm.
tea|おちゃ|trà|teacup-without-handle|Grandpa drinks hot green tea.|おじいちゃんは あつい おちゃを のみます。|Ông uống trà xanh nóng.
soup|スープ|món súp (canh)|pot-of-food|This hot soup is yummy.|この あつい スープは おいしいです。|Món súp nóng này thật ngon.
burger|ハンバーガー|bánh mì kẹp thịt|hamburger|I want a big burger.|わたしは おおきい ハンバーガーが ほしいです。|Tớ muốn một chiếc bánh kẹp thịt to.
fries|フライドポテト|khoai tây chiên|french-fries|These hot fries are salty.|この あつい ポテトは しおあじです。|Khoai tây chiên nóng này có vị mặn.`,
sports: `
baseball|やきゅう|bóng chày|baseball|We play baseball on Sunday.|にちようびに やきゅうを します。|Chủ nhật chúng tớ chơi bóng chày.
tennis|テニス|quần vợt|tennis|She hits the tennis ball.|かのじょは テニスボールを うちます。|Bạn ấy đánh quả bóng quần vợt.
basketball|バスケットボール|bóng rổ|basketball|He plays basketball at school.|かれは がっこうで バスケを します。|Cậu ấy chơi bóng rổ ở trường.
volleyball|バレーボール|bóng chuyền|volleyball|We love to play volleyball.|わたしたちは バレーボールが だいすきです。|Chúng tớ rất thích chơi bóng chuyền.
golf|ゴルフ|đánh gôn|flag-in-hole|Grandpa likes to play golf.|おじいちゃんは ゴルフが すきです。|Ông thích chơi đánh gôn.
bowling|ボウリング|trò bowling|bowling|Bowling is fun for everyone.|ボウリングは みんなで たのしいです。|Trò bowling vui cho tất cả mọi người.
boxing|ボクシング|quyền anh|boxing-glove|He wears red boxing gloves.|かれは あかい ボクシンググローブを つけます。|Cậu ấy đeo găng tay quyền anh đỏ.
skating|スケート|trượt băng|ice-skate|I go skating on ice.|わたしは こおりの うえで スケートを します。|Tớ đi trượt băng trên mặt băng.
surfing|サーフィン|lướt sóng|person-surfing|Surfing on big waves is fun.|おおきな なみで サーフィンは たのしいです。|Lướt sóng trên con sóng lớn thật vui.
karate|からて|võ karate|martial-arts-uniform|My sister learns karate.|あねは からてを ならっています。|Chị tớ đang học võ karate.`,
space: `
earth|ちきゅう|Trái Đất|globe-showing-asia-australia|We all live on Earth.|わたしたちは みんな ちきゅうに すんでいます。|Tất cả chúng ta sống trên Trái Đất.
planet|わくせい|hành tinh|ringed-planet|That planet has bright rings.|あの わくせいには わっかが あります。|Hành tinh kia có vành đai sáng.
alien|うちゅうじん|người ngoài hành tinh|alien|The green alien waves hello.|みどりの うちゅうじんが てを ふります。|Người ngoài hành tinh xanh vẫy tay chào.
comet|すいせい|sao chổi|comet|A bright comet flies past.|あかるい すいせいが とんでいきます。|Một ngôi sao chổi sáng bay qua.
satellite|じんこうえいせい|vệ tinh|satellite|The satellite circles our Earth.|じんこうえいせいは ちきゅうを まわります。|Vệ tinh bay quanh Trái Đất của chúng ta.
telescope|ぼうえんきょう|kính thiên văn|telescope|Look through my big telescope.|おおきな ぼうえんきょうで のぞいてね。|Hãy nhìn qua kính thiên văn to của tớ.
wind|かぜ|gió|wind-face|The strong wind blows leaves.|つよい かぜが はっぱを ふきます。|Cơn gió mạnh thổi bay lá.
lightning|かみなり|tia chớp (sét)|high-voltage|Bright lightning flashes in the sky.|そらに あかるい かみなりが ひかります。|Tia chớp sáng lóe lên trên bầu trời.
tornado|たつまき|lốc xoáy|tornado|A big tornado spins fast.|おおきな たつまきが はやく まわります。|Cơn lốc xoáy lớn quay nhanh.
volcano|かざん|núi lửa|volcano|Smoke comes from the volcano.|かざんから けむりが でています。|Khói bốc ra từ ngọn núi lửa.`,
fairy: `
dragon|ドラゴン|con rồng|dragon|My friendly dragon can fly.|わたしの やさしい ドラゴンは とべます。|Chú rồng thân thiện của tớ biết bay.
unicorn|ユニコーン|kỳ lân một sừng|unicorn|The white unicorn runs fast.|しろい ユニコーンが はやく はしります。|Kỳ lân trắng chạy thật nhanh.
ghost|おばけ|con ma|ghost|The little ghost says boo!|ちいさな おばけが ばあっと いいます。|Con ma nhỏ kêu hù kìa!
troll|トロール|người khổng lồ troll|troll|A funny troll lives here.|おもしろい トロールが ここに すんでいます。|Một chú troll vui tính sống ở đây.
wand|まほうの つえ|đũa thần|magic-wand|Wave the shiny magic wand!|ぴかぴかの まほうの つえを ふって！|Hãy vẫy chiếc đũa thần lấp lánh nào!
sword|けん|thanh kiếm|dagger|The hero holds a sword.|ゆうしゃは けんを もっています。|Người anh hùng cầm một thanh kiếm.
shield|たて|chiếc khiên|shield|The strong shield protects me.|つよい たてが わたしを まもります。|Chiếc khiên chắc chắn bảo vệ tớ.
jewel|ほうせき|viên ngọc quý|gem-stone|This red jewel shines brightly.|この あかい ほうせきは かがやきます。|Viên ngọc đỏ này tỏa sáng rực rỡ.
arrow|や|mũi tên|bow-and-arrow|The arrow flew very far.|やは とても とおくまで とびました。|Mũi tên bay thật xa.
pumpkin|かぼちゃ|quả bí ngô|jack-o-lantern|We carve a big pumpkin.|おおきな かぼちゃを ほります。|Chúng tớ khắc một quả bí ngô to.`
};

// id, tên Nhật, tên Việt, màu nền, màu đậm, hình trang trí đảo, tên quái vật (ja, vi)
const THEMES = [
  ['animals','どうぶつ','Động vật','#7ccb4f','#2f7d32',['lion','rabbit-face','monkey-face'],'ガオー','Gao'],
  ['fruits','くだもの','Trái cây','#ff8a80','#b8323a',['red-apple','pineapple','grapes'],'ジュジュ','Juju'],
  ['colors','いろ','Màu sắc','#ffc93d','#a35c00',['artist-palette','crayon','rainbow'],'イロロ','Iroro'],
  ['numbers','かず','Số đếm','#5ea8ff','#1b4fa8',['input-numbers','abacus','game-die'],'カズン','Kazun'],
  ['body','からだ','Cơ thể','#ffab76','#a8481a',['raised-hand','eye','foot'],'ミミゴン','Mimigon'],
  ['food','たべもの','Đồ ăn','#ffd06b','#9a5200',['pizza','shortcake','cookie'],'パックン','Pakkun'],
  ['school','がっこう','Trường học','#8fd0c0','#1f6b5c',['school','pencil','backpack'],'ノートン','Noton'],
  ['vehicles','のりもの','Xe cộ','#8bb7ff','#24489a',['rocket','locomotive','automobile'],'ブーブン','Bubun'],
  ['nature','しぜん','Thiên nhiên','#8edc7a','#23703a',['rainbow','deciduous-tree','hibiscus'],'モクモク','Mokumoku'],
  ['home','おうち','Ngôi nhà','#f7a8b8','#9b3157',['house','bed','key'],'ドアラン','Doaran'],
  ['clothes','ふく','Quần áo','#c3a6ff','#5a37a0',['dress','top-hat','socks'],'フクロン','Fukuron'],
  ['actions','うごき','Hành động','#ff9f5a','#a13f08',['person-running','woman-dancing','person-climbing'],'ピョンタ','Pyonta'],
  // vùng biển 2 (từ đảo NEWSEA): mở khi đảo đầu tiên đạt
  ['people','かぞくと ひと','Gia đình và mọi người','#ffb3c7','#a33a62',['people-hugging','baby','old-man'],'ハートン','Haton'],
  ['toys','おもちゃと がっき','Đồ chơi, nhạc cụ','#63d6cd','#136f69',['robot','soccer-ball','guitar'],'ピコピコ','Pikopiko'],
  ['sea','うみの いきもの','Sinh vật biển','#6fb4ff','#1c4f9c',['spouting-whale','octopus','dolphin'],'ザブーン','Zabun'],
  ['veggies','やさい','Rau củ','#9bd65f','#3f7d14',['carrot','tomato','broccoli'],'ハッパー','Happa'],
  ['feelings','きもちと ようす','Cảm xúc','#ffdc62','#8f6200',['grinning-face-with-big-eyes','pouting-face','hot-face'],'ニコプン','Nikopun'],
  ['zoo','どうぶつえん','Sở thú','#e0a56e','#7d4a1f',['elephant','giraffe','panda'],'ドシドシ','Doshidoshi'],
  ['town','まち','Thị trấn','#aab6d0','#434e6b',['tokyo-tower','castle','station'],'ビルゴン','Birugon'],
  ['jobs','おしごと','Nghề nghiệp','#f59aa8','#962b45',['astronaut','police-officer','cook'],'ハタラキン','Hatarakin'],
  // vùng biển 3 (từ đảo SEA3): mở khi đạt ít nhất 4 đảo bất kỳ
  ['bugs','むし','Côn trùng, vật nhỏ','#98db63','#2e7d22',['butterfly','lady-beetle','frog'],'ムシゴン','Mushigon'],
  ['farm','ぼくじょうと とり','Nông trại và chim','#f2c166','#9c6010',['duck','horse','owl'],'コケトン','Koketon'],
  ['snacks','おやつ','Ăn vặt','#ff9cb8','#b53362',['doughnut','chocolate-bar','hamburger'],'モグリン','Mogurin'],
  ['sports','スポーツ','Thể thao','#5ec4f0','#16649c',['basketball','tennis','baseball'],'ダッシュン','Dasshun'],
  ['space','うちゅうと ちきゅう','Vũ trụ và Trái Đất','#8b8ef5','#363399',['ringed-planet','alien','volcano'],'ホシドン','Hoshidon'],
  ['fairy','おとぎばなし','Truyện cổ tích','#d991f5','#7b2a9e',['dragon','unicorn','magic-wand'],'マホリン','Mahorin']
].map(([id,ja,vi,c,d,art,mja,mvi]) => ({id,ja,vi,c,d,art,mja,mvi,
  words: RAW[id].trim().split('\n').map(l => {
    const [en,wja,wvi,pic,s,sja,svi] = l.trim().split('|');
    return {id:en, en, ja:wja, vi:wvi, pic, s, sja, svi, th:id};
  })}));
const NEWSEA = 12;
const SEA3 = 20;
const PASS = 16; // số sao tối thiểu (cùng với cả 8 màn có ít nhất 1 sao) để đạt đảo và mở đảo tiếp theo (tối đa 24)
const WORDS = Object.fromEntries(THEMES.flatMap(t => t.words).map(w => [w.id, w]));

// Bảng chữ cái: chữ | từ | hình | Nhật | Việt
const ABC = `a|apple|red-apple|りんご|quả táo
b|bear|bear|くま|con gấu
c|cat|cat-face|ねこ|con mèo
d|dog|dog-face|いぬ|con chó
e|egg|egg|たまご|quả trứng
f|fish|tropical-fish|さかな|con cá
g|grapes|grapes|ぶどう|quả nho
h|house|house|いえ|ngôi nhà
i|ice|ice|こおり|nước đá
j|juice|beverage-box|ジュース|nước ép
k|key|key|かぎ|chìa khóa
l|lion|lion|ライオン|sư tử
m|monkey|monkey-face|さる|con khỉ
n|nose|nose|はな|cái mũi
o|orange|tangerine|オレンジ|quả cam
p|pig|pig-face|ぶた|con lợn
q|queen|princess|じょおうさま|nữ hoàng
r|rabbit|rabbit-face|うさぎ|con thỏ
s|sun|sun|たいよう|mặt trời
t|tree|deciduous-tree|き|cái cây
u|umbrella|umbrella|かさ|cái ô
v|violin|violin|バイオリン|đàn vĩ cầm
w|watch|watch|うでどけい|đồng hồ đeo tay
x|fox|fox|きつね|con cáo
y|yo-yo|yo-yo|ヨーヨー|con quay yo-yo
z|zebra|zebra|しまうま|ngựa vằn`.split('\n').map(l => { const [l1,en,pic,ja,vi] = l.split('|'); return {l:l1,en,pic,ja,vi}; });

// Đồ cho rồng: hình | giá xu
const HATS = [['ribbon',30],['billed-cap',50],['sunflower',70],['womans-hat',90],['top-hat',120],
  ['rescue-workers-helmet',150],['graduation-cap',200],['glowing-star',260],['crown',350]];

// Màu rồng: id | giá xu | [thân, đậm, sáng, bụng]
const SKINS = [
  ['', 0, ['#ff7a5c','#d44a35','#ffa58c','#ffe9c7']],
  ['sky', 60, ['#4bb3ff','#1e6ec7','#9ad6ff','#e4f5ff']],
  ['leaf', 80, ['#5fd068','#258a38','#a4ec9e','#e9fce4']],
  ['berry', 110, ['#a86bf5','#6731b8','#d2b0ff','#f4eaff']],
  ['pink', 150, ['#ff7cb5','#c73a7a','#ffb8d8','#fff0f7']],
  ['gold', 200, ['#ffbe2e','#cc7a00','#ffe082','#fff7d6']]
];

// 24 nhãn dán (tên hình có sẵn trong img/)
const STICKERS = [
  'rainbow','sun','crescent-moon','snowflake','hibiscus','lion',
  'panda','dolphin','penguin','spouting-whale','koala','tiger-face',
  'rocket','castle','robot','balloon','shortcake','pizza',
  'strawberry','pineapple','astronaut','ninja','princess','glowing-star'
];

// 6 loại nhiệm vụ mỗi ngày: id | mục tiêu | hình
const QUESTS = [
  ['ans', 20, 'sparkles'],
  ['stage', 2, 'world-map'],
  ['mini', 2, 'video-game'],
  ['run', 5, 'fire'],
  ['star3', 1, 'star'],
  ['chest', 2, 'wrapped-gift']
];

// Món rồng con xin ăn (audio/f_<từ>.mp3): từ -> mạo từ
const WANT = {apple:'an',banana:'a',orange:'an',grapes:'some',peach:'a',lemon:'a',melon:'some',cherry:'a',strawberry:'a',pineapple:'some',
  egg:'an',milk:'some',rice:'some',bread:'some',cake:'some',pizza:'some',candy:'some',cheese:'some',cookie:'a',sandwich:'a',
  corn:'some',carrot:'a',potato:'a',tomato:'a',lettuce:'some',broccoli:'some',cucumber:'a',mushroom:'a'};
const PRAISE = ['Great job!','Excellent!','You did it!','Awesome!'];

// Chữ giao diện: [Nhật, Việt]
const T = {
  title:['ことばアイランド','Đảo Từ Vựng'],
  sub:['ドラゴンと いっしょに えいごの ぼうけん！','Cùng rồng con phiêu lưu tiếng Anh!'],
  start:['ぼうけんに でかける','Bắt đầu phiêu lưu'],
  other:['Tiếng Việt','日本語'],
  map:['ちず','Bản đồ'], review:['あそぶ','Chơi'], book:['ずかん','Từ điển'],
  friends:['なかま','Bạn bè'], room:['ドラゴン','Rồng con'],
  abc:['ABCビーチ','Bãi biển ABC'], abcHow:['もじを タッチして おとを きこう','Chạm vào chữ để nghe âm'],
  abcQuiz:['ABCクイズに ちょうせん','Thử thách đố chữ ABC'], abcQ:['きこえた もじは どれ？','Con nghe thấy chữ nào?'],
  st:[['おぼえる 1','Học từ 1'],['おぼえる 2','Học từ 2'],['ふうせんわり','Bắn bóng bay'],['ペアさがし','Tìm cặp'],['スペル','Ghép chữ'],['ボス','Trùm cuối'],['ぶんづくり','Xếp câu'],['スーパーボス','Siêu trùm']],
  std:[['あたらしい ことば 5つ','5 từ mới'],['あたらしい ことば 5つ','5 từ mới'],['きいて ふうせんを わろう','Nghe rồi chọc bóng'],['えと えいごを あわせよう','Ghép hình với từ'],['もじを ならべよう','Xếp chữ cái thành từ'],['モンスターと しょうぶ','Đấu với quái vật'],['ことばを ならべて ぶんに しよう','Xếp các từ thành câu'],['つよい モンスターと しょうぶ','Đấu với quái vật mạnh hơn']],
  next:['つぎへ','Tiếp'], quizGo:['クイズに ちょうせん','Vào câu đố'],
  say:['きいて、まねして いってみよう！','Nghe rồi đọc theo nhé!'], slow:['ゆっくり','Chậm'], listen:['きく','Nghe'], sentence:['れいぶん','Câu ví dụ'],
  qL:['きこえた えを えらんでね','Chọn hình con nghe thấy'], qW:['えいごで なんて いう？','Tiếng Anh gọi là gì?'], qM:['どういう いみ？','Từ này nghĩa là gì?'],
  qS:['もじを じゅんばんに タッチ','Chạm chữ cái theo thứ tự'], qO:['ことばを じゅんばんに タッチ','Chạm các từ theo thứ tự'], qP:['きこえた ふうせんを わろう','Chọc quả bóng con nghe thấy'], qC:['おなじ なかまの カードを 2まい みつけよう','Tìm 2 thẻ cùng nghĩa'],
  clear:['クリア！','Hoàn thành!'], bossWin:['が なかまに なった！','đã thành bạn của con!'],
  lose:['おしい！ もういちど やってみよう','Tiếc quá! Thử lại nào'], loseSub:['まちがえた ことばを ずかんで みると つよくなるよ','Xem lại từ sai trong Từ điển để mạnh hơn nhé'],
  again:['もういちど','Chơi lại'], toMap:['ちずへ','Về bản đồ'], nextSt:['つぎの ステージ','Màn tiếp theo'], nextIsl:['つぎの しまへ','Sang đảo mới'],
  lvup:['レベルアップ！','Lên cấp!'], evo:['ドラゴンが せいちょうした！','Rồng con đã lớn lên!'],
  sea2:['あたらしい うみ','Vùng biển mới'], sea2D:['さいしょの しまを クリアしたよ！ 8つの しまへ いってみよう','Đã đạt đảo đầu tiên! Khám phá 8 đảo mới nào'], lock2:['さいしょの しまを クリアすると ひらくよ','Đạt đảo đầu tiên để mở'],
  sea3:['3ばんめの うみ','Vùng biển 3'], sea3D:['4つの しまを クリアしたよ！ 6つの あたらしい しまへ いってみよう','Đã đạt 4 đảo! Khám phá 6 đảo mới nào'], lock3:['どの しまでも 4つ クリアすると ひらくよ','Đạt 4 đảo bất kỳ để mở'],
  lock:['まえの しまを クリアすると ひらくよ','Đạt đảo trước để mở'], lockSt:['まえの ステージを クリアしてね','Hãy qua màn trước đã'],
  lockBoth:['{t}の しま：まだ {s}ステージ、ほし あと {n}こ','Đảo {t}: còn {s} màn chưa chơi, cần thêm {n} sao'],
  lockStOnly:['{t}の しま：まだ {s}ステージ クリアしてないよ','Đảo {t}: còn {s} màn chưa chơi'],
  lockStarOnly:['{t}の しま：ほし あと {n}こ たりないよ','Đảo {t}: cần thêm {n} sao'],
  lockSea3:['どの しまでも 4つ クリアすると ひらくよ（あと {n}つ）','Đạt 4 đảo bất kỳ để mở (còn thiếu {n} đảo)'],
  islNeed:['ほし：{n} / {p}（つぎの しまを ひらく）','Sao: {n} / {p} để mở đảo tiếp theo'],
  leftSt:['まだ {n}ステージ のこっているよ','Còn {n} màn chưa chơi'],
  retryHint:['ほしが たりないよ！ ほし3つを めざそう','Chưa đủ sao! Chơi lại màn dưới 3 sao nhé'],
  islPass:['この しまは クリア！','Đảo này đã đạt!'],
  moreStars:['ほしを もっと あつめよう','Kiếm thêm sao'],
  newIslOpen:['あたらしい しまが ひらいたよ！','Đảo mới đã mở!'],
  needBoth:['まだ {s}ステージ、ほし あと {n}こで つぎの しまが ひらくよ','Còn {s} màn chưa chơi, cần thêm {n} sao để mở đảo mới'],
  needStOnly:['まだ {s}ステージ クリアすると つぎの しまが ひらくよ','Còn {s} màn chưa chơi để mở đảo mới'],
  needStarOnly:['ほし あと {n}こで つぎの しまが ひらくよ','Cần thêm {n} sao để mở đảo mới'],
  missTitle:['もういちど おぼえたい ことば','Từ cần nhớ lại'],
  daily:['きょうの チャレンジ','Thử thách hôm nay'], dailyD:['にがてな ことばを 10もん ふくしゅう','Ôn 10 câu, ưu tiên từ con hay quên'],
  dailyDone:['きょうの ボーナスは もらったよ。まだ れんしゅう できるよ！','Hôm nay đã nhận thưởng rồi. Vẫn luyện thêm được!'],
  dailyBonus:['クリアすると コインが 2ばい','Hoàn thành được gấp đôi xu'], dailyNo:['まず しまで ことばを 5つ おぼえてね','Hãy học 5 từ trên đảo trước nhé'],
  streak:['にち れんぞく','ngày liên tiếp'], known:['おぼえた ことば','Từ đã học'], best:['かんぺきな ことば','Từ đã thuộc'],
  friendsD:['ボスに かつと なかまに なるよ','Thắng trùm để kết bạn'], bookD:['タッチすると おとが でるよ','Chạm để nghe đọc'],
  shop:['きせかえ','Đồ cho rồng'], wear:['つける','Đội'], off:['はずす','Bỏ ra'], poor:['コインが たりないよ','Chưa đủ xu'],
  grow:['つぎの せいちょう：レベル','Lớn tiếp ở cấp'], grown:['いちばん おおきく なった！','Đã lớn hết cỡ!'],
  parent:['おうちの ひとへ','Dành cho phụ huynh'], unlock:['すべての しまを ひらく','Mở khóa tất cả các đảo'],
  code:['セーブコード（ほかの きかいへ うつす・バックアップ）','Mã lưu (sao lưu, chuyển sang máy khác)'], copy:['コピー','Sao chép'], copied:['コピーしました','Đã sao chép'],
  load:['よみこむ','Nạp mã'], paste:['セーブコードを はる','Dán mã lưu vào đây'], bad:['コードが ただしくありません','Mã không đúng'], loaded:['よみこみました','Đã nạp'],
  reset:['さいしょから やりなおす','Xóa tiến độ, chơi lại từ đầu'], reset2:['ほんとうに けす？ もういちど おしてね','Xóa thật chứ? Bấm lần nữa'],
  close:['とじる','Đóng'], quit:['やめる','Thoát'], rest:['20ぷん がんばったね！ とおくを みて めを やすめよう','Con đã chơi 20 phút rồi! Nhìn ra xa cho mắt nghỉ nhé'],
  fly:['ドラゴン フライト','Bay cùng rồng'], flyD:['きこえた えに むかって とぼう','Nghe rồi bay vào đúng hình'], flyQ:['タッチした ところへ とぶよ','Chạm vào đâu, rồng bay tới đó'],
  best2:['さいこう きろく','Kỷ lục'], rec:['しんきろく！','Kỷ lục mới!'], pts:['てん','điểm'],
  feed:['ごはんタイム','Cho rồng ăn'], feedD:['ドラゴンの えいごを きいて たべものを あげよう','Nghe rồng xin món gì rồi cho ăn'], feedQ:['なにが たべたいのかな？','Rồng muốn ăn gì nhỉ?'], egg:['たまごが かえったら あそべるよ（レベル2）','Trứng nở mới chơi được (cấp 2)'], full:['おなか いっぱい！ ありがとう！','No rồi! Cảm ơn nhé!'],
  isle:['わたしの しま','Đảo của con'], isleD:['おぼえた ことばで しまを かざろう','Trang trí đảo bằng những từ đã học'], isleH:['したの えを タッチして おく・ゆびで うごかす・したに もどすと かたづけ','Chạm hình bên dưới để đặt, kéo để di chuyển, kéo xuống dưới để cất'], isleFull:['しまが いっぱいだよ','Đảo đã đầy rồi'],
  deco:['「わたしの しま」の かざりが ふえたよ！','Có đồ mới để trang trí "Đảo của con"!'], need5:['ことばを 5つ おぼえると あそべるよ','Học 5 từ là chơi được'], need10:['ことばを 10こ おぼえると あそべるよ','Học 10 từ là chơi được'],
  echo:['おぼえて タッチ','Nhớ theo rồng'], echoD:['きこえた じゅんばんに えを タッチ','Nghe chuỗi từ rồi chạm đúng thứ tự'], echoQ:['きこえた じゅんばんに タッチしよう','Chạm hình theo thứ tự con nghe thấy'],
  tower:['ドラゴン タワー','Tháp rồng'], towerD:['20かいを めざして クイズに ちょうせん','Leo 20 tầng với câu đố tổng hợp'], floor:['かい','Tầng'], heal:['ハートが 1つ かいふく！','Hồi 1 tim!'], towerAt:['ここまで のぼったよ','Đã leo tới'],
  whack:['モンスター たたき','Đập quái vật'], whackD:['きこえた えを もつ モンスターを タッチ','Nghe rồi chạm quái vật cầm đúng hình'],
  race:['モンスター レース','Đua với quái vật'], raceD:['きこえた えを えらんで モンスターと きょうそう','Nghe từ chọn hình để đua với quái vật'],
  raceWin:['ゴール！ モンスターに かったよ！','Về đích trước! Con thắng quái vật rồi!'], raceLose:['もうちょっと だったね！ つぎは かつぞ！','Suýt nữa thì thắng rồi! Lần sau cố lên nhé!'],
  wins:['かった かいすう','Số trận thắng'], turbo:['ターボ！','Tăng tốc!'],
  guess:['ひみつの え','Hình bí mật'], guessD:['すこしずつ みえる えを はやく あてよう','Đoán hình hé lộ dần, càng sớm càng nhiều điểm'], guessQ:['なんの えかな？','Đây là hình gì nhỉ?'],
  catch:['もじ キャッチ','Hứng chữ'], catchD:['おちてくる もじを じゅんばんに うけとめよう','Hứng chữ cái rơi theo đúng thứ tự'],
  chest:['たからばこを あけよう！','Chạm mở rương báu!'], stkNew:['あたらしい シール！','Nhãn dán mới!'],
  stickers:['シール ちょう','Bộ nhãn dán'], stickersD:['たからばこから あつめよう','Mở rương báu để sưu tầm'],
  pet:['ドラゴンを タッチ','Chạm rồng con'], petHint:['ドラゴンを タッチしてね！','Chạm vào rồng con nhé!'], petHi:['いっしょに あそぼう！','Cùng chơi nào!'],
  colors2:['ドラゴンの いろ','Màu rồng con'], use:['かえる','Đổi màu'], using:['つかってる','Đang dùng'],
  sk_:['もとの いろ','Màu gốc'], sk_sky:['そら','Xanh trời'], sk_leaf:['みどり','Xanh lá'], sk_berry:['むらさき','Tím nho'], sk_pink:['ピンク','Hồng đào'], sk_gold:['ゴールド','Vàng óng'],
  qTitle:['きょうの ミッション','Nhiệm vụ hôm nay'], qBonus:['3つ クリアで +30','Đủ 3 thưởng +30'], qAllDone:['ぜんぶ クリア！','Xong cả 3!'],
  qDone:['ミッション クリア！ 「あそぶ」で もらおう','Xong nhiệm vụ! Vào "Chơi" để nhận thưởng'],
  q_ans:['20かい せいかい しよう','Trả lời đúng 20 lần'], q_stage:['しまの ステージを 2つ クリア','Qua 2 màn trên đảo'],
  q_mini:['「あそぶ」で 2かい あそぼう','Chơi 2 trò trong mục Chơi'], q_run:['5かい れんぞく せいかい','Đạt chuỗi đúng 5'],
  q_star3:['ほし 3つを 1かい とろう','Được 3 sao một lần'], q_chest:['たからばこを 2かい あけよう','Mở 2 rương báu'],
  bonusSt:['ボーナス ステージ','Màn thưởng'],
  music:['おんがく','Nhạc nền'], bonus:['れんぞく ボーナス','Thưởng chuỗi đúng'],
  combo:['れんぞく','liên tiếp'], yes:['せいかい！','Đúng rồi!'], no:['おしい！','Suýt đúng!'], lv:['レベル','Cấp']
};
