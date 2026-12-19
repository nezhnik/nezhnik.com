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

// Расширенный словарь синонимов и контекстных слов
const extendedSynonyms = {
    'interface': { synonyms: ['ui', 'ux', 'интерфейс', 'интерфейсные', 'interface', 'интерфейсы'] },
    'math': {
        synonyms: ['математика', 'математический', 'мат', 'math', 'matematika', 'matematicheskiy'],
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
        synonyms: ['стрелка', 'стрелочки', 'arrows', 'стрелки', 'указатель', 'направление', 'arrow', 'strelka', 'ukazatel'],
        related: {
            '←': ['влево', 'налево', 'left', 'влево', 'влево'],
            '→': ['вправо', 'направо', 'right', 'вправо', 'вправо'],
            '↑': ['вверх', 'наверх', 'up', 'вверх', 'вверх'],
            '↓': ['вниз', 'вниз', 'down', 'вниз', 'вниз']
        }
    },
    'currency': {
        synonyms: ['валюта', 'деньги', 'currency', 'money', 'cash', 'финансы', 'фиат', 'платежи'],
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
            '₮': ['тугрик', 'tugrik', 'mnt', 'монгольский тугрик', 'тезер', 'tether', 'usdt', 'валюта', 'деньги', 'банкноты'],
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
        related: {
            '⬡': ['шестиугольник', 'hexagon', 'гексагон', 'шестигранник'],
            '⬢': ['шестиугольник', 'hexagon', 'гексагон', 'шестигранник'],
            '⬣': ['шестиугольник', 'hexagon', 'гексагон', 'шестигранник'],
            '⬤': ['круг', 'circle', 'окружность', 'диск'],
        }
    },
    'music': {
        synonyms: ['музыка', 'музыкальный', 'music', 'музыкальные', 'ноты', 'notes', 'музыкальные знаки'],
        related: {
            '𝄞': ['скрипичный ключ', 'treble clef', 'ключ соль', 'g clef'],
            '𝄢': ['басовый ключ', 'bass clef', 'ключ фа', 'f clef'],
            '𝄡': ['альтовый ключ', 'alto clef', 'ключ до', 'c clef'],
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
            '𝄋': ['сегно', 'segno', 'знак повторения'],
            '𝄌': ['кода', 'coda', 'кодовый знак'],
        }
    },
    'religion': {
        synonyms: ['религия', 'религиозный', 'religion', 'вера', 'faith', 'верование', 'культ'],
        related: {
            '✝': ['крест', 'cross', 'христианский крест', 'латинский крест'],
            '☦': ['православный крест', 'orthodox cross', 'византийский крест'],
            '☪': ['полумесяц', 'crescent', 'ислам', 'мусульманство'],
            '☸': ['колесо дхармы', 'dharma wheel', 'буддизм', 'будда'],
            '☯': ['инь-ян', 'yin-yang', 'даосизм', 'дао'],
            '☮': ['пацифик', 'peace', 'мир', 'пацифизм'],
            '☨': ['крест лотарингии', 'lorraine cross', 'двойной крест'],
            '☩': ['иерусалимский крест', 'jerusalem cross', 'крестоносцы'],
            '☫': ['эмблема Ирана', 'iran'],
            '☬': ['кханда', 'khanda', 'сикхизм', 'сикхи'],
            '☭': ['серп и молот', 'hammer and sickle', 'коммунизм'],
            '☮': ['пацифик', 'peace', 'мир', 'пацифизм'],
            '☪': ['полумесяц', 'crescent', 'ислам', 'мусульманство'],
            '☸': ['колесо дхармы', 'dharma wheel', 'буддизм', 'будда'],
            '☯': ['инь-ян', 'yin-yang', 'даосизм', 'дао'],
            '☨': ['крест лотарингии', 'lorraine cross', 'двойной крест'],
            '☩': ['иерусалимский крест', 'jerusalem cross', 'крестоносцы'],
            '☫': ['эмблема Ирана', 'iran'],
            '☬': ['кханда', 'khanda', 'сикхизм', 'сикхи'],
            '☭': ['серп и молот', 'hammer and sickle', 'коммунизм']
        }
    },
    'weather': {
        synonyms: ['погода', 'weather', 'метео', 'метеорология', 'климат', 'climate'],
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
        related: {
            '@': ['собака', 'at', 'коммерческое at', 'email'],
            '#': ['решетка', 'хэштег', 'hash', 'hashtag', 'sharp'],
            '&': ['амперсанд', 'и', 'ampersand', 'and'],
            '%': ['процент', 'percent', 'percentage'],
            '*': ['звездочка', 'asterisk', 'star'],
            '~': ['тильда', 'tilde', 'волна'],
            '|': ['вертикальная черта', 'pipe', 'vertical bar'],
            '\\': ['обратный слеш', 'backslash', 'обратная косая'],
            '/': ['слеш', 'slash', 'косая черта'],
            '^': ['крышка', 'caret', 'циркумфлекс'],
            '_': ['подчеркивание', 'underscore', 'нижнее подчеркивание']
        }
    },
    'letters': {
        synonyms: ['буквы', 'цифры', 'letters', 'numbers', 'алфавит', 'alphabet', 'числа', 'digits', 'математические буквы', 'дроби', 'римские цифры', 'специальные буквы', 'roman numerals', 'roman numbers', 'fractions', 'vulgar fractions', 'части числа'],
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

// The browser can identify a platform, but not the user's active input source.
// One short badge, with layout-specific alternatives in its native tooltip.
function keyboardHint(symbol, platform, touchPoints) {
    if (typeof symbolKeys === 'undefined') return null;
    const { shift, mac, russian, alt } = symbolKeys;
    const apple = /^Mac/i.test(platform) && !(touchPoints > 1);
    const windows = /^Win/i.test(platform);
    if (!apple && !windows) return null;
    const key = shift[symbol];
    const abc = mac[symbol] || (key && '⇧' + key);
    const ru = russian[symbol];
    const win = symbol === '₽' ? 'AltGr+8' : symbol === '№' ? 'Shift+3'
        : key ? 'Shift+' + key : alt[symbol] ? 'Alt+' + alt[symbol] : '';
    const label = apple ? abc || (ru && 'RU ' + ru)
        : win && (['₽', '№'].includes(symbol) ? 'RU ' + win : win);
    const descriptions = [];
    const spell = keys => keys.replace('⌥', 'Option + ').replace('⇧', 'Shift + ').replace('Space', 'Пробел');
    if (abc) descriptions.push('Mac · ABC / US — ' + spell(abc));
    if (ru && ru !== abc) descriptions.push('Mac · Русская — ' + spell(ru));
    if (symbol === '₽') descriptions.push('Mac · Русская — ПК — Option + 8');
    if (alt[symbol]) descriptions.push('Windows · Alt + ' + alt[symbol] + ' на цифровом блоке с Num Lock');
    else if (symbol === '₽') descriptions.push('Windows · Русская — правый Alt + 8 в верхнем ряду');
    else if (symbol === '№') descriptions.push('Windows · Русская — Shift + 3');
    else if (key) descriptions.push('Windows · US — Shift + ' + key);
    // Word converts hexadecimal text. This is intentionally not a global Windows shortcut.
    if (windows && !win && symbol.length === 1 && symbol.codePointAt(0) > 127) {
        const hex = symbol.codePointAt(0).toString(16).toUpperCase().padStart(4, '0');
        descriptions.unshift('В Word для Windows наберите ' + hex + ', затем нажмите Alt + X');
    }
    if (!label && !descriptions.length) return null;
    return { label, description: descriptions.join('\n') };
}

// The default catalogue retains its editorial order. Search ranks individual signs
// before categories, uses a fixed local index and never sends the query offsite.
function createSymbolSearch(items) {
    const normalize = value => value.normalize('NFC').toLowerCase().replace(/ё/g, 'е').trim();
    const glyph = value => value.replace(/[\uFE0E\uFE0F]/g, '');
    const byGlyph = new Set(items.map(item => glyph(item.symbol)));
    const aliases = {
        '→': ['right arrow', 'arrow right', 'стрелочка направо', 'вправо', 'направо'],
        '←': ['left arrow', 'arrow left', 'влево', 'налево'],
        '↑': ['up arrow', 'arrow up', 'вверх'], '↓': ['down arrow', 'arrow down', 'вниз'],
        '↔': ['в обе стороны', 'туда обратно', 'left right arrow'],
        '✓': ['check mark', 'checkmark', 'tick', 'ок', 'галка', 'галочка', 'отметка'],
        '✔': ['жирная галочка', 'check mark', 'checkmark', 'tick', 'галка'],
        '✗': ['крестик', 'отмена', 'cross', 'cancel'], '✕': ['закрыть', 'close', 'крестик'],
        '⌘': ['command', 'cmd', 'команда', 'мак'], '⌥': ['option', 'alt', 'альт'],
        '⌃': ['control', 'ctrl', 'контрол'], '⇧': ['shift', 'шифт'],
        '↩': ['возврат', 'return'], '⌫': ['backspace', 'стереть'], '⎋': ['esc', 'escape'],
        '«': ['кавычки ёлочки', 'ёлочки', 'французские кавычки', 'guillemets'],
        '»': ['кавычки ёлочки', 'ёлочки', 'французские кавычки', 'guillemets'],
        '„': ['кавычки лапки', 'немецкие кавычки'], '“': ['кавычки лапки', 'немецкие кавычки', 'английские кавычки'],
        '”': ['английские кавычки', 'двойные кавычки'], '—': ['эм дэш', 'длинное тире', 'em dash', 'тире'],
        '–': ['эн дэш', 'короткое тире', 'en dash', 'тире', 'диапазон'], '‑': ['неразрывный дефис'],
        '₽': ['руб', 'рубля', 'рублей', 'рубли', 'рф', 'rub', 'rouble'],
        '₿': ['биткойн'], '№': ['номер', 'номера', 'numero', 'no'],
        '±': ['плюс минус', 'plus minus'], 'π': ['пи', 'pi'], '−': ['минус', 'minus'],
        '♥': ['heart', 'сердце', 'сердечко', 'любовь'], '♡': ['heart', 'сердце', 'сердечко'],
        '❤': ['heart', 'сердце', 'сердечко', 'любовь', 'love'],
        '●': ['circle', 'круг', 'кружок'], '○': ['circle', 'круг', 'кружок', 'окружность'],
        '□': ['square', 'квадрат', 'квадратик'], '■': ['square', 'квадрат', 'квадратик'],
        '☆': ['star', 'звезда', 'звёздочка'], '★': ['star', 'звезда', 'звёздочка'],
        '©': ['копирайт', 'авторские права', 'copyright'], '\u00a0': ['nbsp', 'неразрывный пробел'],
        '×': ['умножить', 'умножение', 'размеры', 'multiply', 'times'], '°': ['градус', 'градусы', 'degree']
    };
    const shortcuts = new Map(Object.entries({
        '->':'→', '<-':'←', '<->':'↔', '=>':'⇒', '==>':'⇒', '<=>':'⇔', '!=':'≠', '=/=':'≠',
        '>=':'≥', '<=':'≤', '~=':'≈', '...':'…', '---':'—', '--':'–', '+/-':'±', '+-':'±',
        '(c)':'©', '(с)':'©', '(r)':'®', '(tm)':'™', '<3':'❤', '<<':'«', '>>':'»'
    }));
    // Exact abbreviations and ASCII fractions should not turn into separate words.
    for (const [label, sign] of Object.entries({
        rub:'₽', rur:'₽', usd:'$', eur:'€', gbp:'£', jpy:'¥', cny:'¥', kzt:'₸', uah:'₴',
        inr:'₹', ils:'₪', btc:'₿', eth:'Ξ', ltc:'Ł', 'м²':'²', 'м³':'³', 'градус цельсия':'℃'
    })) shortcuts.set(label, sign);
    for (const item of items) {
        const fraction = item.symbol.normalize('NFKC').replace('⁄', '/');
        if (/^\d+\/\d+$/.test(fraction)) shortcuts.set(fraction, item.symbol);
        for (const word of item.aliases || []) {
            if (/^[\^_]\d$/.test(word)) shortcuts.set(word, item.symbol);
        }
    }
    if (typeof symbolKeys !== 'undefined') {
        for (const [sign, keys] of Object.entries(symbolKeys.mac)) {
            shortcuts.set(normalize(keys), sign);
            shortcuts.set(normalize(keys.replace('⌥', 'option+').replace('⇧', 'shift+')), sign);
        }
        for (const [sign, keys] of Object.entries(symbolKeys.alt)) shortcuts.set('alt+' + keys, sign);
        for (const [sign, key] of Object.entries(symbolKeys.shift)) shortcuts.set('shift+' + key, sign);
        shortcuts.set('altgr+8', '₽');
    }
    const tokenize = text => text.match(/[\p{L}\p{N}]+/gu) || [];
    const lexicon = new Set();
    const index = items.map(item => {
        const key = glyph(item.symbol);
        const vocabulary = extendedSynonyms[item.category];
        const extra = typeof symbolKeywords !== 'undefined' ? symbolKeywords[item.code] : null;
        const name = normalize(item.name);
        const direct = (aliases[key] || []).map(normalize);
        const other = [...(item.aliases || []), ...(vocabulary?.related?.[item.symbol] || []),
            ...(extra || [])].filter(Boolean).map(normalize);
        const words = new Set([name, ...direct, ...other].flatMap(tokenize));
        words.forEach(word => lexicon.add(word));
        const categoryNames = [categories[item.category].name, ...(vocabulary?.synonyms || [])].map(normalize);
        return { item, key, name, direct, other, words, categoryNames };
    });
    const english = "qwertyuiop[]asdfghjkl;'zxcvbnm,." + String.fromCharCode(96);
    const russian = 'йцукенгшщзхъфывапролджэячсмитьбюё';
    function swapLayout(text) {
        const [from, to] = /[а-яё]/i.test(text) ? [russian, english] : [english, russian];
        return Array.from(text, ch => to[from.indexOf(ch)] || ch).join('');
    }

    // Treat only unambiguous forms as codes. Ordinary words like "face" stay words.
    function resolveCode(text) {
        let match = /^(?:u\+|0x|\\u\{?|\\)([\da-f]{1,6})\}?$/i.exec(text);
        if (!match && /^(?=.*\d)[\da-f]{4,6}$/i.test(text)) match = [text, text];
        if (!match) match = /^&#x([\da-f]{1,6});?$/i.exec(text);
        const decimal = /^&#(\d{1,7});?$/.exec(text);
        if (match || decimal) {
            const point = decimal ? Number(decimal[1]) : parseInt(match[1], 16);
            return point <= 0x10ffff ? String.fromCodePoint(point) : null;
        }
        if (/^&[a-z][a-z0-9]{1,38};$/i.test(text)) {
            // Only a single alphanumeric entity can reach the native HTML decoder.
            const decoder = document.createElement('textarea');
            decoder.innerHTML = text;
            return decoder.value === text ? null : decoder.value;
        }
        return null;
    }

    function oneEdit(a, b) {
        if (Math.abs(a.length - b.length) > 1) return false;
        if (a.length > b.length) return oneEdit(b, a);
        let i = 0;
        while (i < a.length && a[i] === b[i]) i++;
        if (a.length !== b.length) return a.slice(i) === b.slice(i + 1);
        return a.slice(i + 1) === b.slice(i + 1) ||
            (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
    }

    function findWords(text, fuzzy = false) {
        const all = tokenize(text);
        const tokens = all.length > 1 ? all.filter(w => !['знак', 'символ', 'symbol', 'sign'].includes(w)) : all;
        const terms = tokens.map(word => {
            const prefix = word.length >= 2 && !lexicon.has(word);
            const fixes = new Set();
            if (fuzzy && word.length >= 5 && word.length <= 32) {
                for (const candidate of lexicon) if (oneEdit(word, candidate)) fixes.add(candidate);
            }
            return { word, prefix, fixes };
        });
        const results = [];
        for (const { item, name, direct, other, words, categoryNames } of index) {
            let score = 0;
            if (name === text) score = 1200;
            else if (direct.includes(text)) score = 1100;
            else if (other.includes(text)) score = 950;
            else if (categoryNames.includes(text)) score = 300;
            else if (terms.length && terms.length <= 12) {
                let hits = 0, penalty = 0;
                for (const {word, prefix, fixes} of terms) {
                    if (words.has(word)) hits++;
                    else if (prefix && Array.from(words).some(w => w.startsWith(word))) { hits++; penalty += 50; }
                    else if (terms.length > 1 && categoryNames.includes(word)) { hits++; penalty += 90; }
                    else if (fixes.size && Array.from(fixes).some(w => words.has(w))) { hits++; penalty += 150; }
                    else break;
                }
                if (hits === terms.length) score = Math.max(50, 750 - penalty + (name.includes(text) ? 60 : 0));
            }
            if (score) results.push({item, score: score + item.popularity / 10});
        }
        return results;
    }

    return function search(raw) {
        // Check a pasted non-breaking/thin space before trimming the search box.
        const text = byGlyph.has(raw) ? raw : raw.trim();
        if (text.length > 128) return [];
        if (!text) return null;
        const term = normalize(text);
        const literal = glyph(text);
        const code = resolveCode(text.replace(/\s+U\+FE0[EF]$/i, ''));
        const combo = term.replace(/\s*\+\s*/g, '+');
        const direct = shortcuts.get(combo) || code || literal;
        if (code && !byGlyph.has(code)) return [];
        const targets = new Set(byGlyph.has(direct) ? [direct] : Array.from(literal.replace(/\s/gu, '')));
        if (targets.size && Array.from(targets).every(ch => byGlyph.has(ch)) &&
            (byGlyph.has(direct) || !/[\p{L}\p{N}]/u.test(literal))) {
            const order = Array.from(targets);
            return index.filter(row => targets.has(row.key)).map(row => ({
                item: row.item, score: 2000 - order.indexOf(row.key)
            })).sort((a, b) => b.score - a.score);
        }
        if (!term || /^(?:u\+|0x|&#|\\u)/i.test(term)) return [];
        if (term === 'тире' || term === 'dash') {
            return ['—', '–', '‒', '⁓'].map(key => index.find(row => row.key === key)).filter(Boolean);
        }
        let results = findWords(term);
        if (!results.length && term.length >= 3) {
            const switched = normalize(swapLayout(term));
            if (switched !== term) results = findWords(switched);
        }
        if (!results.length && term.length >= 5) results = findWords(term, true);
        return results.sort((a,b) => b.score - a.score);
    };
}

if (typeof symbolsData !== 'undefined' && symbolsData.length) {
    initCatalog(symbolsData);
}

function initCatalog(items) {
    const container = document.getElementById('symbols-container');
    const chips = document.querySelector('.category-chips');
    const search = document.getElementById('search-input');
    const clearSearch = document.querySelector('.clear-search-button');
    const empty = document.querySelector('.empty-message');
    const notice = document.querySelector('.storage-notice');
    const toast = document.querySelector('.copy-notification');
    const panel = document.querySelector('.copied-symbols-container');
    const copied = panel.querySelector('input');
    const manual = document.querySelector('.manual-copy');
    const manualText = manual.querySelector('input');
    let activeCategory = 'all';
    let toastTimer;
    let lastCopyButton;

    // A code shares one favorite state, but its label depends on the selected category.
    const byCode = new Map();
    for (const item of items) {
        if (!byCode.has(item.code)) byCode.set(item.code, []);
        byCode.get(item.code).push(item);
    }
    function loadList(key) {
        try {
            const saved = JSON.parse(localStorage.getItem(key) || '[]');
            if (!Array.isArray(saved)) throw new TypeError();
            const restored = new Map();
            for (const entry of saved) {
                const variants = byCode.get(entry?.code);
                if (!variants || restored.has(entry.code)) continue;
                // Older entries may have no category or contain an outdated glyph.
                const item = variants.find(row => row.category === entry.category)
                    || variants.find(row => row.name === entry.name)
                    || variants[0];
                restored.set(item.code, item);
            }
            return restored;
        } catch {
            notice.textContent = 'Не удалось прочитать сохранённые символы. Поиск и копирование доступны.';
            notice.hidden = false;
            return new Map();
        }
    }

    function saveList(key, entries) {
        try {
            localStorage.setItem(key, JSON.stringify(Array.from(entries)));
        } catch {
            notice.textContent = 'Хранилище недоступно. Новые изменения сохранятся только до перезагрузки страницы.';
            notice.hidden = false;
        }
    }

    const favorites = loadList('symbolFavorites');
    let history = Array.from(loadList('symbolHistory').values()).slice(0, 10);
    const copiedSymbols = [];
    const cardItems = new WeakMap();
    const groups = new Map();
    const normalize = value => value.toLowerCase().replace(/ё/g, 'е');

    function setHeart(button, active) {
        button.classList.toggle('active', active);
        button.setAttribute('aria-pressed', String(active));
    }

    const platform = navigator.userAgentData?.platform || navigator.platform;
    function createCard(item) {
        const hint = keyboardHint(item.symbol, platform, navigator.maxTouchPoints);
        const card = document.createElement('div');
        card.className = 'symbol-card';
        card.dataset.code = item.code;
        cardItems.set(card, item);
        const copy = document.createElement('button');
        copy.type = 'button';
        copy.className = 'symbol-copy';
        for (const [className, value] of [
            ['symbol', item.preview || item.symbol], ['symbol-name', item.name],
            ['symbol-code', item.code], ['shortcut-badge', hint?.label]
        ]) {
            if (!value) continue;
            const span = document.createElement('span');
            span.className = className;
            span.textContent = value;
            if (copy.childElementCount) copy.append(' ');
            copy.appendChild(span);
        }
        copy.setAttribute('aria-label', 'Скопировать ' + copy.textContent);
        if (hint) {
            copy.title = hint.description;
            copy.setAttribute('aria-description', hint.description);
        }
        const heart = document.createElement('button');
        heart.type = 'button';
        heart.className = 'favorite-button';
        heart.setAttribute('aria-label', 'В избранном — ' + item.name);
        heart.innerHTML = '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>';
        setHeart(heart, favorites.has(item.code));
        card.append(copy, heart);
        return card;
    }

    function makeGroup(title) {
        const section = document.createElement('section');
        section.className = 'symbols-group';
        const heading = document.createElement('h2');
        heading.className = 'group-header';
        heading.textContent = title;
        const grid = document.createElement('div');
        grid.className = 'symbols-grid';
        section.append(heading, grid);
        return { section, grid, entries: [], cards: new Map() };
    }

    const savedGroup = makeGroup('Избранное');
    const content = document.createDocumentFragment();
    content.appendChild(savedGroup.section);
    for (const [key, category] of Object.entries(categories)) {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'category-chip';
        chip.dataset.category = key;
        chip.innerHTML = '<span class="chip-icon" aria-hidden="true">' + category.icon +
            '</span><span class="chip-text">' + category.name + '</span>';
        chips.appendChild(chip);
        if (key === 'all') continue;
        const group = makeGroup(category.name);
        groups.set(key, group);
        content.appendChild(group.section);
    }
    for (const item of items) {
        const group = groups.get(item.category);
        const card = createCard(item);
        group.entries.push({ item, card });
        group.cards.set(item, card);
        group.grid.appendChild(card);
    }
    container.replaceChildren(content);
    savedGroup.grid.append(...Array.from(favorites.values(), createCard));

    function updateSavedVisibility() {
        savedGroup.section.hidden = !favorites.size || activeCategory !== 'all' || searching;
    }

    // Keep the first render independent from the full multilingual search index.
    let searchIndex;
    function lookup(value) {
        if (!value) return null;
        if (!searchIndex) searchIndex = createSymbolSearch(items);
        return searchIndex(value);
    }
    const status = document.querySelector('.search-status');
    let firstMatch;
    let searching = false;
    let visibleMatches = 0;
    function filter() {
        const input = search.value;
        const request = normalize(input.trim());
        const fromHistory = ['недавние', 'недавно скопированные', 'history', 'recent'].includes(request);
        const fromFavorites = ['избранное', 'избранные', 'favorites', 'favourites'].includes(request);
        const saved = fromHistory ? history : fromFavorites ? Array.from(favorites.values()) : null;
        const results = saved ? saved.map(item => ({item})) : lookup(input);
        searching = results !== null;
        clearSearch.classList.toggle('visible', !!input);
        updateSavedVisibility();
        const matches = new Set(), ordered = new Map(), unique = new Set();
        if (searching) {
            for (const {item} of results) {
                if (activeCategory !== 'all' && item.category !== activeCategory) continue;
                if (unique.has(item.code)) continue;
                unique.add(item.code);
                matches.add(item);
                const group = groups.get(item.category);
                if (!ordered.has(group)) ordered.set(group, []);
                ordered.get(group).push(group.cards.get(item));
            }
        }
        // Keep category headings and keyboard order aligned with the visible ranking.
        const ranked = searching ? Array.from(ordered.keys()) : Array.from(groups.values());
        for (const [category, group] of groups) {
            const applies = activeCategory === 'all' || category === activeCategory;
            const visible = searching ? ordered.has(group) : applies;
            group.section.hidden = !visible;
            if (!visible) continue;
            const selected = ordered.get(group);
            if (selected) {
                for (const {item, card} of group.entries) {
                    const hidden = !matches.has(item);
                    if (card.hidden !== hidden) card.hidden = hidden;
                }
                // A new top result must also be the first focusable control.
                group.grid.prepend(...selected);
                group.sorted = true;
            } else if (group.sorted) {
                for (const {card} of group.entries) card.hidden = false;
                group.grid.replaceChildren(...group.entries.map(entry => entry.card));
                group.sorted = false;
            }
        }
        let previous = savedGroup.section;
        for (const group of ranked) {
            if (previous.nextElementSibling !== group.section) previous.after(group.section);
            previous = group.section;
        }
        firstMatch = container.querySelector('.symbols-group:not([hidden]) .symbol-card:not([hidden]) .symbol-copy');
        visibleMatches = matches.size;
        empty.hidden = !!firstMatch;
        if (!empty.hidden) {
            empty.textContent = results?.length && activeCategory !== 'all'
                ? 'В этой категории совпадений нет. Выберите «Все», чтобы увидеть найденные символы.'
                : fromFavorites ? 'В избранном пока нет символов. Нажмите на сердечко в карточке.'
                : fromHistory ? 'Здесь появятся последние скопированные символы.'
                : 'Ничего не найдено. Попробуйте другое название, сам знак или код Unicode.';
        }
        if (status) status.textContent = searching && visibleMatches ? 'Найдено символов — ' + visibleMatches : '';
    }

    function selectCategory(category) {
        activeCategory = category;
        for (const chip of chips.querySelectorAll('button')) {
            const active = chip.dataset.category === category;
            chip.classList.toggle('active', active);
            chip.setAttribute('aria-pressed', String(active));
        }
        filter();
    }

    chips.addEventListener('click', event => {
        const chip = event.target.closest('button');
        if (chip) selectCategory(chip.dataset.category === activeCategory ? 'all' : chip.dataset.category);
    });
    chips.addEventListener('keydown', event => {
        const buttons = Array.from(chips.querySelectorAll('button'));
        const i = buttons.indexOf(event.target);
        const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: buttons.length - 1 }[event.key];
        if (i < 0 || next === undefined) return;
        event.preventDefault();
        const chip = buttons[(next + buttons.length) % buttons.length];
        chip.focus();
        selectCategory(chip.dataset.category);
    });
    search.addEventListener('input', filter);
    function resetSearch() {
        search.value = '';
        search.focus();
        filter();
    }
    clearSearch.addEventListener('click', resetSearch);
    search.addEventListener('keydown', event => {
        if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === 'Escape' && search.value) {
            event.preventDefault();
            resetSearch();
        } else if (event.key === 'ArrowDown' && firstMatch) {
            event.preventDefault();
            firstMatch.focus();
        } else if (event.key === 'Enter' && searching && firstMatch && !event.repeat) {
            event.preventDefault();
            if (visibleMatches === 1) firstMatch.click();
            else firstMatch.focus();
        }
    });
    document.addEventListener('keydown', event => {
        if (event.isComposing || event.altKey || event.target.isContentEditable || !manual.hidden) return;
        const shortcut = (event.ctrlKey || event.metaKey) && event.code === 'KeyK';
        const slash = event.key === '/' && !event.ctrlKey && !event.metaKey && !event.target.matches?.('input, textarea');
        if (shortcut || slash) {
            event.preventDefault();
            search.focus();
            search.select();
        }
    });

    function toggleFavorite(item, card) {
        const { code } = item;
        const adding = !favorites.has(code);
        const fromSaved = savedGroup.grid.contains(card);
        const before = card.getBoundingClientRect().top;
        const next = card.nextElementSibling || card.previousElementSibling;
        if (adding) {
            favorites.set(code, item);
            savedGroup.grid.appendChild(createCard(item));
        } else {
            favorites.delete(code);
            savedGroup.grid.querySelector('[data-code="' + code + '"]').remove();
        }
        saveList('symbolFavorites', favorites.values());
        updateSavedVisibility();
        for (const button of container.querySelectorAll('[data-code="' + code + '"] .favorite-button')) {
            setHeart(button, adding);
        }
        if (!adding && ['избранное', 'избранные', 'favorites', 'favourites'].includes(normalize(search.value.trim()))) {
            filter();
            (firstMatch || search).focus();
        } else if (fromSaved) {
            (next?.querySelector('.favorite-button') || search).focus();
        } else {
            // Inserting a row above the viewport must not move the clicked card.
            const shift = card.getBoundingClientRect().top - before;
            if (shift) window.scrollBy(0, shift);
        }
    }

    function notify(message) {
        clearTimeout(toastTimer);
        toast.textContent = message;
        toast.classList.add('show');
        toastTimer = setTimeout(() => {
            toast.classList.remove('show');
            toast.textContent = '';
        }, 2000);
    }

    function dismissManual() {
        manual.hidden = true;
        lastCopyButton?.focus();
    }
    manual.querySelector('button').addEventListener('click', dismissManual);
    manual.addEventListener('keydown', event => {
        if (event.key === 'Escape') dismissManual();
    });

    async function copyText(text, button, item) {
        if (!text) return;
        manual.hidden = true;
        clearTimeout(toastTimer);
        toast.classList.remove('show');
        toast.textContent = '';
        try {
            await navigator.clipboard.writeText(text);
        } catch {
            // No clipboard API, an insecure context, or permission denied.
            lastCopyButton = button;
            manualText.value = text;
            manual.hidden = false;
            manualText.focus();
            manualText.select();
            return;
        }
        if (item) {
            if (copiedSymbols[copiedSymbols.length - 1] !== text) {
                copiedSymbols.push(text);
                // Explicit spaces and combining marks must survive “copy all” unchanged.
                copied.value = copiedSymbols.map((sign, i) => {
                    const adjacentSpace = /[\s\u200b\u00ad]/u.test(sign + copiedSymbols[i - 1]);
                    return i && !adjacentSpace && !/^\p{M}/u.test(sign) ? ' ' + sign : sign;
                }).join('');
                copied.scrollLeft = copied.scrollWidth;
            }
            history = [item, ...history.filter(entry => entry.code !== item.code)].slice(0, 10);
            saveList('symbolHistory', history);
            panel.hidden = false;
            panel.classList.add('visible');
        }
        notify(item?.preview ? 'Скопировано · ' + item.name + ' (' + item.code + ')'
            : item ? 'Символ скопирован' : 'Все символы скопированы');
    }

    container.addEventListener('click', event => {
        const button = event.target.closest('button');
        const card = button?.closest('.symbol-card');
        if (!card) return;
        const item = cardItems.get(card);
        if (button.classList.contains('favorite-button')) toggleFavorite(item, card);
        else copyText(item.symbol, button, item);
    });
    container.addEventListener('keydown', event => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        if (event.key === 'Escape') {
            event.preventDefault();
            search.focus();
            return;
        }
        if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
        const card = event.target.closest('.symbol-card');
        if (!card) return;
        const grid = card.parentElement;
        const cards = Array.from(grid.querySelectorAll('.symbol-card:not([hidden])'));
        const columns = getComputedStyle(grid).gridTemplateColumns.split(/\s+/).length;
        const offset = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns };
        const next = event.key === 'Home' ? cards[0] : event.key === 'End' ? cards.at(-1)
            : cards[cards.indexOf(card) + offset[event.key]];
        if (!next) return;
        event.preventDefault();
        next.querySelector('.symbol-copy').focus();
    });
    panel.querySelector('.copy-all-button').addEventListener('click', event => {
        copyText(copied.value, event.currentTarget);
    });
    panel.querySelector('.clear-symbols-button').addEventListener('click', () => {
        copiedSymbols.length = 0;
        copied.value = '';
        panel.classList.remove('visible');
        panel.hidden = true;
        notify('Символы очищены');
    });
    selectCategory('all');
    // The local CLDR dictionary enhances the base catalogue without delaying it.
    // Re-run a query typed during loading, including on slow connections.
    if (typeof symbolKeywords === 'undefined') {
        document.getElementById('symbol-keywords')?.addEventListener('load', () => {
            searchIndex = null;
            if (search.value) filter();
        }, { once: true });
    }
}
