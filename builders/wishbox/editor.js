/* ===================== Данные редактора ===================== */
const LANGS = ["ru", "en", "de", "fr", "es", "ko", "zh", "ja"];
const LANG_NAMES = { ru: "Русский", en: "English", de: "Deutsch", fr: "Français", es: "Español", ko: "한국어", zh: "中文", ja: "日本語" };

const TEXTS = {
  ru: {
    title: "Коробка пожеланий от кота Миднайта",
    lede: "С Днём учителя! Поднимите любую крышку: под каждой кот Миднайт оставил для вас записку.",
    sig: "Кот Миднайт", refill: "Наполнить коробку заново", next: "Открыть ещё одну",
    statusNone: "{n} крышек, все закрыты", statusSome: "Открыто {a} из {n}",
    statusAll: "Все крышки открыты. Наполните коробку заново — будут новые пожелания.",
    lidClosed: "Крышка {i}, закрыта", lidOpen: "Крышка {i}, открыта. Прочитать пожелание ещё раз",
    soundOn: "Включить звук", soundOff: "Выключить звук", lang: "Язык",
    catAlt: "Чёрный кот Миднайт сидит на коробке на фоне луны"
  },
  en: {
    title: "Midnight's box of wishes for teachers",
    lede: "Happy Teachers' Day. Lift any lid: Midnight the Cat has tucked a note under each one, just for you.",
    sig: "Midnight the Cat", refill: "Refill the box", next: "Pick another lid",
    statusNone: "{n} lids, all closed", statusSome: "{a} of {n} lids opened",
    statusAll: "Every lid is open. Refill the box for new wishes.",
    lidClosed: "Lid {i}, closed", lidOpen: "Lid {i}, opened. Read the wish again",
    soundOn: "Turn sound on", soundOff: "Turn sound off", lang: "Language",
    catAlt: "Midnight, a black cat, sitting on the box in front of the moon"
  },
  de: {
    title: "Midnights Wunschbox für Lehrerinnen und Lehrer",
    lede: "Alles Gute zum Tag der Lehrerinnen und Lehrer! Heben Sie einen Deckel an: Kater Midnight hat unter jeden eine Nachricht für Sie gelegt.",
    sig: "Kater Midnight", refill: "Box neu füllen", next: "Noch einen Deckel öffnen",
    statusNone: "{n} Deckel, alle geschlossen", statusSome: "{a} von {n} Deckeln geöffnet",
    statusAll: "Alle Deckel sind offen. Füllen Sie die Box neu für neue Wünsche.",
    lidClosed: "Deckel {i}, geschlossen", lidOpen: "Deckel {i}, geöffnet. Wunsch noch einmal lesen",
    soundOn: "Ton einschalten", soundOff: "Ton ausschalten", lang: "Sprache",
    catAlt: "Midnight, ein schwarzer Kater, sitzt vor dem Mond auf der Box"
  },
  fr: {
    title: "La boîte à vœux de Midnight pour les enseignants",
    lede: "Bonne fête des enseignants ! Soulevez un couvercle : Midnight le chat a glissé un petit mot sous chacun, rien que pour vous.",
    sig: "Midnight le chat", refill: "Remplir la boîte", next: "Ouvrir un autre couvercle",
    statusNone: "{n} couvercles, tous fermés", statusSome: "{a} couvercles ouverts sur {n}",
    statusAll: "Tous les couvercles sont ouverts. Remplissez la boîte pour de nouveaux vœux.",
    lidClosed: "Couvercle {i}, fermé", lidOpen: "Couvercle {i}, ouvert. Relire le vœu",
    soundOn: "Activer le son", soundOff: "Couper le son", lang: "Langue",
    catAlt: "Midnight, un chat noir, assis sur la boîte devant la lune"
  },
  es: {
    title: "La caja de deseos de Midnight para docentes",
    lede: "¡Feliz Día del Docente! Levante cualquier tapa: el gato Midnight ha dejado una nota debajo de cada una, solo para usted.",
    sig: "El gato Midnight", refill: "Rellenar la caja", next: "Abrir otra tapa",
    statusNone: "{n} tapas, todas cerradas", statusSome: "{a} de {n} tapas abiertas",
    statusAll: "Todas las tapas están abiertas. Rellene la caja para recibir nuevos deseos.",
    lidClosed: "Tapa {i}, cerrada", lidOpen: "Tapa {i}, abierta. Leer el deseo otra vez",
    soundOn: "Activar el sonido", soundOff: "Silenciar el sonido", lang: "Idioma",
    catAlt: "Midnight, un gato negro, sentado sobre la caja delante de la luna"
  },
  ko: {
    title: "고양이 미드나잇의 선생님 응원 상자",
    lede: "스승의 날을 축하드립니다! 뚜껑을 하나 열어 보세요. 고양이 미드나잇이 뚜껑마다 쪽지를 넣어 두었습니다.",
    sig: "고양이 미드나잇", refill: "상자 다시 채우기", next: "다른 뚜껑 열기",
    statusNone: "뚜껑 {n}개, 모두 닫혀 있음", statusSome: "뚜껑 {n}개 중 {a}개 열림",
    statusAll: "뚜껑이 모두 열렸습니다. 상자를 다시 채우면 새 쪽지가 나옵니다.",
    lidClosed: "{i}번 뚜껑, 닫힘", lidOpen: "{i}번 뚜껑, 열림. 쪽지 다시 읽기",
    soundOn: "소리 켜기", soundOff: "소리 끄기", lang: "언어",
    catAlt: "달을 등지고 상자 위에 앉아 있는 검은 고양이 미드나잇"
  },
  zh: {
    title: "黑猫午夜送给老师的祝福盒",
    lede: "教师节快乐！请掀开任意一个盖子：黑猫午夜在每个盖子下面都为您留了一张小纸条。",
    sig: "黑猫午夜", refill: "重新装满盒子", next: "再开一个盖子",
    statusNone: "共 {n} 个盖子，全部关着", statusSome: "已打开 {a} / {n} 个盖子",
    statusAll: "所有盖子都打开了。重新装满盒子，就有新的祝福。",
    lidClosed: "第 {i} 个盖子，未打开", lidOpen: "第 {i} 个盖子，已打开。再读一遍祝福",
    soundOn: "打开声音", soundOff: "关闭声音", lang: "语言",
    catAlt: "黑猫午夜坐在盒子上，身后是一轮月亮"
  },
  ja: {
    title: "黒猫ミッドナイトの「先生へのエール箱」",
    lede: "先生、いつもありがとうございます。好きなふたを開けてみてください。黒猫ミッドナイトが、ひとつひとつにメッセージを入れておきました。",
    sig: "黒猫ミッドナイト", refill: "箱を詰めなおす", next: "別のふたを開ける",
    statusNone: "ふたは{n}個、すべて閉じています", statusSome: "{n}個中{a}個のふたを開けました",
    statusAll: "すべてのふたが開きました。箱を詰めなおすと、新しいメッセージが入ります。",
    lidClosed: "{i}番のふた、閉じています", lidOpen: "{i}番のふた、開いています。もう一度読む",
    soundOn: "音をオンにする", soundOff: "音をオフにする", lang: "言語",
    catAlt: "月を背に、箱の上に座る黒猫ミッドナイト"
  }
};

