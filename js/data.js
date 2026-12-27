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
write|かく（じを かく）|viết|writing-hand|I write my name.|わたしは なまえを かきます。|Tớ viết tên mình.`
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
  ['actions','うごき','Hành động','#ff9f5a','#a13f08',['person-running','woman-dancing','person-climbing'],'ピョンタ','Pyonta']
].map(([id,ja,vi,c,d,art,mja,mvi]) => ({id,ja,vi,c,d,art,mja,mvi,
  words: RAW[id].trim().split('\n').map(l => {
    const [en,wja,wvi,pic,s,sja,svi] = l.trim().split('|');
    return {id:en, en, ja:wja, vi:wvi, pic, s, sja, svi, th:id};
  })}));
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

// Món rồng con xin ăn (audio/f_<từ>.mp3): từ -> mạo từ
const WANT = {apple:'an',banana:'a',orange:'an',grapes:'some',peach:'a',lemon:'a',melon:'some',cherry:'a',strawberry:'a',pineapple:'some',
  egg:'an',milk:'some',rice:'some',bread:'some',cake:'some',pizza:'some',candy:'some',cheese:'some',cookie:'a',sandwich:'a'};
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
  st:[['おぼえる 1','Học từ 1'],['おぼえる 2','Học từ 2'],['ふうせんわり','Bắn bóng bay'],['ペアさがし','Tìm cặp'],['スペル','Ghép chữ'],['ボス','Trùm cuối']],
  std:[['あたらしい ことば 5つ','5 từ mới'],['あたらしい ことば 5つ','5 từ mới'],['きいて ふうせんを わろう','Nghe rồi chọc bóng'],['えと えいごを あわせよう','Ghép hình với từ'],['もじを ならべよう','Xếp chữ cái thành từ'],['モンスターと しょうぶ','Đấu với quái vật']],
  next:['つぎへ','Tiếp'], quizGo:['クイズに ちょうせん','Vào câu đố'],
  say:['きいて、まねして いってみよう！','Nghe rồi đọc theo nhé!'], slow:['ゆっくり','Chậm'], listen:['きく','Nghe'], sentence:['れいぶん','Câu ví dụ'],
  qL:['きこえた えを えらんでね','Chọn hình con nghe thấy'], qW:['えいごで なんて いう？','Tiếng Anh gọi là gì?'], qM:['どういう いみ？','Từ này nghĩa là gì?'],
  qS:['もじを じゅんばんに タッチ','Chạm chữ cái theo thứ tự'], qP:['きこえた ふうせんを わろう','Chọc quả bóng con nghe thấy'], qC:['おなじ なかまの カードを 2まい みつけよう','Tìm 2 thẻ cùng nghĩa'],
  clear:['クリア！','Hoàn thành!'], bossWin:['が なかまに なった！','đã thành bạn của con!'],
  lose:['おしい！ もういちど やってみよう','Tiếc quá! Thử lại nào'], loseSub:['まちがえた ことばを ずかんで みると つよくなるよ','Xem lại từ sai trong Từ điển để mạnh hơn nhé'],
  again:['もういちど','Chơi lại'], toMap:['ちずへ','Về bản đồ'], nextSt:['つぎの ステージ','Màn tiếp theo'], nextIsl:['つぎの しまへ','Sang đảo mới'],
  lvup:['レベルアップ！','Lên cấp!'], evo:['ドラゴンが せいちょうした！','Rồng con đã lớn lên!'],
  lock:['まえの しまの ボスに かつと ひらくよ','Thắng trùm đảo trước để mở'], lockSt:['まえの ステージを クリアしてね','Hãy qua màn trước đã'],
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
  deco:['「わたしの しま」の かざりが ふえたよ！','Có đồ mới để trang trí "Đảo của con"!'], need5:['ことばを 5つ おぼえると あそべるよ','Học 5 từ là chơi được'], music:['おんがく','Nhạc nền'], bonus:['れんぞく ボーナス','Thưởng chuỗi đúng'],
  combo:['れんぞく','liên tiếp'], yes:['せいかい！','Đúng rồi!'], no:['おしい！','Suýt đúng!'], lv:['レベル','Cấp']
};
