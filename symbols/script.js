// Создаем объект с категориями и их русскими названиями
const categories = {
    'all': { name: 'Все', icon: '📋' },
    'arrows': { name: 'Стрелки и указатели', icon: '↔️' },
    'editorial': { name: 'Кавычки, тире и типографика', icon: '📝' },
    'interface': { name: 'Интерфейсные', icon: '⚙️' },
    'currency': { name: 'Валюты', icon: '💰' },
    'math': { name: 'Математические', icon: '📐' },
    'special': { name: 'Специальные', icon: '⚡' },
    'shapes': { name: 'Геометрические', icon: '⬡' },
    'music': { name: 'Музыкальные', icon: '🎵' },
    'religion': { name: 'Религия и мифология', icon: '✝' },
    'weather': { name: 'Погодные', icon: '☀️' },
    'emoji': { name: 'Эмодзи', icon: '😊' },
    'letters': { name: 'Буквы и цифры', icon: '🔤' }
};

// Добавляем иконки для категорий
const categoryIcons = {
    'all': '🔍',
    'math': '📐',
    'arrows': '↔️',
    'special': '✨',
    'emoji': '😊',
    'shapes': '⬡',
    'music': '🎵',
    'religion': '⛪',
    'weather': '☀️',
    'currency': '💰'
};

// Объект с синонимами и альтернативными названиями
const symbolSynonyms = {
    'стрелка': ['стрелка', 'указатель', 'направление', 'arrow', 'pointer'],
    'математический': ['математический', 'math', 'число', 'цифра', 'знак'],
    'геометрический': ['геометрический', 'фигура', 'shape', 'form'],
    'музыкальный': ['музыкальный', 'нота', 'music', 'note'],
    'специальный': ['специальный', 'special', 'символ', 'знак'],
    'религиозный': ['религиозный', 'religion', 'крест', 'символ веры'],
    'погодный': ['погодный', 'weather', 'солнце', 'дождь', 'облако'],
    'интерфейсный': ['интерфейс', 'interface', 'ui', 'кнопка', 'меню', 'навигация', 'управление', 'клавиша', 'медиа']
};