const PACKS = {
  humor: {
    name: "Юмор Миднайта",
    items: {
      ru: [
        "Пусть ваш кофе остаётся горячим хотя бы до второго глотка. Знаю, я размечтался.",
        "Я сплю шестнадцать часов в сутки и всё равно устаю. Вы справляетесь на шести. Моё почтение — и моя подушка, если понадобится.",
        "Пусть каждое «я забыл тетрадь дома» сопровождается историей, ради которой почти хочется простить.",
        "Сегодня вы объяснили это три раза. Спокойно. Я бы уже после первого что-нибудь скинул со стола.",
        "Бедный храбрый человек. Тридцать котят в одной комнате, и все не спят. Пусть день будет к вам ласков.",
        "Пусть звонок прозвенит ровно тогда, когда вы договорите фразу. Хотя бы раз.",
        "Желаю выходных без единой тетради в сумке. А если проберутся — я на них лягу. Ради вас.",
        "Пусть принтер заработает с первого раза. Я с ним поговорил. Ничего не обещаю: это же принтер.",
        "У вас глаза на затылке, а доплаты за вторую пару нет. Несправедливо. Примите от меня медленное моргание.",
        "Вы сорок раз в день отвечаете на «а почему?» и ни разу не шипите. Я пробовал. Я зашипел.",
        "Пусть отпуск начнётся раньше, чем простуда.",
        "Девяти жизней не хватило бы на вашу работу. Вы справляетесь одной. С Днём учителя — от очень впечатлённого кота."
      ],
      en: [
        "May your coffee stay hot until at least the second sip. I know. I'm dreaming big for you.",
        "I sleep sixteen hours a day and I'm still tired. You do all this on six. You have my deepest respect, and my cushion if you need it.",
        "May every “I forgot my homework” come with a story so good you almost forgive it.",
        "You explained it three times today. Calmly. I would have knocked something off the table after the first.",
        "Poor, brave human. Thirty kittens in one room, all awake at the same time. May today be gentle with you.",
        "May the bell ring exactly when you finish your sentence. Just once. As a treat.",
        "I wish you a weekend with no notebooks in your bag. If any sneak in, I will sit on them. For you.",
        "May the printer work on the first try. I've had a word with it. I can't promise anything. It's a printer.",
        "You have eyes in the back of your head and nobody pays you for the extra pair. Unfair. Have a slow blink from me.",
        "You answer “But why?” forty times a day without hissing. I couldn't. I've tried. I hissed.",
        "May your holiday begin before your cold does.",
        "Nine lives would not be enough to do your job. You manage with one. Happy Teachers' Day from a very impressed cat."
      ],
      de: [
        "Möge Ihr Kaffee wenigstens bis zum zweiten Schluck heiß bleiben. Ich weiß, ich träume groß.",
        "Ich schlafe sechzehn Stunden am Tag und bin trotzdem müde. Sie schaffen das alles mit sechs. Meine Hochachtung – und mein Kissen, falls Sie es brauchen.",
        "Möge jedes „Ich habe mein Heft vergessen“ mit einer Geschichte kommen, die so gut ist, dass Sie es fast verzeihen.",
        "Sie haben es heute dreimal erklärt. In aller Ruhe. Ich hätte nach dem ersten Mal etwas vom Tisch geschubst.",
        "Armer, tapferer Mensch. Dreißig Kätzchen in einem Raum, und alle sind wach. Möge der Tag sanft zu Ihnen sein.",
        "Möge es genau dann klingeln, wenn Sie Ihren Satz beendet haben. Nur ein einziges Mal.",
        "Ich wünsche Ihnen ein Wochenende ohne ein einziges Heft in der Tasche. Schleicht sich doch eins hinein, lege ich mich drauf. Für Sie.",
        "Möge der Drucker beim ersten Versuch funktionieren. Ich habe mit ihm gesprochen. Versprechen kann ich nichts, es ist ein Drucker.",
        "Sie haben Augen im Hinterkopf, und niemand bezahlt Ihnen das zweite Paar. Ungerecht. Nehmen Sie ein langsames Blinzeln von mir.",
        "Sie beantworten vierzigmal am Tag „Aber warum?“, ohne zu fauchen. Ich habe es versucht. Ich habe gefaucht.",
        "Mögen Ihre Ferien vor Ihrer Erkältung beginnen.",
        "Neun Leben würden für Ihren Beruf nicht reichen. Sie schaffen es mit einem. Alles Gute zum Tag der Lehrerinnen und Lehrer – von einem sehr beeindruckten Kater."
      ],
      fr: [
        "Que votre café reste chaud au moins jusqu’à la deuxième gorgée. Je sais, je rêve grand.",
        "Je dors seize heures par jour et je suis quand même fatigué. Vous faites tout cela avec six. Tout mon respect, et mon coussin si besoin.",
        "Que chaque « j’ai oublié mon cahier » vienne avec une histoire si bonne que vous pardonnez presque.",
        "Vous l’avez expliqué trois fois aujourd’hui. Calmement. Moi, dès la première, j’aurais fait tomber quelque chose de la table.",
        "Pauvre humain courageux. Trente chatons dans une seule pièce, tous réveillés. Que la journée soit douce avec vous.",
        "Que la sonnerie retentisse pile à la fin de votre phrase. Juste une fois.",
        "Je vous souhaite un week-end sans un seul cahier dans le sac. S’il en reste, je me coucherai dessus. Pour vous.",
        "Que l’imprimante marche du premier coup. Je lui ai parlé. Je ne promets rien, c’est une imprimante.",
        "Vous avez des yeux derrière la tête et personne ne vous paie la deuxième paire. Injuste. Recevez un lent clignement de ma part.",
        "Vous répondez à « mais pourquoi ? » quarante fois par jour sans feuler. J’ai essayé. J’ai feulé.",
        "Que vos vacances commencent avant votre rhume.",
        "Neuf vies ne suffiraient pas pour faire votre métier. Vous y arrivez avec une seule. Bonne fête des enseignants, de la part d’un chat très impressionné."
      ],
      es: [
        "Que su café siga caliente al menos hasta el segundo sorbo. Lo sé, sueño a lo grande.",
        "Duermo dieciséis horas al día y aun así estoy cansado. Usted hace todo esto con seis. Mis respetos, y mi cojín si lo necesita.",
        "Que cada «se me olvidó el cuaderno» venga con una historia tan buena que casi lo perdone.",
        "Hoy lo ha explicado tres veces. Con calma. Yo, a la primera, ya habría tirado algo de la mesa.",
        "Pobre humano valiente. Treinta gatitos en una sola habitación, y todos despiertos. Que el día sea amable con usted.",
        "Que el timbre suene justo cuando termine su frase. Aunque sea una sola vez.",
        "Le deseo un fin de semana sin un solo cuaderno en el bolso. Si se cuela alguno, me tumbaré encima. Por usted.",
        "Que la impresora funcione a la primera. Ya he hablado con ella. No prometo nada: es una impresora.",
        "Tiene ojos en la nuca y nadie le paga el segundo par. Injusto. Reciba un parpadeo lento de mi parte.",
        "Responde a «¿y por qué?» cuarenta veces al día sin bufar. Yo lo intenté. Bufé.",
        "Que sus vacaciones empiecen antes que su resfriado.",
        "Nueve vidas no bastarían para hacer su trabajo. Usted lo consigue con una. Feliz Día del Docente, de parte de un gato muy impresionado."
      ],
      ko: [
        "선생님의 커피가 적어도 두 번째 모금까지는 따뜻하기를 바랍니다. 네, 제가 꿈이 좀 큽니다.",
        "저는 하루에 열여섯 시간을 자도 피곤합니다. 선생님은 여섯 시간으로 이 모든 걸 해내시죠. 존경합니다. 필요하시면 제 방석도 드릴게요.",
        "“숙제를 집에 두고 왔어요”라는 말마다, 거의 용서하고 싶어질 만큼 재미있는 사연이 따라오기를.",
        "오늘 같은 설명을 세 번 하셨죠. 그것도 차분하게. 저라면 첫 번째에 벌써 책상 위 물건을 떨어뜨렸을 겁니다.",
        "가엾고 용감한 인간이여. 한 교실에 새끼 고양이 서른 마리, 그것도 전부 깨어 있다니. 오늘 하루가 선생님께 다정하기를.",
        "선생님의 말이 끝나는 바로 그 순간에 종이 울리기를. 딱 한 번만이라도.",
        "가방에 공책이 한 권도 없는 주말을 보내시길. 혹시 몰래 들어오면 제가 그 위에 앉아 있겠습니다. 선생님을 위해서요.",
        "프린터가 한 번에 작동하기를. 제가 잘 말해 뒀습니다. 약속은 못 드려요. 프린터니까요.",
        "뒤통수에도 눈이 달리셨는데, 그 눈 몫의 수당은 아무도 안 주네요. 불공평합니다. 제 느린 눈인사를 받아 주세요.",
        "하루에 마흔 번 “근데 왜요?”에 답하시면서 한 번도 하악질을 안 하시다니. 저는 해 봤습니다. 하악질이 나오더군요.",
        "방학이 감기보다 먼저 시작되기를.",
        "아홉 번의 삶으로도 선생님의 일은 다 못 할 겁니다. 선생님은 한 번의 삶으로 해내시죠. 스승의 날을 축하드립니다. 크게 감탄한 고양이 올림."
      ],
      zh: [
        "愿您的咖啡至少热到第二口。我知道，我的梦想有点大。",
        "我每天睡十六个小时还是觉得累。您只睡六个小时，却做完了这一切。向您致敬，需要的话，我的垫子也借给您。",
        "愿每一句“我作业忘在家里了”，都配得上一个好到让您差点原谅的故事。",
        "今天您把同一个问题讲了三遍，而且心平气和。换作是我，讲完第一遍就要把桌上的东西推下去了。",
        "可怜又勇敢的人类啊。一个教室里三十只小猫，还全都醒着。愿今天对您温柔一点。",
        "愿下课铃正好在您说完那句话的时候响起。哪怕只有一次。",
        "祝您度过一个包里没有作业本的周末。要是有本子偷偷溜进去，我就趴在上面。为了您。",
        "愿打印机一次就能成功。我已经跟它谈过了。但我不敢保证，毕竟它是打印机。",
        "您后脑勺上也长着眼睛，却没人给这双眼睛发工资。太不公平了。请收下我慢慢的一次眨眼。",
        "您一天要回答四十次“为什么呀？”，却从不哈气。我试过。我哈气了。",
        "愿假期比感冒来得更早。",
        "九条命也不够做您的工作，您却用一条命就做到了。教师节快乐！一只深感佩服的猫敬上。"
      ],
      ja: [
        "先生のコーヒーが、せめて二口目まで温かいままでありますように。ええ、大きな夢だとは分かっています。",
        "ぼくは一日十六時間寝ても、まだ眠いです。先生は六時間でこれを全部こなしている。心から尊敬します。必要なら、ぼくのクッションもどうぞ。",
        "「宿題を家に忘れました」のひとつひとつに、思わず許したくなるほど面白い言い訳がついてきますように。",
        "今日、同じ説明を三回しましたね。それも穏やかに。ぼくなら一回目で机の上の物を落としています。",
        "気の毒で勇敢な人間よ。ひとつの教室に子猫が三十匹、しかも全員起きている。今日が先生にやさしい一日でありますように。",
        "先生が話し終えた、ちょうどその瞬間にチャイムが鳴りますように。一度でいいから。",
        "かばんにノートが一冊も入っていない週末を過ごせますように。もし紛れ込んだら、ぼくがその上に座っておきます。先生のために。",
        "プリンターが一回で動きますように。ぼくからよく言っておきました。約束はできません。相手はプリンターですから。",
        "先生は頭の後ろにも目があるのに、その分のお給料は出ない。不公平です。ぼくからのゆっくりまばたきを受け取ってください。",
        "一日に四十回「でも、なんで？」に答えて、一度もシャーッと言わない。ぼくは試しました。シャーッと言いました。",
        "お休みが、風邪より先に始まりますように。",
        "九つの命があっても、先生の仕事は務まりません。先生はひとつの命でやりとげている。とても感心している猫より。"
      ]
    }
  },
  warm: {
    name: "Тёплые слова",
    items: {
      ru: [
        "Где-то взрослый человек читает, считает и думает благодаря вам. Он забыл сказать спасибо — мурлычу за него.",
        "Вы сажаете то, что вырастет через годы, когда вас уже не будет рядом. Такое терпение у меня бывает только возле мышиной норы. Спасибо.",
        "Пусть сегодня хоть кто-то скажет: «А это было интересно!» И пусть скажет вслух.",
        "Вы помните все имена, все аллергии и все отговорки. Пусть и о вас сегодня вспомнят без напоминаний.",
        "Желаю класса, который хором скажет: «А-а, теперь понятно!» Этот звук лучше, чем звук открывающейся банки. Почти.",
        "Пусть вам сегодня принесут шоколадку, а не объяснительную."
      ],
      en: [
        "Somewhere a grown-up reads, counts and thinks clearly because of you. They forgot to say thank you, so I'm purring it on their behalf.",
        "You plant things that grow years later, when you're not there to see. That takes a patience I only have for mouse holes. Thank you.",
        "May someone say “that was actually interesting” today. Out loud.",
        "You remember everyone's name, everyone's allergies and everyone's excuses. May someone think of you today without being reminded.",
        "I wish you a whole class saying “Oh, now I get it!” at once. That sound is better than a tin opening. Almost.",
        "May someone bring you a chocolate today instead of an excuse."
      ],
      de: [
        "Irgendwo liest, rechnet und denkt ein Erwachsener klar – dank Ihnen. Er hat vergessen, Danke zu sagen. Ich schnurre es für ihn.",
        "Sie pflanzen, was erst Jahre später wächst, wenn Sie längst nicht mehr dabei sind. So viel Geduld habe ich nur vor Mauselöchern. Danke.",
        "Möge heute jemand sagen: „Das war ja richtig interessant!“ Und zwar laut.",
        "Sie merken sich alle Namen, alle Allergien und alle Ausreden. Möge heute jemand ganz von selbst an Sie denken.",
        "Ich wünsche Ihnen eine Klasse, die im Chor sagt: „Ach so, jetzt verstehe ich!“ Das klingt schöner als eine Dose, die aufgeht. Fast.",
        "Möge Ihnen heute jemand Schokolade bringen statt einer Ausrede."
      ],
      fr: [
        "Quelque part, un adulte lit, compte et réfléchit grâce à vous. Il a oublié de dire merci, alors je ronronne à sa place.",
        "Vous plantez ce qui poussera des années plus tard, quand vous ne serez plus là pour le voir. Je n’ai cette patience que devant un trou de souris. Merci.",
        "Que quelqu’un dise aujourd’hui : « En fait, c’était intéressant ! » Et à voix haute.",
        "Vous retenez tous les prénoms, toutes les allergies et toutes les excuses. Que quelqu’un pense à vous aujourd’hui sans qu’on le lui rappelle.",
        "Je vous souhaite une classe qui s’exclame en chœur : « Ah, j’ai compris ! » Ce son est plus beau qu’une boîte qu’on ouvre. Presque.",
        "Que l’on vous apporte aujourd’hui un chocolat plutôt qu’une excuse."
      ],
      es: [
        "En algún lugar, un adulto lee, cuenta y piensa con claridad gracias a usted. Se le olvidó dar las gracias, así que ronroneo en su nombre.",
        "Usted siembra lo que crecerá años después, cuando ya no esté allí para verlo. Esa paciencia yo solo la tengo delante de un agujero de ratón. Gracias.",
        "Que hoy alguien diga: «¡Pues ha sido interesante!». Y que lo diga en voz alta.",
        "Usted recuerda todos los nombres, todas las alergias y todas las excusas. Que hoy alguien se acuerde de usted sin que se lo recuerden.",
        "Le deseo una clase que diga a coro: «¡Ah, ahora lo entiendo!». Ese sonido es mejor que el de una lata al abrirse. Casi.",
        "Que hoy alguien le traiga un bombón en lugar de una excusa."
      ],
      ko: [
        "어딘가에서 한 어른이 선생님 덕분에 읽고, 셈하고, 생각합니다. 그분이 고맙다는 말을 잊어서, 제가 대신 골골송을 불러 드립니다.",
        "선생님은 몇 해 뒤에야 자랄 씨앗을 심으십니다. 그런 인내심은 저도 쥐구멍 앞에서만 생깁니다. 고맙습니다.",
        "오늘 누군가 “생각보다 재미있었어요!”라고 말해 주기를. 그것도 큰 소리로.",
        "모든 이름과 알레르기와 핑계를 기억하시는 선생님. 오늘은 누군가 먼저 선생님을 떠올려 주기를.",
        "반 전체가 한목소리로 “아, 이제 알겠어요!” 하고 외치는 날이 오기를. 그 소리는 캔 따는 소리보다 좋습니다. 거의요.",
        "오늘은 누군가 핑계 대신 초콜릿을 들고 오기를."
      ],
      zh: [
        "在某个地方，有个大人因为您而会读书、会算数、会思考。他忘了说谢谢，我替他咕噜一声。",
        "您种下的东西，要很多年后才会长大，那时您已不在旁边。这样的耐心，我只在老鼠洞前才有。谢谢您。",
        "愿今天有人说：“其实这节课挺有意思的！”而且是大声说出来。",
        "您记得每个人的名字、过敏和借口。愿今天也有人不用提醒就想起您。",
        "祝您遇到全班齐声说“哦，我懂了！”的那一刻。那声音比开罐头还好听。差一点点。",
        "愿今天有人给您带来的是巧克力，而不是借口。"
      ],
      ja: [
        "どこかで、ひとりの大人が先生のおかげで読み、数え、考えています。お礼を言い忘れたその人の代わりに、ぼくがゴロゴロ言っておきます。",
        "先生がまいた種は、何年もあと、先生がそばにいない頃に育ちます。そんな根気、ぼくはネズミの穴の前でしか出せません。ありがとうございます。",
        "今日、誰かが「意外とおもしろかった！」と言ってくれますように。それも声に出して。",
        "全員の名前も、アレルギーも、言い訳も覚えている先生。今日は誰かが、言われなくても先生のことを思い出してくれますように。",
        "クラス全員が声をそろえて「あ、わかった！」と言う日が来ますように。あの音は缶詰が開く音よりすてきです。ほとんど。",
        "今日は誰かが、言い訳ではなくチョコレートを持ってきてくれますように。"
      ]
    }
  }
};