// Расширенный словарь синонимов и контекстных слов
const extendedSynonyms = {
    'math': {
        synonyms: ['математика', 'математический', 'мат', 'math', 'matematika', 'matematicheskiy'],
        context: ['знак', 'символ', 'операция', 'выражение', 'формула'],
        related: {
            '=': ['равенство', 'равно', 'равный', 'equal', 'equals'],
            '+': ['плюс', 'сложение', 'сумма', 'add', 'addition'],
            '-': ['минус', 'вычитание', 'разность', 'subtract', 'subtraction'],
            '×': ['умножение', 'произведение', 'multiply', 'multiplication'],
            '÷': ['деление', 'частное', 'divide', 'division'],
            '√': ['корень', 'квадратный корень', 'square root', 'radical'],
            'π': ['пи', 'pi', 'число пи', 'pi number'],
            '∞': ['бесконечность', 'infinity', 'бесконечный', 'infinite']
        }
    },
    'arrows': {
        synonyms: ['стрелка', 'стрелки', 'указатель', 'направление', 'arrow', 'strelka', 'ukazatel'],
        context: ['направление', 'движение', 'переход', 'связь', 'указание'],
        related: {
            '←': ['влево', 'налево', 'left', 'влево', 'влево'],
            '→': ['вправо', 'направо', 'right', 'вправо', 'вправо'],
            '↑': ['вверх', 'наверх', 'up', 'вверх', 'вверх'],
            '↓': ['вниз', 'вниз', 'down', 'вниз', 'вниз']
        }
    },
    'currency': {
        synonyms: ['валюта', 'деньги', 'currency', 'money', 'cash', 'финансы', 'фиат', 'крипта'],
        context: ['символ', 'знак', 'обозначение', 'денежная единица', 'платежное средство'],
        related: {
            '$': ['доллар', 'бакс', 'dollar', 'usd', 'баксы', 'валюта', 'деньги', 'банкноты'],
            '€': ['евро', 'euro', 'eur', 'еврики', 'валюта', 'деньги', 'банкноты'],
            '¥': ['иена', 'yen', 'jpy', 'юань', 'yuan', 'валюта', 'деньги', 'банкноты'],
            '£': ['фунт', 'pound', 'gbp', 'стерлинг', 'валюта', 'деньги', 'банкноты'],
            '₽': ['рубль', 'ruble', 'rub', 'российский рубль', 'валюта', 'деньги', 'банкноты'],
            '₹': ['рупия', 'rupee', 'inr', 'индийская рупия', 'валюта', 'деньги', 'банкноты'],
            '₺': ['лира', 'lira', 'try', 'турецкая лира', 'валюта', 'деньги', 'банкноты'],
            '₩': ['вон', 'won', 'krw', 'корейский вон', 'валюта', 'деньги', 'банкноты'],
            '₴': ['гривна', 'hryvnia', 'uah', 'украинская гривна', 'валюта', 'деньги', 'банкноты'],
            '₪': ['шекель', 'shekel', 'ils', 'израильский шекель', 'валюта', 'деньги', 'банкноты'],
            '₸': ['тенге', 'tenge', 'kzt', 'казахстанский тенге', 'валюта', 'деньги', 'банкноты'],
            '₼': ['манат', 'manat', 'azn', 'азербайджанский манат', 'валюта', 'деньги', 'банкноты'],
            '₾': ['лари', 'lari', 'gel', 'грузинский лари', 'валюта', 'деньги', 'банкноты'],
            '₱': ['песо', 'peso', 'php', 'филиппинское песо', 'валюта', 'деньги', 'банкноты'],
            '₫': ['донг', 'dong', 'vnd', 'вьетнамский донг', 'валюта', 'деньги', 'банкноты'],
            '₦': ['найра', 'naira', 'ngn', 'нигерийская найра', 'валюта', 'деньги', 'банкноты'],
            '₨': ['рупия', 'rupee', 'rs', 'непальская рупия', 'валюта', 'деньги', 'банкноты'],
            '₵': ['седи', 'cedi', 'ghs', 'ганский седи', 'валюта', 'деньги', 'банкноты'],
            '₡': ['колон', 'colon', 'crc', 'костариканский колон', 'валюта', 'деньги', 'банкноты'],
            '₮': ['тугрик', 'tugrik', 'mnt', 'монгольский тугрик', 'валюта', 'деньги', 'банкноты'],
            '₯': ['драхма', 'drachma', 'grd', 'греческая драхма', 'валюта', 'деньги', 'банкноты'],
            '₲': ['гуарани', 'guarani', 'pyg', 'парагвайский гуарани', 'валюта', 'деньги', 'банкноты'],
            '₭': ['кип', 'kip', 'lak', 'лаосский кип', 'валюта', 'деньги', 'банкноты'],
            '₻': ['валюта', 'currency', 'специальный символ', 'валюта', 'деньги', 'банкноты'],
            '₣': ['франк', 'franc', 'chf', 'швейцарский франк', 'валюта', 'деньги', 'банкноты'],
            '₧': ['песета', 'peseta', 'esp', 'испанская песета', 'валюта', 'деньги', 'банкноты'],
            '₠': ['экю', 'ecu', 'xeu', 'европейская валютная единица', 'валюта', 'деньги', 'банкноты'],
            '₢': ['крузейро', 'cruzeiro', 'bzr', 'бразильский крузейро', 'валюта', 'деньги', 'банкноты'],
            '₥': ['милль', 'mill', 'специальная единица', 'валюта', 'деньги', 'банкноты'],
            '¢': ['цент', 'cent', 'центы', 'валюта', 'деньги', 'банкноты'],
            '¤': ['валюта', 'currency', 'денежный знак', 'валюта', 'деньги', 'банкноты'],
            '₿': ['биткоин', 'bitcoin', 'btc', 'криптовалюта', 'крипто'],
            'Ξ': ['эфир', 'ethereum', 'eth', 'эфириум', 'крипто'],
            'Ł': ['лайткоин', 'litecoin', 'ltc', 'крипто'],
            '₮': ['тезер', 'tether', 'usdt', 'стейблкоин', 'крипто'],
            '₳': ['кардано', 'cardano', 'ada', 'крипто'],
            '◎': ['solana', 'sol', 'солана', 'крипто'],
            '⬡': ['polkadot', 'dot', 'полка', 'крипто'],
            'Ð': ['dogecoin', 'doge', 'доги', 'крипто'],
            '⛰️': ['avalanche', 'avax', 'аваланч', 'крипто'],
            '🔺': ['polygon', 'matic', 'полигон', 'крипто'],
            '🔗': ['chainlink', 'link', 'чейнлинк', 'крипто'],
            '🦄': ['uniswap', 'uni', 'юнисвоп', 'крипто'],
            '🐕': ['shiba inu', 'shib', 'шиба', 'крипто']
        }
    },
    'shapes': {
        synonyms: ['геометрический', 'фигура', 'shape', 'form', 'геометрия', 'geometry', 'фигуры', 'shapes'],
        context: ['угол', 'сторона', 'вершина', 'диаметр', 'радиус', 'площадь', 'периметр'],
        related: {
            '⬡': ['шестиугольник', 'hexagon', 'гексагон', 'шестигранник'],
            '⬢': ['шестиугольник', 'hexagon', 'гексагон', 'шестигранник'],
            '⬣': ['шестиугольник', 'hexagon', 'гексагон', 'шестигранник'],
            '⬤': ['круг', 'circle', 'окружность', 'диск'],
            '⬥': ['пятиугольник', 'pentagon', 'пентагон'],
            '⬦': ['пятиугольник', 'pentagon', 'пентагон'],
            '⬧': ['пятиугольник', 'pentagon', 'пентагон'],
            '⬨': ['восьмиугольник', 'octagon', 'октагон'],
            '⬩': ['восьмиугольник', 'octagon', 'октагон'],
            '⬪': ['восьмиугольник', 'octagon', 'октагон'],
            '⬫': ['ромб', 'diamond', 'rhombus', 'алмаз'],
            '⬬': ['ромб', 'diamond', 'rhombus', 'алмаз'],
            '⬭': ['ромб', 'diamond', 'rhombus', 'алмаз'],
            '⬮': ['звезда', 'star', 'звездочка'],
            '⬯': ['звезда', 'star', 'звездочка'],
            '⬰': ['звезда', 'star', 'звездочка'],
            '⬱': ['треугольник', 'triangle', 'треуголка'],
            '⬲': ['треугольник', 'triangle', 'треуголка'],
            '⬳': ['треугольник', 'triangle', 'треуголка'],
            '⬴': ['квадрат', 'square', 'квадратик'],
            '⬵': ['квадрат', 'square', 'квадратик'],
            '⬶': ['квадрат', 'square', 'квадратик'],
            '⬷': ['прямоугольник', 'rectangle', 'прямоугольничек'],
            '⬸': ['прямоугольник', 'rectangle', 'прямоугольничек'],
            '⬹': ['прямоугольник', 'rectangle', 'прямоугольничек'],
            '⬺': ['овал', 'oval', 'эллипс', 'ellipse'],
            '⬻': ['овал', 'oval', 'эллипс', 'ellipse'],
            '⬼': ['овал', 'oval', 'эллипс', 'ellipse'],
            '⬽': ['сердце', 'heart', 'сердечко'],
            '⬾': ['сердце', 'heart', 'сердечко'],
            '⬿': ['сердце', 'heart', 'сердечко']
        }
    },
    'music': {
        synonyms: ['музыка', 'музыкальный', 'music', 'музыкальные', 'ноты', 'notes', 'музыкальные знаки'],
        context: ['мелодия', 'ритм', 'звук', 'тональность', 'аккорд', 'партитура'],
        related: {
            '𝄞': ['скрипичный ключ', 'treble clef', 'ключ соль', 'g clef'],
            '𝄢': ['басовый ключ', 'bass clef', 'ключ фа', 'f clef'],
            '𝄡': ['альтовый ключ', 'alto clef', 'ключ до', 'c clef'],
            '𝄠': ['теноровый ключ', 'tenor clef', 'ключ до', 'c clef'],
            '♩': ['четвертная нота', 'quarter note', 'четверть'],
            '♪': ['восьмая нота', 'eighth note', 'восьмая'],
            '♫': ['две восьмые ноты', 'beamed eighth notes', 'восьмые'],
            '♬': ['две шестнадцатые ноты', 'beamed sixteenth notes', 'шестнадцатые'],
            '♭': ['бемоль', 'flat', 'понижение'],
            '♮': ['бекар', 'natural', 'отмена'],
            '♯': ['диез', 'sharp', 'повышение'],
            '𝄀': ['тактовый разделитель', 'barline', 'тактовый знак'],
            '𝄁': ['двойной тактовый разделитель', 'double barline', 'двойной тактовый знак'],
            '𝄂': ['конечный тактовый разделитель', 'final barline', 'конечный тактовый знак'],
            '𝄃': ['начальный тактовый разделитель', 'start barline', 'начальный тактовый знак'],
            '𝄆': ['начало повтора', 'start repeat', 'начало повторения'],
            '𝄇': ['конец повтора', 'end repeat', 'конец повторения'],
            '𝄈': ['двойной повтор', 'double repeat', 'двойное повторение'],
            '𝄉': ['конец', 'end', 'fine', 'финал'],
            '𝄊': ['пауза', 'pause', 'fermata', 'фермата'],
            '𝄋': ['сегно', 'segno', 'знак повторения'],
            '𝄌': ['кода', 'coda', 'кодовый знак'],
            '𝄍': ['да капо', 'da capo', 'с начала'],
            '𝄎': ['да сегно', 'da segno', 'с знака'],
            '𝄏': ['да кода', 'da coda', 'с коды']
        }
    },
    'religion': {
        synonyms: ['религия', 'религиозный', 'religion', 'вера', 'faith', 'верование', 'культ'],
        context: ['бог', 'божество', 'священный', 'духовный', 'церковь', 'храм', 'молитва'],
        related: {
            '✝': ['крест', 'cross', 'христианский крест', 'латинский крест'],
            '☦': ['православный крест', 'orthodox cross', 'византийский крест'],
            '☪': ['полумесяц', 'crescent', 'ислам', 'мусульманство'],
            '☸': ['колесо дхармы', 'dharma wheel', 'буддизм', 'будда'],
            '☯': ['инь-ян', 'yin-yang', 'даосизм', 'дао'],
            '☮': ['пацифик', 'peace', 'мир', 'пацифизм'],
            '☨': ['крест лотарингии', 'lorraine cross', 'двойной крест'],
            '☩': ['иерусалимский крест', 'jerusalem cross', 'крестоносцы'],
            '☫': ['персидский символ', 'persian symbol', 'зороастризм'],
            '☬': ['кханда', 'khanda', 'сикхизм', 'сикхи'],
            '☭': ['серп и молот', 'hammer and sickle', 'коммунизм'],
            '☮': ['пацифик', 'peace', 'мир', 'пацифизм'],
            '☪': ['полумесяц', 'crescent', 'ислам', 'мусульманство'],
            '☸': ['колесо дхармы', 'dharma wheel', 'буддизм', 'будда'],
            '☯': ['инь-ян', 'yin-yang', 'даосизм', 'дао'],
            '☨': ['крест лотарингии', 'lorraine cross', 'двойной крест'],
            '☩': ['иерусалимский крест', 'jerusalem cross', 'крестоносцы'],
            '☫': ['персидский символ', 'persian symbol', 'зороастризм'],
            '☬': ['кханда', 'khanda', 'сикхизм', 'сикхи'],
            '☭': ['серп и молот', 'hammer and sickle', 'коммунизм']
        }
    },
    'weather': {
        synonyms: ['погода', 'weather', 'метео', 'метеорология', 'климат', 'climate'],
        context: ['температура', 'осадки', 'ветер', 'давление', 'влажность', 'прогноз'],
        related: {
            '☀️': ['солнце', 'sun', 'солнечно', 'ясно', 'clear'],
            '☁️': ['облако', 'cloud', 'облачно', 'пасмурно', 'cloudy'],
            '⛅': ['переменная облачность', 'partly cloudy', 'переменная', 'partly'],
            '🌤️': ['малооблачно', 'mostly sunny', 'слегка облачно', 'light clouds'],
            '🌥️': ['облачно', 'mostly cloudy', 'преимущественно облачно', 'mostly'],
            '🌦️': ['дождь с прояснениями', 'scattered showers', 'переменный дождь', 'showers'],
            '🌧️': ['дождь', 'rain', 'дождливо', 'rainy'],
            '⛈️': ['гроза', 'thunderstorm', 'грозовой дождь', 'storm'],
            '🌩️': ['молния', 'lightning', 'грозовой разряд', 'thunder'],
            '🌨️': ['снег', 'snow', 'снегопад', 'snowfall'],
            '❄️': ['снежинка', 'snowflake', 'снежный', 'snowy'],
            '🌪️': ['торнадо', 'tornado', 'смерч', 'twister'],
            '🌫️': ['туман', 'fog', 'туманно', 'foggy'],
            '🌊': ['волна', 'wave', 'шторм', 'storm'],
            '🌬️': ['ветер', 'wind', 'ветрено', 'windy'],
            '🌀': ['циклон', 'cyclone', 'ураган', 'hurricane'],
            '🌈': ['радуга', 'rainbow', 'радужный', 'rainbow'],
            '☔': ['зонт', 'umbrella', 'дождевик', 'raincoat'],
            '⛱️': ['пляжный зонт', 'beach umbrella', 'пляж', 'beach'],
            '🌡️': ['термометр', 'thermometer', 'температура', 'temperature'],
            '🌋': ['вулкан', 'volcano', 'извержение', 'eruption'],
            '🌪️': ['торнадо', 'tornado', 'смерч', 'twister'],
            '🌫️': ['туман', 'fog', 'туманно', 'foggy'],
            '🌊': ['волна', 'wave', 'шторм', 'storm'],
            '🌬️': ['ветер', 'wind', 'ветрено', 'windy'],
            '🌀': ['циклон', 'cyclone', 'ураган', 'hurricane'],
            '🌈': ['радуга', 'rainbow', 'радужный', 'rainbow'],
            '☔': ['зонт', 'umbrella', 'дождевик', 'raincoat'],
            '⛱️': ['пляжный зонт', 'beach umbrella', 'пляж', 'beach'],
            '🌡️': ['термометр', 'thermometer', 'температура', 'temperature'],
            '🌋': ['вулкан', 'volcano', 'извержение', 'eruption']
        }
    },
    'emoji': {
        synonyms: ['эмодзи', 'emoji', 'смайл', 'smile', 'эмоджи', 'эмодзики', 'смайлики', 'эмоция', 'emotion'],
        context: ['эмоция', 'настроение', 'чувство', 'выражение', 'реакция', 'жест', 'лицо', 'мимика'],
        related: {
            '😊': ['улыбка', 'smile', 'радость', 'счастье', 'довольный', 'happy', 'joy'],
            '😂': ['смех', 'laugh', 'хохот', 'веселье', 'радость', 'laughter', 'joy'],
            '😍': ['влюбленность', 'love', 'обожание', 'восхищение', 'сердечки', 'heart eyes'],
            '😎': ['крутой', 'cool', 'стильный', 'уверенный', 'солнцезащитные очки', 'sunglasses'],
            '😢': ['грусть', 'sad', 'плач', 'печаль', 'слезы', 'crying', 'sadness'],
            '😡': ['злость', 'anger', 'ярость', 'раздражение', 'гнев', 'angry', 'mad'],
            '😱': ['испуг', 'fear', 'ужас', 'шок', 'страх', 'scared', 'shock'],
            '😴': ['сон', 'sleep', 'усталость', 'дремота', 'спящий', 'sleeping', 'tired'],
            '🤔': ['размышление', 'thinking', 'задумчивость', 'вопрос', 'сомнение', 'thought'],
            '🤗': ['объятия', 'hug', 'поддержка', 'тепло', 'дружба', 'hugging', 'friendship'],
            '🤩': ['восторг', 'excitement', 'восхищение', 'вау', 'звезды', 'star struck'],
            '🤪': ['безумие', 'crazy', 'сумасшествие', 'веселье', 'клоун', 'zany'],
            '🤯': ['взрыв мозга', 'mind blown', 'шок', 'потрясение', 'взрыв', 'exploding head'],
            '🤢': ['тошнота', 'sick', 'отвращение', 'болезнь', 'плохо', 'nauseated'],
            '🤮': ['рвота', 'vomit', 'тошнота', 'болезнь', 'плохо', 'vomiting'],
            '🤧': ['чихание', 'sneeze', 'простуда', 'аллергия', 'здоровье', 'sneezing'],
            '🤬': ['ругательство', 'swear', 'проклятие', 'злость', 'гнев', 'cursing']
        }
    },
    'editorial': {
        synonyms: ['текстовый', 'editorial', 'текст', 'text', 'типографский', 'типографика', 'typography'],
        context: ['знак', 'символ', 'пунктуация', 'правописание', 'орфография', 'типография'],
        related: {
            '«': ['кавычка', 'открывающая кавычка', 'елочка', 'quote', 'opening quote'],
            '»': ['кавычка', 'закрывающая кавычка', 'елочка', 'quote', 'closing quote'],
            '"': ['кавычка', 'двойная кавычка', 'quote', 'double quote'],
            "'": ['кавычка', 'одинарная кавычка', 'quote', 'single quote'],
            '—': ['тире', 'длинное тире', 'dash', 'em dash'],
            '–': ['тире', 'среднее тире', 'dash', 'en dash'],
            '…': ['многоточие', 'ellipsis', 'dots'],
            '§': ['параграф', 'section', 'раздел'],
            '¶': ['абзац', 'paragraph', 'pilcrow'],
            '©': ['копирайт', 'copyright', 'авторское право'],
            '®': ['зарегистрированная марка', 'registered', 'registered trademark'],
            '™': ['торговая марка', 'trademark', 'тм']
        }
    },
    'special': {
        synonyms: ['специальный', 'special', 'символ', 'symbol', 'знак', 'sign', 'специальные знаки'],
        context: ['символ', 'знак', 'маркер', 'индикатор', 'метка', 'обозначение'],
        related: {
            '@': ['собака', 'at', 'коммерческое at', 'email'],
            '#': ['решетка', 'хэштег', 'hash', 'hashtag', 'sharp'],
            '&': ['амперсанд', 'и', 'ampersand', 'and'],
            '%': ['процент', 'percent', 'percentage'],
            '*': ['звездочка', 'asterisk', 'star'],
            '~': ['тильда', 'tilde', 'волна'],
            '|': ['вертикальная черта', 'pipe', 'vertical bar'],
            '\\\\': ['обратный слеш', 'backslash', 'обратная косая'],
            '/': ['слеш', 'slash', 'косая черта'],
            '^': ['крышка', 'caret', 'циркумфлекс'],
            '_': ['подчеркивание', 'underscore', 'нижнее подчеркивание']
        }
    },
    'letters': {
        synonyms: ['буквы', 'цифры', 'letters', 'numbers', 'алфавит', 'alphabet', 'числа', 'digits', 'математические буквы', 'дроби', 'римские цифры', 'специальные буквы', 'roman numerals', 'roman numbers', 'fractions', 'vulgar fractions', 'части числа'],
        context: ['символ', 'знак', 'литера', 'цифра', 'число', 'буква', 'математический', 'дробь', 'степень', 'индекс', 'римский', 'нумерация', 'часть', 'деление', 'частное'],
        related: {
            // Математические буквы
            '𝐀': ['математическая жирная A', 'mathematical bold A', 'жирная A'],
            '𝐁': ['математическая жирная B', 'mathematical bold B', 'жирная B'],
            '𝐂': ['математическая жирная C', 'mathematical bold C', 'жирная C'],
            '𝔸': ['математическая двойная A', 'mathematical double-struck A'],
            '𝔹': ['математическая двойная B', 'mathematical double-struck B'],
            'ℂ': ['математическая двойная C', 'mathematical double-struck C'],
            
            // Обведенные буквы и цифры
            'Ⓐ': ['обведенная A', 'circled A', 'буква в круге'],
            'Ⓑ': ['обведенная B', 'circled B', 'буква в круге'],
            'Ⓒ': ['обведенная C', 'circled C', 'буква в круге'],
            'ⓐ': ['обведенная маленькая a', 'circled small a'],
            'ⓑ': ['обведенная маленькая b', 'circled small b'],
            'ⓒ': ['обведенная маленькая c', 'circled small c'],
            
            // Римские цифры (заглавные)
            'Ⅰ': ['римская единица', 'roman one', 'I', 'первый', 'first'],
            'Ⅱ': ['римская двойка', 'roman two', 'II', 'второй', 'second'],
            'Ⅲ': ['римская тройка', 'roman three', 'III', 'третий', 'third'],
            'Ⅳ': ['римская четверка', 'roman four', 'IV', 'четвертый', 'fourth'],
            'Ⅴ': ['римская пятерка', 'roman five', 'V', 'пятый', 'fifth'],
            'Ⅵ': ['римская шестерка', 'roman six', 'VI', 'шестой', 'sixth'],
            'Ⅶ': ['римская семерка', 'roman seven', 'VII', 'седьмой', 'seventh'],
            'Ⅷ': ['римская восьмерка', 'roman eight', 'VIII', 'восьмой', 'eighth'],
            'Ⅸ': ['римская девятка', 'roman nine', 'IX', 'девятый', 'ninth'],
            'Ⅹ': ['римская десятка', 'roman ten', 'X', 'десятый', 'tenth'],
            'Ⅼ': ['римская пятьдесят', 'roman fifty', 'L', 'пятидесятый', 'fiftieth'],
            'Ⅽ': ['римская сто', 'roman hundred', 'C', 'сотый', 'hundredth'],
            'Ⅾ': ['римская пятьсот', 'roman five hundred', 'D', 'пятисотый', 'five hundredth'],
            'Ⅿ': ['римская тысяча', 'roman thousand', 'M', 'тысячный', 'thousandth'],
            
            // Римские цифры (строчные)
            'ⅰ': ['римская строчная единица', 'roman lowercase one', 'i', 'первый малый'],
            'ⅱ': ['римская строчная двойка', 'roman lowercase two', 'ii', 'второй малый'],
            'ⅲ': ['римская строчная тройка', 'roman lowercase three', 'iii', 'третий малый'],
            'ⅳ': ['римская строчная четверка', 'roman lowercase four', 'iv', 'четвертый малый'],
            'ⅴ': ['римская строчная пятерка', 'roman lowercase five', 'v', 'пятый малый'],
            'ⅵ': ['римская строчная шестерка', 'roman lowercase six', 'vi', 'шестой малый'],
            'ⅶ': ['римская строчная семерка', 'roman lowercase seven', 'vii', 'седьмой малый'],
            'ⅷ': ['римская строчная восьмерка', 'roman lowercase eight', 'viii', 'восьмой малый'],
            'ⅸ': ['римская строчная девятка', 'roman lowercase nine', 'ix', 'девятый малый'],
            'ⅹ': ['римская строчная десятка', 'roman lowercase ten', 'x', 'десятый малый'],
            'ⅼ': ['римская строчная пятьдесят', 'roman lowercase fifty', 'l', 'пятидесятый малый'],
            'ⅽ': ['римская строчная сто', 'roman lowercase hundred', 'c', 'сотый малый'],
            'ⅾ': ['римская строчная пятьсот', 'roman lowercase five hundred', 'd', 'пятисотый малый'],
            'ⅿ': ['римская строчная тысяча', 'roman lowercase thousand', 'm', 'тысячный малый'],
            
            // Верхний и нижний индекс
            '⁰': ['верхний индекс 0', 'superscript 0', 'степень 0'],
            '¹': ['верхний индекс 1', 'superscript 1', 'степень 1'],
            '²': ['верхний индекс 2', 'superscript 2', 'степень 2'],
            '³': ['верхний индекс 3', 'superscript 3', 'степень 3'],
            '₀': ['нижний индекс 0', 'subscript 0', 'индекс 0'],
            '₁': ['нижний индекс 1', 'subscript 1', 'индекс 1'],
            '₂': ['нижний индекс 2', 'subscript 2', 'индекс 2'],
            
            // Дроби
            '½': ['одна вторая', 'половина', 'half', '1/2', '0.5', 'пятьдесят процентов', '50%'],
            '⅓': ['одна третья', 'треть', 'third', '1/3', '0.33', 'тридцать три процента', '33%'],
            '¼': ['одна четвертая', 'четверть', 'quarter', '1/4', '0.25', 'двадцать пять процентов', '25%'],
            '⅕': ['одна пятая', 'fifth', '1/5', '0.2', 'двадцать процентов', '20%'],
            '⅙': ['одна шестая', 'sixth', '1/6', '0.167', 'шестнадцать процентов', '16.7%'],
            '⅐': ['одна седьмая', 'seventh', '1/7', '0.143', 'четырнадцать процентов', '14.3%'],
            '⅛': ['одна восьмая', 'eighth', '1/8', '0.125', 'двенадцать процентов', '12.5%'],
            '⅑': ['одна девятая', 'ninth', '1/9', '0.111', 'одиннадцать процентов', '11.1%'],
            '⅒': ['одна десятая', 'tenth', '1/10', '0.1', 'десять процентов', '10%'],
            
            // Составные дроби
            '⅔': ['две трети', 'two thirds', '2/3', '0.667', 'шестьдесят семь процентов', '66.7%'],
            '¾': ['три четверти', 'three quarters', '3/4', '0.75', 'семьдесят пять процентов', '75%'],
            '⅖': ['две пятых', 'two fifths', '2/5', '0.4', 'сорок процентов', '40%'],
            '⅗': ['три пятых', 'three fifths', '3/5', '0.6', 'шестьдесят процентов', '60%'],
            '⅘': ['четыре пятых', 'four fifths', '4/5', '0.8', 'восемьдесят процентов', '80%'],
            '⅚': ['пять шестых', 'five sixths', '5/6', '0.833', 'восемьдесят три процента', '83.3%'],
            '⅜': ['три восьмых', 'three eighths', '3/8', '0.375', 'тридцать семь процентов', '37.5%'],
            '⅝': ['пять восьмых', 'five eighths', '5/8', '0.625', 'шестьдесят два процента', '62.5%'],
            '⅞': ['семь восьмых', 'seven eighths', '7/8', '0.875', 'восемьдесят семь процентов', '87.5%'],
            
            // Дополнительные варианты поиска для всех дробей
            '½ ⅓ ¼': ['простые дроби', 'basic fractions', 'основные дроби', 'common fractions'],
            '⅕ ⅙ ⅐ ⅛ ⅑ ⅒': ['малые дроби', 'small fractions', 'дроби с большим знаменателем'],
            '⅔ ¾ ⅖ ⅗ ⅘': ['составные дроби', 'compound fractions', 'сложные дроби'],
            
            // Специальные буквы
            'æ': ['ae малая', 'latin small ae', 'лигатура ae'],
            'Æ': ['AE заглавная', 'latin capital AE', 'лигатура AE'],
            'œ': ['oe малая', 'latin small oe', 'лигатура oe'],
            'Œ': ['OE заглавная', 'latin capital OE', 'лигатура OE'],
            'ß': ['эсцет', 'sharp s', 'немецкая ss'],
            'ẞ': ['эсцет заглавный', 'capital sharp S'],
            'ð': ['eth малая', 'latin small eth'],
            'Ð': ['eth заглавная', 'latin capital eth'],
            'þ': ['торн малая', 'latin small thorn'],
            'Þ': ['торн заглавная', 'latin capital thorn']
        }
    }
};

// Обработчики для кнопки очистки поиска
const searchInput = document.getElementById('search-input');
const clearSearchButton = document.querySelector('.clear-search-button');

if (searchInput && clearSearchButton) {
    // Показываем/скрываем кнопку при вводе текста
    searchInput.addEventListener('input', function() {
        clearSearchButton.classList.toggle('visible', this.value.length > 0);
    });

    // Очищаем поле при клике на кнопку
    clearSearchButton.addEventListener('click', function(e) {
        e.preventDefault();
        searchInput.value = '';
        searchInput.focus();
        this.classList.remove('visible');
        searchInput.dispatchEvent(new Event('input'));
    });
}

// Функция для создания карточки символа
function createSymbolCard(symbolData) {
    const card = document.createElement('div');
    card.className = 'symbol-card';
    
    // Добавляем бейдж с шорткатом, если он есть
    if (symbolData.shortcut) {
        const shortcutBadge = document.createElement('div');
        shortcutBadge.className = 'shortcut-badge';
        shortcutBadge.textContent = symbolData.shortcut;
        card.appendChild(shortcutBadge);
    }

    const symbol = document.createElement('div');
    symbol.className = 'symbol';
    symbol.textContent = symbolData.symbol;
    
    const name = document.createElement('div');
    name.className = 'symbol-name';
    name.textContent = symbolData.name;
    
    const code = document.createElement('div');
    code.className = 'symbol-code';
    code.textContent = symbolData.code;
    
    // Добавляем кнопку для избранного с иконкой сердечка из Tabler Icons
    const favoriteButton = document.createElement('button');
    favoriteButton.className = 'favorite-button';
    favoriteButton.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
            </svg>
    `;
    
    // Проверяем, находится ли символ в избранном
    const favorites = getFavorites();
    if (favorites.some(fav => fav.symbol === symbolData.symbol)) {
        favoriteButton.classList.add('active');
    }

    // Добавляем обработчик для кнопки избранного
    favoriteButton.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleFavorite(symbolData, favoriteButton);
    });

    card.appendChild(symbol);
    card.appendChild(name);
    card.appendChild(code);
    card.appendChild(favoriteButton);
    
    // Добавляем обработчик клика для копирования
    card.addEventListener('click', () => {
            copyToClipboard(symbolData.symbol);
        showNotification('Символ скопирован');
        saveToHistory(symbolData);
    });
    
    return card;
}

// Функция для получения избранного
function getFavorites() {
    return JSON.parse(localStorage.getItem('symbolFavorites') || '[]');
}

// Функция для сохранения в избранное
function saveToFavorites(symbolData) {
    let favorites = JSON.parse(localStorage.getItem('symbolFavorites') || '[]');
    if (!favorites.some(item => item.code === symbolData.code)) {
        favorites.push(symbolData);
        localStorage.setItem('symbolFavorites', JSON.stringify(favorites));
    }
}

// Функция для переключения избранного
function toggleFavorite(symbolData, button) {
    const favorites = getFavorites();
    const isFavorite = favorites.some(item => item.code === symbolData.code);
    
    if (isFavorite) {
        // Удаляем из избранного
        const newFavorites = favorites.filter(item => item.code !== symbolData.code);
        localStorage.setItem('symbolFavorites', JSON.stringify(newFavorites));
        button.classList.remove('active');
        button.setAttribute('aria-label', 'Добавить в избранное');
    } else {
        // Добавляем в избранное
        favorites.push(symbolData);
        localStorage.setItem('symbolFavorites', JSON.stringify(favorites));
        button.classList.add('active');
        button.setAttribute('aria-label', 'Удалить из избранного');
    }
    
    // Обновляем отображение символов
    const searchTerm = searchInput ? searchInput.value : '';
    const activeCategory = document.querySelector('.category-chip.active')?.dataset.category || 'all';
    filterSymbols(searchTerm, activeCategory);
}

// Функция для отображения уведомлений
function showNotification(message) {
    // Удаляем существующие уведомления
    const existingNotifications = document.querySelectorAll('.copy-notification');
    existingNotifications.forEach(notification => notification.remove());
    
    // Создаем новое уведомление
    const notification = document.createElement('div');
    notification.className = 'copy-notification';
    notification.textContent = message;
    document.body.appendChild(notification);
    
    // Показываем уведомление
    requestAnimationFrame(() => {
        notification.classList.add('show');
    });
    
    // Скрываем уведомление через 2 секунды
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 2000);
}

// Функция для показа/скрытия панели скопированных символов
function updateCopiedSymbolsPanel() {
    const container = document.querySelector('.copied-symbols-container');
    const input = document.querySelector('.copied-symbols-input');
    if (!container || !input) return;
    if (input.value && input.value.trim().length > 0) {
        container.classList.add('visible');
    } else {
        container.classList.remove('visible');
    }
}

// Модифицируем функцию копирования символа
function copyToClipboard(text) {
    const copiedSymbolsInput = document.querySelector('.copied-symbols-input');
    if (copiedSymbolsInput) {
        const currentValue = copiedSymbolsInput.value;
        const symbols = currentValue.trim().split(' ');
        const lastSymbol = symbols.pop();
        if (lastSymbol === text) {
            showNotification('Символ скопирован');
            return;
        }
        const newValue = currentValue ? currentValue + ' ' + text : text;
        copiedSymbolsInput.value = newValue;
        updateCopiedSymbolsPanel();
        navigator.clipboard.writeText(text)
            .then(() => showNotification('Символ скопирован'))
            .catch(err => showNotification('Не удалось скопировать символ'));
    }
}

// Функция для сохранения в историю
function saveToHistory(symbolData) {
    let history = JSON.parse(localStorage.getItem('symbolHistory') || '[]');
    history = history.filter(item => item.code !== symbolData.code);
    history.unshift(symbolData);
    if (history.length > 10) history.pop();
    localStorage.setItem('symbolHistory', JSON.stringify(history));
}

// Функция для получения истории
function getHistory() {
    return JSON.parse(localStorage.getItem('symbolHistory') || '[]');
}

// Обновляем массив orderedCategories
const orderedCategories = ['all', 'arrows', 'editorial', 'interface', 'currency', 'math', 'special', 'shapes', 'music', 'religion', 'weather', 'emoji', 'letters'];

// Функция для группировки символов по категориям
function groupSymbolsByCategory(symbols) {
    const grouped = {};
    symbols.forEach(symbol => {
        if (!grouped[symbol.category]) {
            grouped[symbol.category] = [];
        }
        grouped[symbol.category].push(symbol);
    });
    // Используем глобальный orderedCategories для порядка групп,
    // чтобы не дублировать порядок и не забывать новые категории
    const sortedGroups = {};
    orderedCategories.forEach(category => {
        if (grouped[category]) {
            sortedGroups[category] = grouped[category];
        }
    });
    return sortedGroups;
}

// Функция отображения символов
function displaySymbols(symbols) {
    const symbolsContainer = document.getElementById('symbols-container');
    if (!symbolsContainer) return;

    symbolsContainer.innerHTML = '';
    
    // Группируем символы по категориям
    const groupedSymbols = groupSymbolsByCategory(symbols);
    
    // Сортируем группы в нужном порядке
    const sortedGroups = orderedCategories.map(category => ({
        category,
        symbols: groupedSymbols[category] || []
    }));

    // Добавляем группу избранного, если есть избранные символы
    const favorites = getFavorites();
    if (favorites.length > 0) {
        sortedGroups.unshift({ category: 'Избранное', symbols: favorites });
    }

    // Создаем контейнеры для каждой группы
    sortedGroups.forEach(({ category, symbols }) => {
        if (symbols.length === 0) return;

        // Создаем контейнер для группы
        const groupContainer = document.createElement('div');
        groupContainer.className = 'symbols-group';

        // Создаем заголовок группы
        const groupTitle = document.createElement('h2');
        groupTitle.className = 'group-header';
        groupTitle.textContent = categories[category]?.name || category;
        groupContainer.appendChild(groupTitle);

        // Создаем сетку для символов
        const symbolsGrid = document.createElement('div');
        symbolsGrid.className = 'symbols-grid';

        // Добавляем символы в сетку
        symbols.forEach(symbol => {
            const card = createSymbolCard(symbol);
            symbolsGrid.appendChild(card);
        });

        // Добавляем сетку в контейнер группы
        groupContainer.appendChild(symbolsGrid);

        // Добавляем группу в основной контейнер
        symbolsContainer.appendChild(groupContainer);
    });
}

// Функция для расчета расстояния Левенштейна
function levenshteinDistance(a, b) {
    if (a.length === 0) return b.length;
    if (b.length === 0) return a.length;

    const matrix = Array(b.length + 1).fill(null).map(() => Array(a.length + 1).fill(null));

    for (let i = 0; i <= a.length; i++) matrix[0][i] = i;
    for (let j = 0; j <= b.length; j++) matrix[j][0] = j;

    for (let j = 1; j <= b.length; j++) {
        for (let i = 1; i <= a.length; i++) {
            const substitutionCost = a[i - 1] === b[j - 1] ? 0 : 1;
            matrix[j][i] = Math.min(
                matrix[j][i - 1] + 1,
                matrix[j - 1][i] + 1,
                matrix[j - 1][i - 1] + substitutionCost
            );
        }
    }

    return matrix[b.length][a.length];
}

// Функция для проверки похожести слов с учетом опечаток
function isSimilar(word1, word2, maxDistance = 2) {
    return levenshteinDistance(word1.toLowerCase(), word2.toLowerCase()) <= maxDistance;
}

// Функция для фильтрации символов
function filterSymbols(searchTerm, category = 'all') {
    let filtered = symbolsData;
    
    if (category !== 'all') {
        filtered = filtered.filter(symbol => symbol.category === category);
    }
    
    if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        filtered = filtered.filter(symbol => {
            const nameMatch = symbol.name.toLowerCase().includes(searchLower);
            const codeMatch = symbol.code.toLowerCase().includes(searchLower);
            const categoryMatch = categories[symbol.category]?.name.toLowerCase().includes(searchLower);
            
            // Проверяем синонимы
            const synonyms = extendedSynonyms[symbol.category];
            let synonymMatch = false;
            
            if (synonyms) {
                // Проверяем основные синонимы категории
                synonymMatch = synonyms.synonyms.some(syn => 
                    syn.toLowerCase().includes(searchLower)
                );
                
                // Проверяем контекстные слова
                if (!synonymMatch) {
                    synonymMatch = synonyms.context.some(ctx => 
                        ctx.toLowerCase().includes(searchLower)
                    );
                }
                
                // Проверяем связанные синонимы для конкретного символа
                if (!synonymMatch && synonyms.related[symbol.symbol]) {
                    synonymMatch = synonyms.related[symbol.symbol].some(rel => 
                        rel.toLowerCase().includes(searchLower)
                    );
                }
            }
            
            return nameMatch || codeMatch || categoryMatch || synonymMatch;
        });
    }
    
    displaySymbols(filtered);
}

// Функция для фильтрации по категории
function filterByCategory(category) {
    const searchTerm = searchInput.value.toLowerCase();
    filterSymbols(searchTerm, category);
}

// Класс для управления чипсами категорий
class CategoryChips {
    constructor(container, filterFunction) {
        this.container = container;
        this.filterFunction = filterFunction;
        this.categories = {
            'all': { icon: '📋', name: 'Все' },
            'arrows': { icon: '↔️', name: 'Стрелки и указатели' },
            'editorial': { icon: '📝', name: 'Кавычки, тире и типографика' },
            'interface': { icon: '⚙️', name: 'Интерфейсные' },
            'currency': { icon: '💰', name: 'Валюты' },
            'math': { icon: '📐', name: 'Математические' },
            'special': { icon: '⚡', name: 'Специальные' },
            'shapes': { icon: '⬡', name: 'Геометрические' },
            'music': { icon: '🎵', name: 'Музыкальные' },
            'religion': { icon: '✝', name: 'Религия и мифология' },
            'weather': { icon: '☀️', name: 'Погодные' },
            'emoji': { icon: '😊', name: 'Эмодзи' },
            'letters': { icon: '🔤', name: 'Буквы и цифры' }
        };
        this.activeCategory = 'all';
        this.render();
        this.addEventListeners();
    }

    render() {
        this.container.innerHTML = '';
        // Сортируем категории в том же порядке, что и в data.js
        const orderedCategories = ['all', 'arrows', 'editorial', 'interface', 'currency', 'math', 'special', 'shapes', 'music', 'religion', 'weather', 'emoji', 'letters'];
        orderedCategories.forEach(key => {
            const chip = this.createChip(key, this.categories[key]);
            this.container.appendChild(chip);
        });
    }

    createChip(key, value) {
        const chip = document.createElement('button');
        chip.className = `category-chip ${key === this.activeCategory ? 'active' : ''}`;
        chip.setAttribute('role', 'tab');
        chip.setAttribute('aria-selected', key === this.activeCategory);
        chip.setAttribute('data-category', key);
        chip.innerHTML = `
            <span class="chip-icon">${value.icon}</span>
            <span class="chip-text">${value.name}</span>
        `;
        return chip;
    }

    addEventListeners() {
        this.container.addEventListener('click', (e) => {
            const chip = e.target.closest('.category-chip');
            if (chip) {
                const category = chip.dataset.category;
                // Если кликнули на уже активную категорию и это не "Все"
                if (this.activeCategory === category && category !== 'all') {
                    this.setActiveCategory('all');
                    this.filterFunction('all');
                } else {
                    this.setActiveCategory(category);
                    this.filterFunction(category);
                }
            }
        });
    }

    setActiveCategory(category) {
        this.activeCategory = category;
        this.container.querySelectorAll('.category-chip').forEach(chip => {
            const isActive = chip.dataset.category === category;
            chip.classList.toggle('active', isActive);
            chip.setAttribute('aria-selected', isActive);
        });
    }

    getActiveCategory() {
        return this.activeCategory;
    }
}

// Обработчик для кнопок копирования и очистки
document.addEventListener('DOMContentLoaded', () => {
    const wrapper = document.querySelector('.copied-symbols-wrapper');
    if (!wrapper) {
        console.error('Контейнер для кнопок не найден');
        return;
    }

    const input = wrapper.querySelector('.copied-symbols-input');
    if (!input) {
        console.error('Поле ввода не найдено');
        return;
    }

    // Обработчик для кнопки очистки
    const clearButton = wrapper.querySelector('.clear-symbols-button');
    if (clearButton) {
        clearButton.onclick = function() {
            input.value = '';
            updateCopiedSymbolsPanel();
            showNotification('Символы очищены');
        };
    }

    // Обработчик для кнопки копирования всех символов
    const copyAllButton = wrapper.querySelector('.copy-all-button');
    if (copyAllButton) {
        copyAllButton.onclick = async function() {
            const textToCopy = input.value.trim();
            if (textToCopy) {
                try {
                    await navigator.clipboard.writeText(textToCopy);
                    showNotification('Все символы скопированы');
                } catch (err) {
                    console.error('Ошибка при копировании:', err);
                    showNotification('Не удалось скопировать символы');
                }
            } else {
                showNotification('Нет символов для копирования');
            }
        };
    }

    // Инициализация при загрузке страницы
    console.log('DOM загружен');
    
    // Проверяем наличие контейнера
    const container = document.getElementById('symbols-container');
    if (!container) {
        console.error('Контейнер для символов не найден');
        return;
    }

    // Проверяем наличие данных
    if (!symbolsData || symbolsData.length === 0) {
        console.error('Данные символов не загружены');
        return;
    }

    // Инициализация компонента чипсов категорий
    const categoryChips = new CategoryChips(document.querySelector('.category-chips'), filterByCategory);
    
    // Инициализация поиска
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('input', () => {
            const searchTerm = searchInput.value.toLowerCase();
            const activeCategory = categoryChips.getActiveCategory();
            filterSymbols(searchTerm, activeCategory);
        });
    }

    // Инициализация фильтров
    const filterButton = document.querySelector('.filter-button');
    const filterDropdown = document.querySelector('.filter-dropdown');
    
    if (filterButton && filterDropdown) {
        // Обработчик открытия/закрытия фильтров по клику на кнопку
        filterButton.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const isOpen = filterDropdown.classList.toggle('open');
            document.body.classList.toggle('filter-open', isOpen);
        });

        // Закрытие фильтров при клике вне области
        document.addEventListener('click', (e) => {
            if (!filterDropdown.contains(e.target) && !filterButton.contains(e.target)) {
                filterDropdown.classList.remove('open');
                document.body.classList.remove('filter-open');
            }
        });

        // Создание фильтров
        const filterContent = filterDropdown.querySelector('.filter-dropdown-content');
        if (filterContent) {
            Object.entries(categories).forEach(([key, value]) => {
                const chip = document.createElement('button');
                chip.className = 'category-chip';
                chip.dataset.category = key;
                chip.innerHTML = `
                    <span class="chip-icon">${value.icon}</span>
                    <span class="chip-text">${value.name}</span>
                `;

                chip.addEventListener('click', () => {
                    filterByCategory(key);
                    filterDropdown.classList.remove('open');
                    document.body.classList.remove('filter-open');
                });

                filterContent.appendChild(chip);
            });
        }
    }

    // Отображаем все символы при загрузке
    displaySymbols(symbolsData);

    // Добавляем стили для иконок избранного
    const style = document.createElement('style');
    style.textContent = `
        .favorite-button {
            opacity: 0;
            transition: opacity 0.2s;
            position: absolute;
            top: 10px;
            right: 10px;
            z-index: 2;
            background: none;
            border: none;
            cursor: pointer;
            padding: 5px;
        }
        .symbol-card {
            position: relative;
        }
        .symbol-card:hover .favorite-button {
            opacity: 1;
        }
        .favorite-button.active {
            opacity: 1;
        }
        .favorite-button svg {
            width: 20px;
            height: 20px;
        }
        .favorite-button.active svg {
            fill: currentColor;
        }
    `;
    document.head.appendChild(style);

    const chips = document.querySelectorAll('.category-chips .category-chip');
    const dropdownWrapper = document.querySelector('.category-dropdown-wrapper');
    const dropdownList = document.querySelector('.category-dropdown-list');
    const dropdownToggle = document.querySelector('.category-dropdown-toggle');

    function updateDropdownVisibility() {
        if (window.innerWidth < 768) {
            dropdownWrapper.style.display = '';
        } else {
            dropdownWrapper.style.display = 'none';
            dropdownList.classList.remove('open');
        }
    }
    updateDropdownVisibility();
    window.addEventListener('resize', updateDropdownVisibility);

    if (dropdownList && chips.length) {
        dropdownList.innerHTML = '';
        chips.forEach(chip => {
            const btn = chip.cloneNode(true);
            btn.onclick = function () {
                dropdownList.querySelectorAll('.category-chip').forEach(c => c.classList.remove('active'));
                btn.classList.add('active');
                chip.click();
                dropdownToggle.textContent = btn.textContent;
                dropdownList.classList.remove('open');
            };
            dropdownList.appendChild(btn);
        });
        dropdownToggle.onclick = function () {
            dropdownList.classList.toggle('open');
        };
        document.addEventListener('click', function (e) {
            if (!dropdownList.contains(e.target) && e.target !== dropdownToggle) {
                dropdownList.classList.remove('open');
            }
        });
    }

    // Показываем/скрываем панель при ручном редактировании
    input.addEventListener('input', updateCopiedSymbolsPanel);
    // Инициализация состояния при загрузке
    updateCopiedSymbolsPanel();
});

// Экспортируем функции для тестирования
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        copyToClipboard,
        showNotification
    };
}

function isTouchDevice() {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
}

if (isTouchDevice()) {
    document.addEventListener('DOMContentLoaded', function () {
        document.body.addEventListener('click', function (e) {
            const card = e.target.closest('.symbol-card');
            if (card) {
                const symbol = card.querySelector('.symbol');
                if (symbol) {
                    const text = symbol.textContent;
                    navigator.clipboard.writeText(text).then(() => {
                        // Можно добавить уведомление о копировании
                    });
                }
            }
        });
    });
}