const LID_DEFAULT = ["#D8436F", "#1F9E8F", "#F0A63A", "#5B9BE3", "#9A86E8", "#7DB548"];
const THEMES = {
  midnight: { name: "Полночь", bg: "#0B0F2B", box: "#1C2458", moon: "#F7D75E", btn: "#F7D75E", paper: "#FFFCF0", lids: LID_DEFAULT },
  dusk: { name: "Сумерки", bg: "#E4E8FA", box: "#252E6B", moon: "#F7D75E", btn: "#161C45", paper: "#FFFCF0", lids: LID_DEFAULT },
  board: { name: "Школьная доска", bg: "#1E3B34", box: "#2C5247", moon: "#F4E9C1", btn: "#F4E9C1", paper: "#FFFDF2", lids: ["#F28B82", "#7FD1B9", "#F6C453", "#8AB4F8", "#C8A6F0", "#B5D56A"] }
};
const FONTS = {
  balsamiq: { name: "Balsamiq Sans — рукописный", link: "family=Balsamiq+Sans:wght@400;700&family=Nunito:wght@400;700" },
  nunito: { name: "Nunito — округлый", link: "family=Nunito:wght@400;700;900" },
  system: { name: "Системный шрифт устройства", link: "" }
};
const SLOTS = [
  { id: "cat", name: "Герой", hint: "720 × 520, прозрачный фон" },
  { id: "blink", name: "Герой с закрытыми глазами", hint: "720 × 520, необязательно" },
  { id: "lid0", name: "Крышка 1", hint: "360 × 360", lid: 0 },
  { id: "lid1", name: "Крышка 2", hint: "360 × 360", lid: 1 },
  { id: "lid2", name: "Крышка 3", hint: "360 × 360", lid: 2 },
  { id: "lid3", name: "Крышка 4", hint: "360 × 360", lid: 3 },
  { id: "lid4", name: "Крышка 5", hint: "360 × 360", lid: 4 },
  { id: "lid5", name: "Крышка 6", hint: "360 × 360", lid: 5 },
  { id: "open", name: "Открытая ячейка", hint: "360 × 360" },
  { id: "paper", name: "Бумага для записки", hint: "512 × 512, бесшовная" },
  { id: "bg", name: "Фон страницы", hint: "1920 × 1280" },
  { id: "stamp", name: "Печать у подписи", hint: "192 × 192, необязательно" },
  { id: "box", name: "Материал коробки", hint: "512 × 512, бесшовная, необязательно" }
];
const BG_SOUNDS = [
  ["none", "Без звука"], ["crickets", "Ночные сверчки"], ["purr", "Мурлыканье"],
  ["musicbox", "Музыкальная шкатулка"], ["rain", "Дождь за окном"], ["pad", "Тихий аккорд"], ["custom", "Свой файл"]
];
const FX_SOUNDS = [["none", "Без звука"], ["pop", "Щелчок и колокольчик"], ["meow", "Мяу"]];
const LID_COUNTS = [6, 9, 12, 16];

/* Готовые антуражи: цвета, герой, значок на крышках и фоновый звук. Тексты не трогают. */
const PRESETS = {
  teacher: { name: "День учителя", hero: { type: "cat", emoji: "🎁", disc: true }, lidMark: { type: "paw", emoji: "⭐" }, bgSound: "crickets",
    colors: { bg: "#0B0F2B", box: "#1C2458", moon: "#F7D75E", btn: "#F7D75E", paper: "#FFFCF0", lids: LID_DEFAULT } },
  newyear: { name: "Новый год", hero: { type: "emoji", emoji: "⛄", disc: true }, lidMark: { type: "emoji", emoji: "❅" }, bgSound: "musicbox",
    colors: { bg: "#0E1B36", box: "#1E4D3B", moon: "#EEF3FA", btn: "#E9B949", paper: "#FFFDF5", lids: ["#D64545", "#2F8F6B", "#E9B949", "#7EC8E3", "#C75B7A", "#6F8FE0"] } },
  birthday: { name: "День рождения", hero: { type: "emoji", emoji: "🎂", disc: true }, lidMark: { type: "emoji", emoji: "✦" }, bgSound: "pad",
    colors: { bg: "#FDEFD3", box: "#3B2A6B", moon: "#FFD166", btn: "#3B2A6B", paper: "#FFFFFF", lids: ["#EF476F", "#06D6A0", "#FFD166", "#3FA7D6", "#9B5DE5", "#F78C6B"] } },
  march8: { name: "8 Марта", hero: { type: "emoji", emoji: "💐", disc: true }, lidMark: { type: "emoji", emoji: "✿" }, bgSound: "pad",
    colors: { bg: "#FBE8EE", box: "#7A3E65", moon: "#FFD6E0", btn: "#7A3E65", paper: "#FFFBF7", lids: ["#E86A92", "#F7B2BD", "#A8C66C", "#F4C95D", "#B79CED", "#7FC8A9"] } },
  graduation: { name: "Выпускной", hero: { type: "emoji", emoji: "🎓", disc: true }, lidMark: { type: "emoji", emoji: "★" }, bgSound: "pad",
    colors: { bg: "#101A33", box: "#1F2F5C", moon: "#F2D16B", btn: "#F2D16B", paper: "#FFFCF0", lids: ["#C8553D", "#2A9D8F", "#E9C46A", "#5B8DEF", "#8E7DBE", "#6FB07F"] } }
};
const HERO_EMOJI = ["🎁", "🎅", "⛄", "🎄", "🎂", "🎓", "💐", "🐰", "🦉", "🧸", "❤️", "🌟"];
const MARK_EMOJI = ["★", "✦", "✿", "❅", "♫", "⭐", "❤️", "🎁", "🎈", "🔔"];
const BLANK_TEXTS = { title: "Шкатулка пожеланий", lede: "Поднимите любую крышку: под каждой для вас записка.", sig: "" };

function mountGame(root, cfg, opts) {
  opts = opts || {};
  var embedded = !!opts.embedded;
  var LANG_NAMES = { ru: "Русский", en: "English", de: "Deutsch", fr: "Français", es: "Español", ko: "한국어", zh: "中文", ja: "日本語" };
  var HTML_LANG = { zh: "zh-Hans" };
  var CJK = {
    ja: '"Hiragino Maru Gothic ProN","Hiragino Sans","Yu Gothic","Meiryo",',
    zh: '"PingFang SC","Microsoft YaHei","Noto Sans SC",',
    ko: '"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",'
  };
  var FONT = {
    balsamiq: ['"Balsamiq Sans",', '"Nunito",', 700],
    nunito: ['"Nunito",', '"Nunito",', 900],
    system: ["", "", 800]
  };
  var PAW = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 22c7 0 13 6 13 12 0 5-4 7-8 6-2-.6-3.400-1-5-1s-3 .4-5 1c-4 1-8-1-8-6 0-6 6-12 13-12z"/><ellipse cx="9.500" cy="20" rx="4.200" ry="5.600" transform="rotate(-22 9.500 20)"/><ellipse cx="18.500" cy="11" rx="4.400" ry="6"/><ellipse cx="29.500" cy="11" rx="4.400" ry="6"/><ellipse cx="38.500" cy="20" rx="4.200" ry="5.600" transform="rotate(22 38.500 20)"/></svg>';
  var ICON_ON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 8.500a5 5 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  var ICON_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 9l5 6M21 9l-5 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

  var langs = cfg.langs && cfg.langs.length ? cfg.langs : ["en"];
  var img = cfg.images || {};
  var col = cfg.colors || {};
  var S = cfg.sound || {};
  var lidCount = cfg.lidCount || 12;
  var calm = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var hasSound = (S.bg && S.bg !== "none") || (S.fx && S.fx !== "none");
  var soundOn = opts.soundOn !== false;
  var lang = pickLang();
  var queue = [], lastWish = -1, opened = 0, busy = false, current = null, timers = [];
  var pinPending = !!cfg.pinFirst;
  var hero = cfg.hero || {};
  var lidMark = cfg.lidMark || {};

  function pickLang() {
    if (opts.lang && langs.indexOf(opts.lang) >= 0) return opts.lang;
    if (cfg.autoLang && !embedded && typeof navigator !== "undefined") {
      var prefs = navigator.languages || [navigator.language || ""];
      for (var i = 0; i < prefs.length; i++) {
        var p = String(prefs[i]).slice(0, 2).toLowerCase();
        if (langs.indexOf(p) >= 0) return p;
      }
    }
    return langs.indexOf(cfg.defaultLang) >= 0 ? cfg.defaultLang : langs[0];
  }
  function later(fn, ms) { var id = setTimeout(fn, ms); timers.push(id); return id; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function lum(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex || "");
    if (!m) return 0;
    var n = parseInt(m[1], 16);
    return (0.2126 * (n >> 16 & 255) + 0.7152 * (n >> 8 & 255) + 0.0722 * (n & 255)) / 255;
  }
  function T() { return (cfg.texts && cfg.texts[lang]) || {}; }
  function W() { var w = (cfg.wishes && cfg.wishes[lang]) || []; return w.length ? w : ["…"]; }
  function fill(s, map) { return String(s || "").replace(/\{(\w)\}/g, function (m, k) { return k in map ? map[k] : m; }); }
  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x;
    }
    return a;
  }
  function drawWish() {
    if (pinPending) {
      /* the first line of the list always goes under the first lid opened */
      pinPending = false;
      queue = shuffle(W().map(function (_, i) { return i; }).slice(1));
      lastWish = 0;
      return 0;
    }
    if (!queue.length) {
      queue = shuffle(W().map(function (_, i) { return i; }));
      if (queue.length > 1 && queue[queue.length - 1] === lastWish) queue.reverse();
    }
    lastWish = queue.pop();
    return lastWish;
  }

  /* ---------- sound: everything is generated in the browser ---------- */
  var audio = (function () {
    var ctx = null, master = null, bgGain = null, stopBg = null;
    function vol() { var v = typeof S.volume === "number" ? S.volume : 0.5; return v * v * 1.3; }
    function ensure() {
      if (ctx) { if (ctx.state === "suspended") ctx.resume(); return ctx; }
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { ctx = new AC(); } catch (e) { ctx = null; return null; }
      master = ctx.createGain(); master.gain.value = soundOn ? 1 : 0; master.connect(ctx.destination);
      bgGain = ctx.createGain(); bgGain.gain.value = 0; bgGain.connect(master);
      return ctx;
    }
    function noise(brown) {
      var len = Math.floor(ctx.sampleRate * 3), fade = Math.floor(ctx.sampleRate * 0.2);
      var raw = new Float32Array(len + fade), last = 0, i;
      for (i = 0; i < raw.length; i++) {
        var w = Math.random() * 2 - 1;
        if (brown) { last = (last + 0.02 * w) / 1.02; raw[i] = last * 3.5; } else raw[i] = w;
      }
      var buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      for (i = 0; i < len; i++) d[i] = raw[i];
      for (i = 0; i < fade; i++) { var k = i / fade; d[i] = raw[i] * k + raw[len + i] * (1 - k); }
      var src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; src.start();
      return src;
    }
    function filter(type, freq, q) {
      var f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; if (q) f.Q.value = q; return f;
    }
    function gain(v) { var g = ctx.createGain(); g.gain.value = v; return g; }
    function chain() { for (var i = 0; i < arguments.length - 1; i++) arguments[i].connect(arguments[i + 1]); }
    function stopper(list) {
      return function () { list.forEach(function (n) { try { n.stop(); } catch (e) {} }); };
    }
    var BG = {
      crickets: function (out) {
        var alive = true, ids = {}, air = noise(true);
        chain(air, filter("lowpass", 500), gain(0.25), out);
        function chirp(key, freq, pan) {
          if (!alive) return;
          var t0 = ctx.currentTime + 0.05, n = 3 + Math.floor(Math.random() * 2);
          var o = ctx.createOscillator(), eg = gain(0), dest = eg;
          o.frequency.value = freq; o.connect(eg);
          if (ctx.createStereoPanner) { dest = ctx.createStereoPanner(); dest.pan.value = pan; eg.connect(dest); }
          dest.connect(out);
          for (var i = 0; i < n; i++) {
            var s = t0 + i * 0.07;
            eg.gain.setValueAtTime(0, s);
            eg.gain.linearRampToValueAtTime(0.1, s + 0.012);
            eg.gain.linearRampToValueAtTime(0, s + 0.045);
          }
          o.start(t0); o.stop(t0 + n * 0.07 + 0.05);
          ids[key] = setTimeout(function () { chirp(key, freq, pan); }, 700 + Math.random() * 1400);
        }
        chirp("a", 4300, -0.5);
        ids.b0 = setTimeout(function () { chirp("b", 4750, 0.5); }, 450);
        return function () { alive = false; for (var k in ids) clearTimeout(ids[k]); try { air.stop(); } catch (e) {} };
      },
      purr: function (out) {
        var src = noise(true), am = gain(0.5), breath = gain(0.75);
        var lfo = ctx.createOscillator(), depth = gain(0.5), slow = ctx.createOscillator(), slowDepth = gain(0.25);
        lfo.type = "sawtooth"; lfo.frequency.value = 23; chain(lfo, depth, am.gain);
        slow.frequency.value = 0.3; chain(slow, slowDepth, breath.gain);
        chain(src, filter("lowpass", 420), am, breath, gain(1.6), out);
        lfo.start(); slow.start();
        return stopper([src, lfo, slow]);
      },
      musicbox: function (out) {
        var alive = true, id = null, pos = 3;
        var scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
        function note() {
          if (!alive) return;
          pos = Math.max(0, Math.min(scale.length - 1, pos + Math.floor(Math.random() * 5) - 2));
          var f = scale[pos], t0 = ctx.currentTime + 0.03;
          [[1, "triangle", 0.16], [2.01, "sine", 0.05]].forEach(function (p) {
            var o = ctx.createOscillator(), g = gain(0);
            o.type = p[1]; o.frequency.value = f * p[0];
            g.gain.setValueAtTime(0, t0);
            g.gain.linearRampToValueAtTime(p[2], t0 + 0.01);
            g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.6);
            chain(o, g, out); o.start(t0); o.stop(t0 + 1.7);
          });
          id = setTimeout(note, [320, 480, 640, 960][Math.floor(Math.random() * 4)]);
        }
        note();
        return function () { alive = false; clearTimeout(id); };
      },
      rain: function (out) {
        var hiss = noise(false), rumble = noise(true);
        chain(hiss, filter("bandpass", 1400, 0.4), filter("highpass", 500), gain(0.22), out);
        chain(rumble, filter("lowpass", 300), gain(0.35), out);
        return stopper([hiss, rumble]);
      },
      pad: function (out) {
        var lp = filter("lowpass", 900), list = [];
        lp.connect(out);
        [174.61, 220, 261.63, 329.63, 392].forEach(function (f, i) {
          var o = ctx.createOscillator(), g = gain(0.05), l = ctx.createOscillator(), d = gain(0.04);
          o.type = "triangle"; o.frequency.value = f; o.detune.value = i % 2 ? 6 : -6;
          l.frequency.value = 0.05 + i * 0.023;
          chain(l, d, g.gain); chain(o, g, lp);
          o.start(); l.start(); list.push(o, l);
        });
        return stopper(list);
      },
      custom: function (out) {
        var src = null, dead = false, data = S.custom;
        if (!data) return function () {};
        try {
          var bin = atob(data.slice(data.indexOf(",") + 1)), u = new Uint8Array(bin.length);
          for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
          ctx.decodeAudioData(u.buffer, function (buf) {
            if (dead) return;
            src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; src.connect(out); src.start();
          }, function () {});
        } catch (e) {}
        return function () { dead = true; if (src) try { src.stop(); } catch (e) {} };
      }
    };
    function start() {
      if (!ensure()) return;
      if (!stopBg && S.bg && S.bg !== "none" && BG[S.bg]) {
        stopBg = BG[S.bg](bgGain);
        bgGain.gain.setTargetAtTime(vol(), ctx.currentTime, 0.8);
      }
    }
    function tone(type, f0, f1, t, dur, peak) {
      var o = ctx.createOscillator(), g = gain(0);
      o.type = type; o.frequency.setValueAtTime(f0, t);
      if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.7);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      chain(o, g, master); o.start(t); o.stop(t + dur + 0.02);
    }
    function meow() {
      var t = ctx.currentTime, o = ctx.createOscillator(), f = filter("bandpass", 900, 4), g = gain(0);
      o.type = "sawtooth";
      o.frequency.setValueAtTime(480, t);
      o.frequency.linearRampToValueAtTime(760, t + 0.14);
      o.frequency.linearRampToValueAtTime(700, t + 0.3);
      o.frequency.exponentialRampToValueAtTime(420, t + 0.55);
      f.frequency.setValueAtTime(900, t);
      f.frequency.linearRampToValueAtTime(1900, t + 0.16);
      f.frequency.linearRampToValueAtTime(1100, t + 0.55);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.5, t + 0.06);
      g.gain.setValueAtTime(0.5, t + 0.3);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
      chain(o, f, g, master); o.start(t); o.stop(t + 0.62);
    }
    function fx(kind) {
      if (!soundOn || !S.fx || S.fx === "none" || !ensure()) return;
      var t = ctx.currentTime;
      if (S.fx === "meow") { if (kind === "lid") meow(); return; }
      if (kind === "lid") tone("sine", 620, 190, t, 0.14, 0.35);
      else [880, 1318.5, 1760].forEach(function (f, i) { tone("sine", f, 0, t + i * 0.09, 0.9, 0.13); });
    }
    return {
      start: function () { if (soundOn) start(); },
      fx: fx,
      setOn: function (v) {
        soundOn = v;
        if (v) start();
        if (master) master.gain.setTargetAtTime(v ? 1 : 0, ctx.currentTime, 0.05);
      },
      setVolume: function (v) { S.volume = v; if (bgGain && stopBg) bgGain.gain.setTargetAtTime(vol(), ctx.currentTime, 0.1); },
      destroy: function () {
        if (stopBg) { try { stopBg(); } catch (e) {} stopBg = null; }
        if (ctx) { try { ctx.close(); } catch (e) {} ctx = null; }
      }
    };
  })();

  /* ---------- drawing ---------- */
  function applyTheme() {
    var s = root.style, dark = lum(col.bg) < 0.45, f = FONT[cfg.font] || FONT.balsamiq;
    var tail = (CJK[lang] || "") + "system-ui,-apple-system,'Segoe UI',sans-serif";
    s.setProperty("--mg-bg", col.bg);
    s.setProperty("--mg-text", dark ? "#ECEEFF" : "#161C45");
    s.setProperty("--mg-muted", dark ? "#B4BAE6" : "#4A5285");
    s.setProperty("--mg-chip", dark ? "rgba(255,255,255,.14)" : "rgba(22,28,69,.1)");
    s.setProperty("--mg-focus", dark ? "#F7D75E" : "#161C45");
    s.setProperty("--mg-box", col.box);
    s.setProperty("--mg-box-side", "color-mix(in srgb, " + col.box + " 62%, #000)");
    s.setProperty("--mg-well", "color-mix(in srgb, " + col.box + " 42%, #000)");
    s.setProperty("--mg-moon", col.moon);
    s.setProperty("--mg-paper", col.paper);
    s.setProperty("--mg-ink", lum(col.paper) > 0.5 ? "#161C45" : "#F3F4FF");
    s.setProperty("--mg-btn", col.btn);
    s.setProperty("--mg-btn-text", lum(col.btn) > 0.55 ? "#161C45" : "#FFFFFF");
    s.setProperty("--mg-font-d", f[0] + tail);
    s.setProperty("--mg-font-b", f[1] + tail);
    s.setProperty("--mg-dw", f[2]);
    s.setProperty("--mg-cols", lidCount % 4 === 0 ? 4 : 3);
    s.setProperty("--mg-cols-s", lidCount % 3 === 0 ? 3 : 4);
    s.backgroundImage = img.bg ? 'url("' + img.bg + '")' : "";
  }
  function esc16(s) { return esc(String(s || "").slice(0, 16)); }
  var MARK = lidMark.type === "none" ? "" : lidMark.type === "emoji"
    ? '<svg class="mg-emo" viewBox="0 0 48 48" aria-hidden="true"><text x="24" y="36" text-anchor="middle" font-size="32">' + esc16(lidMark.emoji || "⭐") + "</text></svg>"
    : PAW;
  function heroMarkup(t) {
    var type = hero.type || "cat", name = t.sig || t.title || "";
    var disc = hero.disc === false ? "" : '<circle cx="120" cy="96" r="76" fill="var(--mg-moon)"/>';
    if (img.cat) {
      return '<div class="mg-cat mg-pic"><img src="' + esc(img.cat) + '" alt="' + esc(type === "cat" ? t.catAlt : name) + '">' +
        (img.blink ? '<img class="mg-blinkpic" src="' + esc(img.blink) + '" alt="">' : "") + "</div>";
    }
    if (type === "none") return '<div class="mg-nohero"></div>';
    if (type === "emoji") {
      return '<div class="mg-cat"><svg viewBox="0 0 240 172" role="img" aria-label="' + esc(name) + '">' + disc +
        '<text x="120" y="146" text-anchor="middle" font-size="112">' + esc16(hero.emoji || "🎁") + "</text></svg></div>";
    }
    return '<div class="mg-cat"><svg viewBox="0 0 240 172" role="img" aria-label="' + esc(t.catAlt) + '">' + disc +
      '<path class="mg-tail" d="M152 160 C182 166 196 138 180 116" fill="none" stroke="#0B0D1C" stroke-width="11" stroke-linecap="round"/>' +
      '<ellipse cx="120" cy="138" rx="40" ry="46" fill="#0B0D1C"/>' +
      '<polygon points="91,66 95,30 118,56" fill="#0B0D1C"/><polygon points="149,66 145,30 122,56" fill="#0B0D1C"/>' +
      '<ellipse cx="120" cy="80" rx="35" ry="29" fill="#0B0D1C"/>' +
      '<g class="mg-eyes"><ellipse cx="106" cy="79" rx="7.500" ry="8.500" fill="#D6F25A"/><ellipse cx="134" cy="79" rx="7.500" ry="8.500" fill="#D6F25A"/>' +
      '<ellipse cx="106" cy="79" rx="2" ry="7" fill="#0B0D1C"/><ellipse cx="134" cy="79" rx="2" ry="7" fill="#0B0D1C"/></g>' +
      '<path d="M116 90 h8 l-4 5 z" fill="#E58AA6"/>' +
      '<g stroke="#3A4178" stroke-width="1.200" stroke-linecap="round" fill="none">' +
      '<path d="M98 93 L72 88 M98 97 L73 100 M142 93 L168 88 M142 97 L167 100"/>' +
      '<ellipse cx="106" cy="166" rx="12" ry="6.500" fill="#0B0D1C"/><ellipse cx="134" cy="166" rx="12" ry="6.500" fill="#0B0D1C"/></g></svg></div>';
  }
  function build() {
    var t = T(), H = embedded ? "h2" : "h1", html = "";
    root.lang = HTML_LANG[lang] || lang;
    applyTheme();
    html += '<div class="mg-top">';
    if (langs.length > 1) {
      html += '<label><span class="mg-sr">' + esc(t.lang) + '</span><select class="mg-select">' +
        langs.map(function (l) {
          return '<option value="' + l + '"' + (l === lang ? " selected" : "") + ">" + esc(LANG_NAMES[l] || l) + "</option>";
        }).join("") + "</select></label>";
    }
    if (hasSound) html += '<button type="button" class="mg-snd"></button>';
    html += "</div>";
    html += '<div class="mg-main"><' + H + ' class="mg-title">' + esc(t.title) + "</" + H + ">" +
      '<p class="mg-lede">' + esc(t.lede) + "</p>" + heroMarkup(t) +
      '<div class="mg-box"><div class="mg-grid"></div></div>' +
      '<div class="mg-foot"><p class="mg-status" aria-live="polite"></p>' +
      '<button type="button" class="mg-btn mg-refill">' + esc(t.refill) + "</button></div></div>";
    html += '<div class="mg-overlay" hidden><div class="mg-card" role="dialog" aria-modal="true">' +
      '<div class="mg-strip"></div><div class="mg-card-in"><p class="mg-wish"></p>' +
      (t.sig || img.stamp ? '<p class="mg-sig">' + (img.stamp ? '<img src="' + esc(img.stamp) + '" alt="">' : MARK) + "<span>" + esc(t.sig) + "</span></p>" : '<p class="mg-sig" hidden></p>') +
      '<button type="button" class="mg-btn mg-next"></button></div></div></div>';
    root.innerHTML = html;
    if (img.box) root.querySelector(".mg-box").style.backgroundImage = 'url("' + img.box + '")';
    if (img.paper) root.querySelector(".mg-card").style.backgroundImage = 'url("' + img.paper + '")';
    if (!embedded) document.title = t.title || "";
    if (!embedded) document.documentElement.lang = root.lang;
    paintSound();
    fillBox();
  }
  function paintSound() {
    var b = root.querySelector(".mg-snd");
    if (!b) return;
    var t = T(), label = soundOn ? t.soundOff : t.soundOn;
    b.innerHTML = soundOn ? ICON_ON : ICON_OFF;
    b.setAttribute("aria-label", label || "");
    b.title = label || "";
  }
  function updateStatus() {
    var t = T(), el = root.querySelector(".mg-status");
    if (!el) return;
    var s = opened === 0 ? t.statusNone : opened < lidCount ? t.statusSome : t.statusAll;
    el.textContent = fill(s, { n: lidCount, a: opened });
  }
  function fillBox() {
    var grid = root.querySelector(".mg-grid"), t = T(), lids = col.lids || [];
    opened = 0;
    grid.textContent = "";
    var order = [];
    for (var i = 0; i < lidCount; i++) order.push(i % 6);
    shuffle(order).forEach(function (ci, i) {
      var tile = document.createElement("button");
      tile.type = "button";
      tile.className = "mg-tile";
      tile.dataset.i = i + 1;
      tile.style.setProperty("--c", lids[ci] || "#F0A63A");
      tile.style.setProperty("--r", Math.round(Math.random() * 50 - 25) + "deg");
      tile.setAttribute("aria-label", fill(t.lidClosed, { i: i + 1 }));
      var lid = document.createElement("span");
      lid.className = "mg-lid";
      lid.setAttribute("aria-hidden", "true");
      if (img["lid" + ci]) { lid.classList.add("mg-pic"); lid.style.backgroundImage = 'url("' + img["lid" + ci] + '")'; }
      else lid.innerHTML = MARK;
      if (img.open) { tile.classList.add("mg-pic"); tile.style.backgroundImage = 'url("' + img.open + '")'; }
      else { var note = document.createElement("span"); note.className = "mg-note"; note.setAttribute("aria-hidden", "true"); tile.appendChild(note); }
      tile.appendChild(lid);
      grid.appendChild(tile);
    });
    updateStatus();
  }
  function showWish(tile) {
    var ov = root.querySelector(".mg-overlay"), t = T();
    current = tile;
    ov.querySelector(".mg-wish").textContent = W()[Number(tile.dataset.wish)] || "";
    ov.querySelector(".mg-strip").style.setProperty("--c", tile.style.getPropertyValue("--c"));
    ov.querySelector(".mg-next").textContent = opened >= lidCount ? t.refill : t.next;
    ov.hidden = false;
    ov.querySelector(".mg-next").focus({ preventScroll: true });
    audio.fx("wish");
  }
  function closeWish(andRefill) {
    var ov = root.querySelector(".mg-overlay");
    if (!ov || ov.hidden) return;
    ov.hidden = true;
    if (andRefill) { fillBox(); var first = root.querySelector(".mg-tile"); if (first) first.focus({ preventScroll: true }); }
    else if (current) current.focus({ preventScroll: true });
    current = null;
  }
  function openLid(tile) {
    if (busy) return;
    audio.start();
    var first = !tile.classList.contains("mg-open");
    if (first) {
      tile.dataset.wish = drawWish();
      tile.classList.add("mg-open");
      tile.setAttribute("aria-label", fill(T().lidOpen, { i: tile.dataset.i }));
      opened++;
      updateStatus();
      audio.fx("lid");
      var tail = root.querySelector(".mg-tail");
      if (tail && !calm) { tail.classList.remove("mg-flick"); void tail.getBoundingClientRect(); tail.classList.add("mg-flick"); }
    }
    busy = true;
    later(function () { busy = false; showWish(tile); }, first && !calm ? 380 : 0);
  }
  function onClick(e) {
    var el = e.target.closest ? e.target : e.target.parentNode;
    var tile = el.closest(".mg-tile");
    if (tile) return openLid(tile);
    if (el.closest(".mg-next")) return closeWish(opened >= lidCount);
    if (el.closest(".mg-refill")) { audio.start(); fillBox(); var f = root.querySelector(".mg-tile"); if (f) f.focus({ preventScroll: true }); return; }
    if (el.closest(".mg-snd")) { audio.setOn(!soundOn); paintSound(); return; }
    if (el.classList.contains("mg-overlay")) closeWish(false);
  }
  function onKey(e) {
    var ov = root.querySelector(".mg-overlay");
    if (!ov || ov.hidden) return;
    if (e.key === "Escape") { e.preventDefault(); closeWish(false); }
    else if (e.key === "Tab") { e.preventDefault(); ov.querySelector(".mg-next").focus(); }
  }
  function onChange(e) {
    if (!e.target.classList.contains("mg-select")) return;
    lang = e.target.value; queue = []; lastWish = -1; pinPending = !!cfg.pinFirst;
    build();
    var sel = root.querySelector(".mg-select"); if (sel) sel.focus({ preventScroll: true });
    if (opts.onLang) opts.onLang(lang);
  }

  root.classList.add("mg");
  if (embedded) root.classList.add("mg-embedded");
  root.addEventListener("click", onClick);
  root.addEventListener("keydown", onKey);
  root.addEventListener("change", onChange);
  build();
  if (opts.autoStart) audio.start();

  return {
    destroy: function () {
      timers.forEach(clearTimeout);
      audio.destroy();
      root.removeEventListener("click", onClick);
      root.removeEventListener("keydown", onKey);
      root.removeEventListener("change", onChange);
      root.innerHTML = "";
      root.style.cssText = "";
      root.classList.remove("mg", "mg-embedded");
      root.removeAttribute("lang");
    },
    testFx: function () { audio.start(); audio.fx("lid"); later(function () { audio.fx("wish"); }, 420); },
    setVolume: function (v) { audio.setVolume(v); }
  };
}

/* ===================== Редактор ===================== */
const $ = (s, r) => (r || document).querySelector(s);
const escHtml = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const HEX = /^#[0-9a-f]{6}$/i;
const IMG_RE = /^data:image\/(png|jpeg|webp|gif|svg\+xml);base64,[A-Za-z0-9+/=]+$/;
const AUD_RE = /^data:(audio|video|application)\/[\w.+-]+;base64,[A-Za-z0-9+/=]+$/;
const clone = (o) => JSON.parse(JSON.stringify(o));
const kb = (bytes) => bytes < 1024 * 1024 ? Math.max(1, Math.round(bytes / 1024)) + " КБ" : (bytes / 1048576).toFixed(1).replace(".", ",") + " МБ";
const dataSize = (d) => Math.round((d.length - d.indexOf(",") - 1) * 0.75);

function defaultConfig() {
  const wishes = {};
  LANGS.forEach((l) => { wishes[l] = PACKS.humor.items[l].concat(PACKS.warm.items[l]); });
  const t = THEMES.midnight;
  return {
    version: 3, langs: LANGS.slice(), defaultLang: "ru", autoLang: true, pinFirst: true,
    hero: { type: "cat", emoji: "🎁", disc: true }, lidMark: { type: "paw", emoji: "⭐" },
    texts: clone(TEXTS), wishes: wishes, images: {},
    colors: { bg: t.bg, box: t.box, moon: t.moon, btn: t.btn, paper: t.paper, lids: t.lids.slice() },
    lidCount: 12, font: "balsamiq",
    sound: { bg: "crickets", volume: 0.5, fx: "pop", custom: null, customName: "" }
  };
}
function normalize(raw) {
  const out = defaultConfig();
  if (!raw || typeof raw !== "object") return out;
  if (Array.isArray(raw.langs)) { const l = LANGS.filter((x) => raw.langs.includes(x)); if (l.length) out.langs = l; }
  out.defaultLang = out.langs.includes(raw.defaultLang) ? raw.defaultLang : out.langs[0];
  out.autoLang = raw.autoLang !== false;
  LANGS.forEach((l) => {
    const t = raw.texts && raw.texts[l];
    if (t && typeof t === "object") Object.keys(out.texts[l]).forEach((k) => { if (typeof t[k] === "string") out.texts[l][k] = t[k].slice(0, 600); });
    const w = raw.wishes && raw.wishes[l];
    if (Array.isArray(w)) out.wishes[l] = w.filter((s) => typeof s === "string" && s.trim()).map((s) => s.trim().slice(0, 600)).slice(0, 300);
  });
  if (raw.images && typeof raw.images === "object") SLOTS.forEach((s) => { const v = raw.images[s.id]; if (typeof v === "string" && IMG_RE.test(v)) out.images[s.id] = v; });
  const c = raw.colors || {};
  ["bg", "box", "moon", "btn", "paper"].forEach((k) => { if (HEX.test(c[k])) out.colors[k] = c[k]; });
  if (Array.isArray(c.lids)) c.lids.slice(0, 6).forEach((v, i) => { if (HEX.test(v)) out.colors.lids[i] = v; });
  if (LID_COUNTS.includes(raw.lidCount)) out.lidCount = raw.lidCount;
  if (Object.hasOwn(FONTS, raw.font)) out.font = raw.font;
  const s = raw.sound || {};
  if (BG_SOUNDS.some((b) => b[0] === s.bg)) out.sound.bg = s.bg;
  if (FX_SOUNDS.some((b) => b[0] === s.fx)) out.sound.fx = s.fx;
  if (typeof s.volume === "number") out.sound.volume = Math.min(1, Math.max(0, s.volume));
  if (typeof s.custom === "string" && AUD_RE.test(s.custom)) { out.sound.custom = s.custom; out.sound.customName = String(s.customName || "").slice(0, 120); }
  out.pinFirst = raw.pinFirst !== false;
  const h = raw.hero || {}, m = raw.lidMark || {};
  if (["cat", "emoji", "none"].includes(h.type)) out.hero.type = h.type;
  if (typeof h.emoji === "string" && h.emoji.trim()) out.hero.emoji = h.emoji.trim().slice(0, 16);
  out.hero.disc = h.disc !== false;
  if (["paw", "emoji", "none"].includes(m.type)) out.lidMark.type = m.type;
  if (typeof m.emoji === "string" && m.emoji.trim()) out.lidMark.emoji = m.emoji.trim().slice(0, 16);
  // Version 1 did not offer Spanish.
  if (!(raw.version >= 2) && Array.isArray(raw.langs) && !out.langs.includes("es")) {
    out.langs = LANGS.filter((l) => l === "es" || out.langs.includes(l));
  }
  return out;
}

/* ---------- сборка файла игры ---------- */
function buildGameHtml(c) {
  const t = c.texts[c.defaultLang] || {};
  const f = FONTS[c.font] || FONTS.balsamiq;
  const fontLink = f.link
    ? '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link href="https://fonts.googleapis.com/css2?' + f.link + '&display=swap" rel="stylesheet">\n'
    : "";
  const json = JSON.stringify(c).replace(/</g, "\\u003c");
  return '<!DOCTYPE html>\n<html lang="' + (c.defaultLang === "zh" ? "zh-Hans" : c.defaultLang) + '">\n<head>\n<meta charset="utf-8">\n' +
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n' +
    "<title>" + escHtml(t.title) + "</title>\n" +
    '<meta name="author" content="Ольга Куцепалова и команда «Страшно Интересно»">\n' + fontLink +
    "<style>\nhtml,body{margin:0;height:100%}\nbody{background:" + c.colors.bg + "}\n" +
    "#game{min-height:100%;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}\n" +
    $("#mg-css").textContent.trim() + "\n</style>\n</head>\n<body>\n<div id=\"game\"></div>\n" +
    '<script type="application/json" id="mg-config">' + json + "<\/script>\n<script>\n" +
    mountGame.toString() + '\nmountGame(document.getElementById("game"), JSON.parse(document.getElementById("mg-config").textContent), {});\n' +
    "<\/script>\n</body>\n</html>\n";
}

/* ---------- автосохранение в этом браузере ---------- */
const store = {
  open() {
    return new Promise((res, rej) => {
      try {
        const r = indexedDB.open("inky-paws-wishbox-editor", 1);
        r.onupgradeneeded = () => r.result.createObjectStore("kv");
        r.onsuccess = () => res(r.result);
        r.onerror = () => rej(r.error);
      } catch (e) { rej(e); }
    });
  },
  async get() {
    try {
      const db = await this.open();
      return await new Promise((res, rej) => { const q = db.transaction("kv").objectStore("kv").get("cfg"); q.onsuccess = () => res(q.result || null); q.onerror = () => rej(q.error); });
    } catch (e) { return null; }
  },
  async set(v) {
    try {
      const db = await this.open();
      await new Promise((res, rej) => { const tx = db.transaction("kv", "readwrite"); tx.objectStore("kv").put(v, "cfg"); tx.oncomplete = res; tx.onerror = () => rej(tx.error); });
    } catch (e) { /* без автосохранения редактор всё равно работает */ }
  }
};

/* ---------- состояние ---------- */
let cfg = defaultConfig();
let editLang = "ru";
let tab = "holiday";
let game = null;
let soundPreview = false;
let codeShown = false;
let timer = null, toastTimer = null;

const panel = $("#panel");
const picker = $("#picker");

function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
}
function remount() {
  if (game) game.destroy();
  if (!cfg.langs.includes(editLang)) editLang = cfg.langs[0];
  game = mountGame($("#pv"), clone(cfg), {
    embedded: true, lang: editLang, autoStart: soundPreview, soundOn: true,
    onLang: (l) => { editLang = l; renderPanel(); }
  });
}
function updateSize() {
  let size = 0;
  try { size = new Blob([buildGameHtml(cfg)]).size; } catch (e) {}
  $("#size").textContent = "Файл игры: " + kb(size);
  const code = $("#code");
  if (code) code.value = buildGameHtml(cfg);
}
function changed(noRemount) {
  clearTimeout(timer);
  timer = setTimeout(() => { if (!noRemount) remount(); store.set(cfg); updateSize(); }, noRemount ? 400 : 250);
}
function changedNow() { clearTimeout(timer); remount(); store.set(cfg); updateSize(); renderPanel(); }

/* ---------- панели ---------- */
function langPicker() {
  return '<div class="ed-seg" role="group" aria-label="Язык, который вы редактируете">' +
    cfg.langs.map((l) => '<button type="button" data-act="edit-lang" data-lang="' + l + '" aria-pressed="' + (l === editLang) + '" lang="' + l + '">' + LANG_NAMES[l] + "</button>").join("") + "</div>";
}
const chips = (list, act) => '<div class="ed-chips">' + list.map((x) => '<button type="button" data-act="' + act + '" data-emo="' + x + '" aria-label="Выбрать ' + x + '">' + x + "</button>").join("") + "</div>";
const PANELS = {
  holiday() {
    const h = cfg.hero, m = cfg.lidMark, own = !!cfg.images.cat;
    const radio = (group, attr, val, cur, label) => '<label><input type="radio" name="' + group + '" data-' + attr + '="' + val + '"' + (cur === val ? " checked" : "") + ">" + label + "</label>";
    return "<h2>Готовый антураж</h2>" +
      '<p class="ed-hint">Один щелчок меняет цвета, героя, значок на крышках и фоновый звук. Название и поздравления остаются вашими.</p>' +
      '<div class="ed-row">' + Object.keys(PRESETS).map((id) => '<button type="button" class="ed-btn" data-act="preset" data-preset="' + id + '">' + PRESETS[id].name + "</button>").join("") + "</div>" +
      "<h2>Герой</h2>" +
      '<ul class="ed-list"><li>' + radio("hero", "hero", "cat", h.type, "Кот Миднайт") + "</li><li>" + radio("hero", "hero", "emoji", h.type, "Эмодзи или символ") +
      '<input type="text" class="ed-emo" data-hero-emoji maxlength="16" value="' + escHtml(h.emoji) + '" aria-label="Эмодзи героя"></li><li>' + radio("hero", "hero", "none", h.type, "Без героя") + "</li></ul>" +
      chips(HERO_EMOJI, "hero-emo") +
      '<label class="ed-check"><input type="checkbox" data-disc' + (h.disc ? " checked" : "") + "><span>Круг за героем (луна)</span></label>" +
      (own
        ? '<p class="ed-hint">Загружена своя картинка героя: она показывается вместо выбранного варианта. <button type="button" class="ed-btn ed-danger" data-act="img-del" data-slot="cat">Убрать</button></p>'
        : '<div class="ed-row"><button type="button" class="ed-btn" data-act="img-up" data-slot="cat">Загрузить свою картинку героя</button></div>') +
      "<h2>Значок на крышках</h2>" +
      '<ul class="ed-list"><li>' + radio("mark", "mark", "paw", m.type, "Кошачья лапка") + "</li><li>" + radio("mark", "mark", "emoji", m.type, "Эмодзи или символ") +
      '<input type="text" class="ed-emo" data-mark-emoji maxlength="16" value="' + escHtml(m.emoji) + '" aria-label="Значок на крышках"></li><li>' + radio("mark", "mark", "none", m.type, "Без значка") + "</li></ul>" +
      chips(MARK_EMOJI, "mark-emo") +
      "<h2>Шкатулка к другому празднику</h2>" +
      '<p class="ed-hint">Выберите антураж и героя здесь, впишите название во вкладке «Языки и тексты», а свои пожелания во вкладке «Поздравления». Чистый лист оставит только русский язык и уберёт тексты Миднайта, поздравления и загруженные картинки.</p>' +
      '<div class="ed-row"><button type="button" class="ed-btn" data-act="blank">Начать с чистого листа</button></div>';
  },
  langs() {
    const t = cfg.texts[editLang];
    return "<h2>Языки в игре</h2>" +
      '<p class="ed-hint">Отмеченные языки попадут в игру. Если их больше одного, в игре появится переключатель.</p>' +
      '<ul class="ed-list">' + LANGS.map((l) =>
        '<li><label><input type="checkbox" data-lang-on="' + l + '"' + (cfg.langs.includes(l) ? " checked" : "") + '><span lang="' + l + '">' + LANG_NAMES[l] + "</span></label>" +
        '<label class="ed-sub"><input type="radio" name="deflang" data-lang-def="' + l + '"' + (cfg.defaultLang === l ? " checked" : "") + (cfg.langs.includes(l) ? "" : " disabled") + ">по умолчанию</label></li>").join("") + "</ul>" +
      '<label class="ed-check"><input type="checkbox" data-autolang' + (cfg.autoLang ? " checked" : "") + "><span>Открывать игру на языке устройства, если он есть в списке</span></label>" +
      "<h2>Тексты игры</h2>" + langPicker() +
      '<label class="ed-field">Заголовок<input type="text" data-text="title" value="' + escHtml(t.title) + '"></label>' +
      '<label class="ed-field">Вступление<textarea rows="3" data-text="lede">' + escHtml(t.lede) + "</textarea></label>" +
      '<label class="ed-field">Подпись под пожеланием<input type="text" data-text="sig" value="' + escHtml(t.sig) + '"></label>' +
      '<label class="ed-field">Кнопка под коробкой<input type="text" data-text="refill" value="' + escHtml(t.refill) + '"></label>' +
      '<label class="ed-field">Кнопка на карточке пожелания<input type="text" data-text="next" value="' + escHtml(t.next) + '"></label>' +
      '<button type="button" class="ed-btn" data-act="reset-texts">Вернуть стандартные тексты</button>';
  },
  wishes() {
    const w = cfg.wishes[editLang];
    return "<h2>Поздравления</h2>" + langPicker() +
      '<label class="ed-field">По одному поздравлению на строке<textarea rows="13" data-wishes lang="' + editLang + '" placeholder="Впишите свои пожелания, по одному на строке">' + escHtml(w.join("\n")) + "</textarea></label>" +
      '<p class="ed-hint" id="wcount">Поздравлений: ' + w.length + "</p>" +
      '<label class="ed-check"><input type="checkbox" data-pin' + (cfg.pinFirst ? " checked" : "") + "><span>Первая строка списка всегда выпадает под первой открытой крышкой</span></label>" +
      '<p class="ed-hint">Поставьте первой строку, которую должен увидеть каждый: главное поздравление. Правило действует на всех языках.</p>' +
      '<div class="ed-pack"><div><strong>Свой набор</strong><span>Пустой список, чтобы набрать пожелания самим</span></div>' +
      '<button type="button" class="ed-btn" data-act="clear-wishes">Очистить список</button></div>' +
      "<h2>Готовые наборы на этом языке</h2>" +
      Object.keys(PACKS).map((id) =>
        '<div class="ed-pack"><div><strong>' + PACKS[id].name + "</strong><span>Строк: " + PACKS[id].items[editLang].length + '</span></div><div class="ed-row" style="margin:0">' +
        '<button type="button" class="ed-btn" data-act="pack" data-pack="' + id + '" data-mode="replace">Заменить</button>' +
        '<button type="button" class="ed-btn" data-act="pack" data-pack="' + id + '" data-mode="add">Добавить</button></div></div>').join("") +
      '<p class="ed-hint">Поздравления не повторяются, пока не показаны все. Если их меньше, чем крышек, они пойдут по второму кругу.</p>';
  },
  images() {
    let total = 0;
    const rows = SLOTS.map((s) => {
      const v = cfg.images[s.id];
      if (v) total += dataSize(v);
      const style = v ? ' style="background-image:url(&quot;' + v + '&quot;)"' : (s.lid != null ? ' style="background-color:' + cfg.colors.lids[s.lid] + ';border-style:solid"' : "");
      return '<li class="ed-slot"><div class="ed-thumb' + (v ? " has" : "") + '"' + style + "></div><div><strong>" + s.name + "</strong><span>" + s.hint + "</span><span>" +
        (v ? "Загружено, " + kb(dataSize(v)) : "Сейчас рисуется кодом") + '</span></div><div class="ed-slot-btns">' +
        '<button type="button" class="ed-btn" data-act="img-up" data-slot="' + s.id + '">' + (v ? "Заменить" : "Загрузить") + "</button>" +
        (v ? '<button type="button" class="ed-btn ed-danger" data-act="img-del" data-slot="' + s.id + '">Убрать</button>' : "") + "</div></li>";
    }).join("");
    return "<h2>Картинки</h2>" +
      '<p class="ed-hint">Подходят WebP, PNG, JPEG и SVG. Картинка встраивается в файл игры, поэтому игра остаётся одним файлом. Пустые места рисуются кодом.</p>' +
      '<ul class="ed-list" style="display:block">' + rows + "</ul>" +
      '<p class="ed-hint">Все картинки вместе: ' + (total ? kb(total) : "пока нет") + ".</p>";
  },
  sound() {
    const s = cfg.sound;
    return "<h2>Фоновый звук</h2>" +
      '<p class="ed-hint">Встроенные звуки создаются прямо в браузере: отдельные файлы не нужны. Свою мелодию можно загрузить файлом.</p>' +
      '<ul class="ed-list">' + BG_SOUNDS.map((b) =>
        '<li><label><input type="radio" name="bgs" data-bg="' + b[0] + '"' + (s.bg === b[0] ? " checked" : "") + ">" + b[1] + "</label>" +
        (b[0] === "custom" ? '<button type="button" class="ed-btn" data-act="aud-up">' + (s.custom ? "Заменить файл" : "Выбрать файл") + "</button>" : "") + "</li>").join("") + "</ul>" +
      (s.custom ? '<p class="ed-hint">Свой файл: ' + escHtml(s.customName || "аудио") + ", " + kb(dataSize(s.custom)) + ' <button type="button" class="ed-btn ed-danger" data-act="aud-del">Убрать</button></p>' : "") +
      '<label class="ed-field">Громкость фона<input type="range" min="0" max="1" step="0.05" data-vol value="' + s.volume + '"></label>' +
      "<h2>Звук крышки</h2>" +
      '<label class="ed-field">Когда открывают крышку<select data-fx>' + FX_SOUNDS.map((f) => '<option value="' + f[0] + '"' + (s.fx === f[0] ? " selected" : "") + ">" + f[1] + "</option>").join("") + "</select></label>" +
      '<div class="ed-row"><button type="button" class="ed-btn" data-act="snd-preview">' + (soundPreview ? "Остановить фон" : "Прослушать фон") + "</button>" +
      '<button type="button" class="ed-btn" data-act="fx-test">Проверить звук крышки</button></div>' +
      '<p class="ed-hint">В игре звук включается после первого нажатия: так требуют браузеры. Кнопка звука находится в правом верхнем углу игры.</p>';
  },
  look() {
    const c = cfg.colors;
    const color = (key, label, i) => '<label class="ed-color"><input type="color" data-color="' + key + '"' + (i != null ? ' data-i="' + i + '"' : "") + ' value="' + (i != null ? c.lids[i] : c[key]) + '">' + label + "</label>";
    return "<h2>Готовые темы</h2>" +
      '<div class="ed-row">' + Object.keys(THEMES).map((id) => '<button type="button" class="ed-btn" data-act="theme" data-theme="' + id + '">' + THEMES[id].name + "</button>").join("") + "</div>" +
      "<h2>Цвета</h2>" +
      '<div class="ed-colors">' + color("bg", "Фон") + color("box", "Коробка") + color("moon", "Луна") + color("btn", "Кнопка") + color("paper", "Бумага") + "</div>" +
      '<div class="ed-colors">' + c.lids.map((_, i) => color("lid", "Крышка " + (i + 1), i)).join("") + "</div>" +
      '<p class="ed-hint">Цвет текста подбирается сам: светлый на тёмном фоне и тёмный на светлом. Если загружен фон-картинка, выберите цвет фона, близкий к ней.</p>' +
      "<h2>Коробка</h2>" +
      '<div class="ed-seg" role="group" aria-label="Сколько крышек">' + LID_COUNTS.map((n) => '<button type="button" data-act="lids" data-n="' + n + '" aria-pressed="' + (cfg.lidCount === n) + '">' + n + " крышек</button>").join("") + "</div>" +
      '<label class="ed-field">Шрифт<select data-font>' + Object.keys(FONTS).map((id) => '<option value="' + id + '"' + (cfg.font === id ? " selected" : "") + ">" + FONTS[id].name + "</option>").join("") + "</select></label>" +
      '<p class="ed-hint">Корейский, китайский и японский текст всегда показывается шрифтом устройства.</p>';
  },
  file() {
    return "<h2>Готовая игра</h2>" +
      '<p class="ed-hint">Игра сохраняется одним HTML-файлом: его можно открыть двойным щелчком, отправить по почте или выложить на сайт.</p>' +
      '<div class="ed-row"><button type="button" class="ed-btn ed-primary" data-act="download">Скачать игру</button>' +
      '<button type="button" class="ed-btn" data-act="code">' + (codeShown ? "Скрыть код" : "Показать код") + "</button></div>" +
      (codeShown ? '<label class="ed-hide" for="code">Код игры</label><textarea id="code" class="ed-code" readonly spellcheck="false"></textarea><div class="ed-row"><button type="button" class="ed-btn" data-act="copy">Скопировать код</button></div>' : "") +
      "<h2>Встраивание</h2>" +
      '<p class="ed-hint">Введите публичный HTTPS-адрес загруженной игры. Хостинг должен разрешать проверку файла из редактора и встраивание на сайт.</p>' +
      '<label class="ed-field" for="wish-hosted-url">Адрес игры</label><input class="ed-hosted" type="url" id="wish-hosted-url" placeholder="https://…/wishbox.html">' +
      '<div class="ed-row"><button type="button" class="ed-btn" data-act="iframe">Проверить адрес и создать iframe</button></div>' +
      '<p id="wish-embed-status" class="ed-hint" role="status"></p>' +
      '<div id="wish-embed-result" hidden><label class="ed-field" for="wish-embed-code">Код iframe</label><textarea id="wish-embed-code" class="ed-code" readonly></textarea>' +
      '<div class="ed-row"><button type="button" class="ed-btn" data-act="copy-iframe">Скопировать iframe</button></div></div>' +
      "<h2>Проект</h2>" +
      '<p class="ed-hint">Скачанный файл игры служит и проектом: откройте его здесь, чтобы продолжить правки. Черновик также хранится в этом браузере.</p>' +
      '<div class="ed-row"><button type="button" class="ed-btn" data-act="save-project">Сохранить проект</button>' +
      '<button type="button" class="ed-btn" data-act="open">Открыть игру или проект</button>' +
      '<button type="button" class="ed-btn ed-danger" data-act="reset">Сбросить всё</button></div>';
  }
};
function renderPanel() {
  panel.innerHTML = PANELS[tab]();
  document.querySelectorAll(".ed-tab").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === tab)));
  const code = $("#code");
  if (code) code.value = buildGameHtml(cfg);
}

/* ---------- файлы ---------- */
function pick(accept, cb) {
  picker.value = "";
  picker.accept = accept;
  picker.onchange = () => { const f = picker.files && picker.files[0]; if (f) cb(f); };
  picker.click();
}
function readAs(file, how) {
  return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r[how](file); });
}
function downloadFile(text, type, name) {
  const a = document.createElement("a");
  const url = URL.createObjectURL(new Blob([text], { type }));
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
function download() {
  try {
    downloadFile(buildGameHtml(cfg), "text/html;charset=utf-8", "midnight-wish-box.html");
    toast("Файл игры сохранён");
  } catch (e) {
    codeShown = true; tab = "file"; renderPanel();
    toast("Не удалось скачать игру. Скопируйте HTML-код и сохраните его в файл.");
  }
}
const GAME_CONFIG = /<script type="application\/json" id="mg-config">([\s\S]*?)<\/script>/;
function resetEmbed() {
  $("#wish-embed-result").hidden = true;
  $("#wish-embed-code").value = "";
}
async function exportIframe(button) {
  const input = $("#wish-hosted-url");
  const status = $("#wish-embed-status");
  const entered = input.value.trim();
  resetEmbed();
  let url;
  try { url = new URL(entered); } catch {}
  if (!url || url.protocol !== "https:" || url.username || url.password ||
      !url.hostname.includes(".") || /^(127\.|0\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)|\.(localhost|local|internal)\.?$/i.test(url.hostname)) {
    status.textContent = "Укажите публичный HTTPS-адрес игры.";
    return;
  }
  url.hash = "";
  button.disabled = true;
  status.textContent = "Проверяем опубликованную игру…";
  try {
    let response;
    try {
      response = await fetch(url, {
        credentials: "omit", redirect: "error", cache: "no-store", signal: AbortSignal.timeout(10000)
      });
    } catch {
      throw new Error("Не удалось проверить адрес. Используйте прямую ссылку на игру и хостинг, разрешающий CORS.");
    }
    if (!response.ok) throw new Error("Файл игры недоступен (HTTP " + response.status + ").");
    const html = await response.text();
    if (!/^text\/html\b/i.test(response.headers.get("Content-Type") || "") ||
        !GAME_CONFIG.test(html) || !html.includes('mountGame(document.getElementById("game")')) {
      throw new Error("По этому адресу нет HTML-файла игры Wishbox.");
    }
    if (/\b(deny|sameorigin)\b/i.test(response.headers.get("X-Frame-Options") || "") ||
        /(?:^|;)\s*frame-ancestors\s+(?:'none'|'self')\s*(?:;|$)/i.test(response.headers.get("Content-Security-Policy") || "")) {
      throw new Error("Хостинг ограничивает встраивание игры. Проверьте настройки сервера.");
    }
    if (!input.isConnected || entered !== input.value.trim()) return;
    const frame = document.createElement("iframe");
    frame.src = url.href;
    frame.title = "Wishbox";
    frame.width = "100%";
    frame.height = "650";
    frame.style.border = "0";
    frame.allowFullscreen = true;
    $("#wish-embed-code").value = frame.outerHTML;
    $("#wish-embed-result").hidden = false;
    status.textContent = "Опубликованная игра найдена. Код iframe готов.";
  } catch (error) {
    if (input.isConnected && entered === input.value.trim()) status.textContent = error.message;
  } finally {
    button.disabled = false;
  }
}
async function openProject(file) {
  try {
    const text = await readAs(file, "readAsText");
    let raw = null;
    if (text.trim().charAt(0) === "{") raw = JSON.parse(text);
    else { const m = GAME_CONFIG.exec(text); if (m) raw = JSON.parse(m[1]); }
    if (!raw) { toast("В этом файле нет проекта игры"); return; }
    cfg = normalize(raw); editLang = cfg.defaultLang; changedNow(); toast("Проект открыт");
  } catch (e) { toast("Не удалось прочитать файл"); }
}

/* ---------- действия ---------- */
const ACT = {
  "edit-lang": (b) => { editLang = b.dataset.lang; changedNow(); },
  "reset-texts": () => { cfg.texts[editLang] = clone(TEXTS[editLang]); changedNow(); toast("Стандартные тексты возвращены"); },
  pack: (b) => {
    const items = PACKS[b.dataset.pack].items[editLang];
    if (b.dataset.mode === "replace") cfg.wishes[editLang] = items.slice();
    else items.forEach((s) => { if (!cfg.wishes[editLang].includes(s)) cfg.wishes[editLang].push(s); });
    changedNow(); toast(b.dataset.mode === "replace" ? "Список заменён набором" : "Набор добавлен к списку");
  },
  preset: (b) => {
    const p = PRESETS[b.dataset.preset];
    cfg.colors = clone(p.colors); cfg.hero = clone(p.hero); cfg.lidMark = clone(p.lidMark); cfg.sound.bg = p.bgSound;
    changedNow(); toast("Антураж «" + p.name + "» применён");
  },
  "hero-emo": (b) => { cfg.hero.emoji = b.dataset.emo; cfg.hero.type = "emoji"; changedNow(); },
  "mark-emo": (b) => { cfg.lidMark.emoji = b.dataset.emo; cfg.lidMark.type = "emoji"; changedNow(); },
  "clear-wishes": (b) => {
    if (cfg.wishes[editLang].length && !b.dataset.sure) { b.dataset.sure = "1"; b.textContent = "Точно очистить? Нажмите ещё раз"; return; }
    cfg.wishes[editLang] = []; changedNow();
    const ta = $("[data-wishes]"); if (ta) ta.focus();
    toast("Список пуст: впишите свои пожелания");
  },
  blank: (b) => {
    if (!b.dataset.sure) { b.dataset.sure = "1"; b.textContent = "Тексты и картинки будут убраны. Нажмите ещё раз"; return; }
    cfg.langs = ["ru"]; cfg.defaultLang = "ru"; editLang = "ru"; cfg.pinFirst = false;
    Object.assign(cfg.texts.ru, BLANK_TEXTS);
    cfg.wishes.ru = []; cfg.images = {};
    if (cfg.hero.type === "cat") cfg.hero = { type: "emoji", emoji: "🎁", disc: true };
    if (cfg.lidMark.type === "paw") cfg.lidMark = { type: "emoji", emoji: "★" };
    changedNow(); toast("Чистый лист готов: впишите название и пожелания");
  },
  "img-up": (b) => pick("image/webp,image/png,image/jpeg,image/svg+xml,image/gif", async (f) => {
    if (f.size > 6 * 1048576) { toast("Картинка больше 6 МБ. Уменьшите её и загрузите снова"); return; }
    try {
      const d = await readAs(f, "readAsDataURL");
      if (!IMG_RE.test(d)) { toast("Этот формат не подходит. Нужен WebP, PNG, JPEG или SVG"); return; }
      cfg.images[b.dataset.slot] = d; changedNow();
      toast(f.size > 500 * 1024 ? "Загружено, но картинка тяжёлая: " + kb(f.size) : "Картинка загружена");
    } catch (e) { toast("Не удалось прочитать картинку"); }
  }),
  "img-del": (b) => { delete cfg.images[b.dataset.slot]; changedNow(); },
  "aud-up": () => pick("audio/*", async (f) => {
    if (f.size > 10 * 1048576) { toast("Аудио больше 10 МБ. Возьмите файл короче или сожмите его"); return; }
    try {
      const d = await readAs(f, "readAsDataURL");
      if (!AUD_RE.test(d)) { toast("Этот формат не подходит. Нужен MP3, OGG, WAV или M4A"); return; }
      cfg.sound.custom = d; cfg.sound.customName = f.name; cfg.sound.bg = "custom"; changedNow();
      toast("Аудио загружено");
    } catch (e) { toast("Не удалось прочитать аудио"); }
  }),
  "aud-del": () => { cfg.sound.custom = null; cfg.sound.customName = ""; if (cfg.sound.bg === "custom") cfg.sound.bg = "none"; changedNow(); },
  "snd-preview": () => { soundPreview = !soundPreview; remount(); renderPanel(); },
  "fx-test": () => { if (cfg.sound.fx === "none") toast("Звук крышки выключен"); else if (game) game.testFx(); },
  theme: (b) => { const t = THEMES[b.dataset.theme]; cfg.colors = { bg: t.bg, box: t.box, moon: t.moon, btn: t.btn, paper: t.paper, lids: t.lids.slice() }; changedNow(); },
  lids: (b) => { cfg.lidCount = Number(b.dataset.n); changedNow(); },
  download: download,
  "save-project": () => {
    try {
      downloadFile(JSON.stringify(cfg, null, 2), "application/json;charset=utf-8", "wishbox-project.json");
      toast("Проект сохранён");
    } catch { toast("Не удалось сохранить проект"); }
  },
  iframe: exportIframe,
  "copy-iframe": async () => {
    const field = $("#wish-embed-code");
    if (!field.value) return;
    try { await navigator.clipboard.writeText(field.value); toast("Код iframe скопирован"); }
    catch { field.focus(); field.select(); toast("Код iframe выделен: нажмите Ctrl+C или Cmd+C"); }
  },
  code: () => { codeShown = !codeShown; renderPanel(); },
  copy: async () => {
    const code = $("#code");
    try { await navigator.clipboard.writeText(code.value); toast("Код скопирован"); }
    catch (e) { code.focus(); code.select(); toast("Код выделен: нажмите Ctrl+C или Cmd+C"); }
  },
  open: () => pick(".html,.htm,.json,text/html,application/json", openProject),
  reset: (b) => {
    if (b.dataset.sure) { cfg = defaultConfig(); editLang = "ru"; soundPreview = false; changedNow(); toast("Всё возвращено к началу"); }
    else { b.dataset.sure = "1"; b.textContent = "Точно сбросить? Нажмите ещё раз"; }
  }
};
panel.addEventListener("click", (e) => {
  const b = e.target.closest("[data-act]");
  if (b && ACT[b.dataset.act]) ACT[b.dataset.act](b);
});
panel.addEventListener("input", (e) => {
  const el = e.target, d = el.dataset;
  if (el.id === "wish-hosted-url") { resetEmbed(); $("#wish-embed-status").textContent = ""; }
  else if (d.text) { cfg.texts[editLang][d.text] = el.value; changed(); }
  else if ("wishes" in d) {
    cfg.wishes[editLang] = el.value.split("\n").map((s) => s.trim()).filter(Boolean);
    $("#wcount").textContent = "Поздравлений: " + cfg.wishes[editLang].length;
    changed();
  }
  else if (d.color) { if (d.color === "lid") cfg.colors.lids[Number(d.i)] = el.value; else cfg.colors[d.color] = el.value; changed(); }
  else if ("heroEmoji" in d) {
    cfg.hero.emoji = el.value.trim().slice(0, 16) || "🎁"; cfg.hero.type = "emoji";
    const r = $('[data-hero="emoji"]'); if (r) r.checked = true;
    changed();
  }
  else if ("markEmoji" in d) {
    cfg.lidMark.emoji = el.value.trim().slice(0, 16) || "⭐"; cfg.lidMark.type = "emoji";
    const r = $('[data-mark="emoji"]'); if (r) r.checked = true;
    changed();
  }
  else if ("vol" in d) { cfg.sound.volume = Number(el.value); if (game) game.setVolume(cfg.sound.volume); changed(true); }
});
panel.addEventListener("change", (e) => {
  const el = e.target, d = el.dataset;
  if (d.langOn) {
    const on = LANGS.filter((l) => (l === d.langOn ? el.checked : cfg.langs.includes(l)));
    if (!on.length) { el.checked = true; toast("В игре должен остаться хотя бы один язык"); return; }
    cfg.langs = on;
    if (!on.includes(cfg.defaultLang)) cfg.defaultLang = on[0];
    changedNow();
  }
  else if (d.langDef) { cfg.defaultLang = d.langDef; changedNow(); }
  else if (d.hero) { cfg.hero.type = d.hero; changedNow(); }
  else if (d.mark) { cfg.lidMark.type = d.mark; changedNow(); }
  else if ("disc" in d) { cfg.hero.disc = el.checked; changedNow(); }
  else if ("pin" in d) { cfg.pinFirst = el.checked; changedNow(); }
  else if ("autolang" in d) { cfg.autoLang = el.checked; changed(true); }
  else if (d.bg) { cfg.sound.bg = d.bg; if (d.bg === "custom" && !cfg.sound.custom) toast("Выберите аудиофайл"); changedNow(); }
  else if ("fx" in d) { cfg.sound.fx = el.value; changedNow(); }
  else if ("font" in d) { cfg.font = el.value; changedNow(); }
});
$(".ed-tabs").addEventListener("click", (e) => {
  const b = e.target.closest(".ed-tab");
  if (b) { tab = b.dataset.tab; renderPanel(); }
});
$("#dl").addEventListener("click", download);
$("#device").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  $("#pvwrap").classList.toggle("phone", b.dataset.device === "phone");
  document.querySelectorAll("#device button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
});
$("#restart").addEventListener("click", remount);

/* ---------- запуск ---------- */
renderPanel();
remount();
updateSize();
store.get().then((saved) => {
  if (!saved) return;
  cfg = normalize(saved);
  editLang = cfg.langs.includes("ru") ? "ru" : cfg.defaultLang;
  renderPanel(); remount(); updateSize();
});
