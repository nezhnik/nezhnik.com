// Если хранилище недоступно, игра продолжает работать в текущей вкладке.
const gameStorage = {
    fallback: new Map(),
    get(key) {
        if (this.fallback.has(key)) return this.fallback.get(key);
        try {
            return localStorage.getItem(key);
        } catch {
            this.warn();
            return null;
        }
    },
    set(key, value) {
        try {
            localStorage.setItem(key, String(value));
            this.fallback.delete(key);
            return true;
        } catch {
            this.fallback.set(key, String(value));
            this.warn();
            return false;
        }
    },
    warn() {
        document.getElementById('storageNotice').classList.remove('hidden');
    },
    score(difficulty) {
        const score = Number(this.get('bestScore_' + difficulty));
        return Number.isSafeInteger(score) && score > 0 ? score : 0;
    }
};

class ColorDifferenceGame {
    constructor() {
        this.gridSize = 5;
        this.score = 0;
        this.timeLeft = 30;
        this.isGameRunning = false;
        this.timerInterval = null;
        this.differentColorIndex = null;
        this.prevDifferentColorIndex = null; // Для контроля повторов
        this.difficulty = gameStorage.get('savedDifficulty') || 'easy';
        this.timerEnabled = true;
        this.bestScoreElement = document.getElementById('bestScore');
        // Для постепенного усложнения:
        this.currentColorDiff = 20;
        this.minColorDiff = 13;
        this.correctStreak = 0;
        this.funnyModeCheckbox = document.getElementById('funnyMode');
        this.funnyModeEnabled = false;
        this.impossibleUnlocked = gameStorage.get('impossibleUnlocked') === 'true';
        if (!['easy', 'medium', 'hard', 'impossible'].includes(this.difficulty) ||
            (this.difficulty === 'impossible' && !this.impossibleUnlocked)) {
            this.difficulty = 'easy';
        }
        this.prevEmojiPairIndex = null;

        // DOM элементы
        this.mainScreen = document.getElementById('mainScreen');
        this.gameScreen = document.getElementById('gameScreen');
        this.settingsScreen = document.getElementById('settingsScreen');
        this.grid = document.getElementById('grid');
        this.scoreElement = document.getElementById('score');
        this.timerElement = document.getElementById('timer');
        this.backButton = document.getElementById('backButton');
        this.settingsButton = document.getElementById('settingsButton');
        this.settingsSaveButton = document.getElementById('settingsSaveButton');
        this.settingsEasy = document.getElementById('settingsEasy');
        this.settingsMedium = document.getElementById('settingsMedium');
        this.settingsHard = document.getElementById('settingsHard');
        this.settingsImpossible = document.getElementById('settingsImpossible');
        this.disableTimerCheckbox = document.getElementById('disableTimer');
        this.playButton = document.getElementById('playButton');
        this.playerNameInput = document.getElementById('playerName');
        this.saveResultButton = document.getElementById('saveResultButton');
        this.playerNameError = document.getElementById('playerNameError');
        this.resultModal = document.getElementById('saveResultModal');
        this.skipSaveButton = document.getElementById('skipSaveButton');
        this.practiceButton = document.getElementById('cheatOkButton');
        this.settingsHeaderBackBtn = document.getElementById('settingsHeaderBackBtn');
        this.settingsHeaderBackBtn.addEventListener('click', () => this.showMainScreen(this.settingsButton));
        this.backButton.addEventListener('click', () => this.endGame());
        this.settingsButton.addEventListener('click', () => this.showSettingsScreen());
        this.settingsSaveButton.addEventListener('click', () => this.saveSettings());
        this.playButton.addEventListener('click', () => this.startGame());
        this.grid.addEventListener('keydown', event => this.moveInGrid(event));
        this.playerNameInput.addEventListener('input', () => this.checkPlayerNameValidity());
        this.playerNameInput.addEventListener('keydown', event => {
            if (event.key === 'Enter' && !event.isComposing) this.handleSaveResult();
        });
        this.saveResultButton.addEventListener('click', () => this.handleSaveResult());
        for (const button of [this.skipSaveButton, this.practiceButton, document.getElementById('closeSaveResultModal')]) {
            button.addEventListener('click', () => this.closeResult());
        }
        this.resultModal.addEventListener('cancel', event => {
            event.preventDefault();
            this.closeResult();
        });

        // Показываем главный экран при инициализации
        this.showMainScreen();
        this.updateBestScoreUI();

        // Инициализация состояния невозможного уровня
        this.updateImpossibleRadio();
        
        // --- Таблица лидеров ---
        const leaderboardButton = document.getElementById('leaderboardButton');
        const leaderboardScreen = document.getElementById('leaderboardScreen');
        const leaderboardTabs = document.getElementById('leaderboardTabs');
        const leaderboardTableBody = document.getElementById('leaderboardTableBody');
        let currentLeaderboardDiff = 'easy';
        let leaderboardData = null;
        let requestId = 0;

        function renderLeaderboardTable(data) {
            leaderboardTableBody.innerHTML = '';
            if (!data.length) {
                leaderboardTableBody.innerHTML = '<tr><td colspan="4">Нет данных</td></tr>';
                return;
            }
            data.forEach((row, idx) => {
                const tr = document.createElement('tr');
                // Добавляем эмодзи для первых трёх мест
                let place = '';
                if (idx === 0) place = '1 🥇';
                else if (idx === 1) place = '2 🥈';
                else if (idx === 2) place = '3 🥉';
                else place = (idx + 1).toString();
                for (const value of [place, row.name, row.score, formatDateRu(row.date)]) {
                    const cell = document.createElement('td');
                    cell.textContent = String(value ?? '');
                    tr.appendChild(cell);
                }
                leaderboardTableBody.appendChild(tr);
            });
        }

        function selectLeaderboard(diff) {
            currentLeaderboardDiff = diff;
            for (const tab of leaderboardTabs.querySelectorAll('.leaderboard-tab')) {
                const active = tab.dataset.diff === diff;
                tab.classList.toggle('active', active);
                tab.classList.toggle('impossible-active', active && diff === 'impossible');
                tab.setAttribute('aria-pressed', String(active));
            }
            if (leaderboardData) {
                renderLeaderboardTable(leaderboardData.filter(row => row.difficulty === diff));
            }
        }

        leaderboardButton.addEventListener('click', async () => {
            const id = ++requestId;
            leaderboardScreen.classList.remove('hidden');
            this.mainScreen.classList.add('hidden');
            leaderboardData = null;
            selectLeaderboard('easy');
            document.getElementById('leaderboardHeaderBackBtn').focus();
            leaderboardTableBody.innerHTML = '<tr><td colspan="4">Загружаем результаты…</td></tr>';
            try {
                const rows = await window.firebaseFunctions.fetchLeaderboard();
                if (id !== requestId) return;
                leaderboardData = rows.filter(row => row && typeof row.name === 'string' &&
                    Number.isFinite(Number(row.score)) && typeof row.date === 'string')
                    .sort((a, b) => b.score - a.score);
                selectLeaderboard(currentLeaderboardDiff);
            } catch {
                if (id === requestId) {
                    leaderboardTableBody.innerHTML = '<tr><td colspan="4">Не удалось загрузить результаты. Откройте таблицу ещё раз.</td></tr>';
                }
            }
        });
        leaderboardTabs.addEventListener('click', event => {
            const tab = event.target.closest('.leaderboard-tab');
            if (tab) selectLeaderboard(tab.dataset.diff);
        });
        const leaveLeaderboard = () => {
            requestId++;
            leaderboardScreen.classList.add('hidden');
            this.showMainScreen(leaderboardButton);
        };
        document.getElementById('leaderboardHeaderBackBtn').addEventListener('click', leaveLeaderboard);
        document.querySelector('.leaderboard-header .screen-title').addEventListener('click', leaveLeaderboard);
        document.querySelector('.settings-header .screen-title').addEventListener('click', () => this.showMainScreen(this.settingsButton));
    }

    showMainScreen(focusTarget) {
        this.stopTimer();
        this.mainScreen.classList.add('visible');
        this.mainScreen.classList.remove('hidden');
        this.gameScreen.classList.add('hidden');
        this.gameScreen.classList.remove('visible');
        this.settingsScreen.classList.add('hidden');
        this.settingsScreen.classList.remove('visible');
        
        // Обновляем состояние кнопок при показе главного экрана
        if (this.difficulty === 'impossible') {
            this.playButton.classList.add('impossible-active');
            this.playButton.textContent = 'Играть 😈';
            this.settingsSaveButton.classList.add('impossible-active');
            this.settingsSaveButton.textContent = 'Сохранить 👾';
        } else {
            this.playButton.classList.remove('impossible-active');
            this.playButton.textContent = 'Играть 🎮';
            this.settingsSaveButton.classList.remove('impossible-active');
            this.settingsSaveButton.textContent = 'Сохранить 💾';
        }
        if (focusTarget) focusTarget.focus();
    }

    showSettingsScreen() {
        // Устанавливаем текущие значения настроек
        if (this.difficulty === 'easy') this.settingsEasy.checked = true;
        if (this.difficulty === 'medium') this.settingsMedium.checked = true;
        if (this.difficulty === 'hard') this.settingsHard.checked = true;
        if (this.difficulty === 'impossible' && this.settingsImpossible) this.settingsImpossible.checked = true;
        this.disableTimerCheckbox.checked = !this.timerEnabled;
        if (this.funnyModeCheckbox) this.funnyModeCheckbox.checked = !!this.funnyModeEnabled;
        this.mainScreen.classList.add('hidden');
        this.mainScreen.classList.remove('visible');
        this.settingsScreen.classList.add('visible');
        this.settingsScreen.classList.remove('hidden');
        this.settingsHeaderBackBtn.focus();
    }

    saveSettings() {
        if (this.settingsEasy.checked) this.difficulty = 'easy';
        if (this.settingsMedium.checked) this.difficulty = 'medium';
        if (this.settingsHard.checked) this.difficulty = 'hard';
        if (this.settingsImpossible && this.settingsImpossible.checked && !this.settingsImpossible.disabled) this.difficulty = 'impossible';
        this.timerEnabled = !this.disableTimerCheckbox.checked;
        if (this.funnyModeCheckbox) this.funnyModeEnabled = this.funnyModeCheckbox.checked;
        // Сохраняем выбранную сложность
        gameStorage.set('savedDifficulty', this.difficulty);
        this.updateBestScoreUI();
        
        this.showMainScreen(this.settingsButton);
    }

    startGame() {
        this.stopTimer();
        this.correctStreak = 0;
        // Меняем текст кнопки в зависимости от таймера
        if (this.backButton) {
            if (!this.timerEnabled) {
                this.backButton.textContent = 'Завершить 💪';
            } else {
                this.backButton.textContent = 'Сдаюсь 🏳️';
            }
        }
        // Устанавливаем параметры сложности
        if (this.difficulty === 'easy') {
            this.gridSize = 4;
            this.currentColorDiff = 20;
            this.minColorDiff = 8;
            this.timeLeft = 35;
        } else if (this.difficulty === 'medium') {
            this.gridSize = 5;
            this.currentColorDiff = 15;
            this.minColorDiff = 6;
            this.timeLeft = 35;
        } else if (this.difficulty === 'hard') {
            this.gridSize = 6;
            this.currentColorDiff = 10;
            this.minColorDiff = 4;
            this.timeLeft = 30;
        }
        else if (this.difficulty === 'impossible') {
            this.gridSize = 7;
            this.currentColorDiff = 6;
            this.minColorDiff = 2;
            this.timeLeft = 25;
        }
        this.isGameRunning = true;
        this.score = 0;
        this.updateScore();
        this.mainScreen.classList.add('hidden');
        this.mainScreen.classList.remove('visible');
        this.gameScreen.classList.add('visible');
        this.gameScreen.classList.remove('hidden');
        this.settingsScreen.classList.add('hidden');
        this.settingsScreen.classList.remove('visible');
        this.startTimer();
        this.generateNewLevel();
        this.grid.firstElementChild.focus({ preventScroll: true });
        this.updateBestScoreUI();
    }

    moveInGrid(event) {
        const size = this.gridSize;
        const index = Array.prototype.indexOf.call(this.grid.children, event.target);
        if (index < 0 || !this.isGameRunning) return;
        const directions = {
            ArrowLeft: index % size ? -1 : 0,
            ArrowRight: index % size < size - 1 ? 1 : 0,
            ArrowUp: -size,
            ArrowDown: size
        };
        if (!Object.hasOwn(directions, event.key)) return;
        event.preventDefault();
        const next = this.grid.children[index + directions[event.key]];
        if (next) {
            event.target.tabIndex = -1;
            next.tabIndex = 0;
            next.focus();
        }
    }

    generateNewLevel() {
        const funnyEmojis = [
            ['🍏','🍎'], ['🐶','🐱'], ['🌞','🌚'], ['🍋','🍌'], ['⚽','🏀'],
            ['🚗','🚕'], ['🎩','👑'], ['🦄','🐴'], ['🍪','🍩'], ['🌵','🌲'],
            ['🐸','🐢'], ['🍉','🍒'], ['🧊','🔥'], ['🐧','🦆'], ['🧀','🍞']
        ];
        const useFunny = this.funnyModeEnabled && Math.random() < 0.05;
        let base, different;
        if (useFunny) {
            let pair;
            do {
                pair = Math.floor(Math.random() * funnyEmojis.length);
            } while (pair === this.prevEmojiPairIndex);
            this.prevEmojiPairIndex = pair;
            [base, different] = funnyEmojis[pair];
        } else {
            base = this.getRandomColor();
            different = this.getDifferentColor(base);
        }
        const count = this.gridSize * this.gridSize;
        do {
            this.differentColorIndex = Math.floor(Math.random() * count);
        } while (this.prevDifferentColorIndex === this.differentColorIndex);
        this.prevDifferentColorIndex = this.differentColorIndex;

        // Сохраняем элементы при смене задания, чтобы не терять фокус.
        if (this.grid.children.length !== count) {
            this.grid.replaceChildren();
            this.grid.style.gridTemplateColumns = `repeat(${this.gridSize}, minmax(0, 1fr))`;
            for (let i = 0; i < count; i++) {
                const item = document.createElement('button');
                item.type = 'button';
                item.className = 'grid-item';
                item.tabIndex = i === 0 ? 0 : -1;
                item.setAttribute('aria-label', `Строка ${Math.floor(i / this.gridSize) + 1}, столбец ${i % this.gridSize + 1}`);
                item.addEventListener('click', () => this.handleClick(i));
                item.addEventListener('focus', () => {
                    for (const cell of this.grid.children) cell.tabIndex = cell === item ? 0 : -1;
                });
                this.grid.appendChild(item);
            }
        }
        for (let i = 0; i < count; i++) {
            const item = this.grid.children[i];
            const value = i === this.differentColorIndex ? different : base;
            item.style.backgroundColor = useFunny ? 'transparent' : value;
            item.textContent = useFunny ? value : '';
        }
    }

    getRandomColor() {
        // Hue рандомный, saturation и lightness фиксированные
        const h = Math.floor(Math.random() * 360);
        return `hsl(${h}, 70%, 50%)`;
    }

    getDifferentColor(baseColor) {
        const hsl = baseColor.match(/\d+/g);
        if (!hsl) return 'hsl(0, 70%, 60%)';
        const h = parseInt(hsl[0]);
        const s = parseInt(hsl[1]);
        const l = parseInt(hsl[2]);
        // Используем currentColorDiff для разницы цвета
        return `hsl(${h}, ${s}%, ${l + this.currentColorDiff}%)`;
    }

    handleClick(index) {
        if (!this.isGameRunning) return;

        if (index === this.differentColorIndex) {
            this.score += 10;
            this.updateScore();
            // Проверяем достижение 100 очков на тяжелом уровне
            if (this.difficulty === 'hard' && this.score >= 100) {
                this.impossibleUnlocked = true;
                gameStorage.set('impossibleUnlocked', 'true');
                this.updateImpossibleRadio();
            }
            // streak
            this.correctStreak++;
            if (this.timerEnabled && this.correctStreak > 0 && this.correctStreak % 3 === 0) {
                this.timeLeft++;
                this.timerElement.textContent = this.timeLeft;
            }
            // Постепенно уменьшаем разницу цвета, но не ниже минимума
            if (this.currentColorDiff > this.minColorDiff) {
                this.currentColorDiff--;
            }
        } else {
            this.score = Math.max(0, this.score - 5);
            this.updateScore();
            this.correctStreak = 0;
        }
        // После любого клика генерируем новую сетку
        this.generateNewLevel();
    }

    updateScore() {
        this.scoreElement.textContent = this.score;
    }

    startTimer() {
        if (!this.timerEnabled) {
            this.timerElement.textContent = '∞';
            return;
        }
        this.timerElement.textContent = this.timeLeft;
        this.timerInterval = setInterval(() => {
            this.timeLeft--;
            this.timerElement.textContent = this.timeLeft;
            if (this.timeLeft <= 0) {
                this.endGame();
            }
        }, 1000);
    }

    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }

    updateBestScoreUI() {
        const score = gameStorage.score(this.difficulty);
        if (this.bestScoreElement) {
            this.bestScoreElement.textContent = score;
            // --- Корона ---
            const parent = this.bestScoreElement.closest('.best-score');
            if (parent) {
                const crown = parent.querySelector('.best-score-crown');
                if (crown) crown.remove();
                let showCrown = false;
                if (this.difficulty === 'easy' && score >= 500) showCrown = true;
                if (this.difficulty === 'medium' && score >= 300) showCrown = true;
                if (this.difficulty === 'hard' && score >= 150) showCrown = true;
                if (this.difficulty === 'impossible' && score >= 50) showCrown = true;
                if (showCrown) {
                    const div = document.createElement('div');
                    div.className = 'best-score-crown';
                    div.innerHTML = `<img src="Crown.svg" class="crown-img" style="width:3rem;height:3rem;display:block;margin:0 auto;" alt="Корона">`;
                    parent.prepend(div);
                }
            }
        }
    }

    endGame() {
        if (!this.isGameRunning) return;
        this.isGameRunning = false;
        this.stopTimer();
        if (this.score === 0) {
            this.showMainScreen(this.playButton);
            return;
        }
        if (this.score > gameStorage.score(this.difficulty)) {
            gameStorage.set('bestScore_' + this.difficulty, this.score);
            this.updateBestScoreUI();
        }
        this.showSaveResultModal();
    }

    showSaveResultModal() {
        const practice = !this.timerEnabled || this.funnyModeEnabled;
        this.activeResult = practice ? null : { pending: false };
        document.getElementById('resultTitle').textContent = practice ? 'Спасибо за игру!' : 'Хотите сохранить результат?';
        document.getElementById('resultSubtitle').textContent = practice
            ? 'Результаты тренировки не попадают в таблицу лидеров.'
            : 'Он отобразится в таблице лидеров 🥇';
        this.resultModal.querySelector('.save-result-form').classList.toggle('hidden', practice);
        this.saveResultButton.classList.toggle('hidden', practice);
        this.skipSaveButton.classList.toggle('hidden', practice);
        this.practiceButton.classList.toggle('hidden', !practice);
        this.playerNameInput.value = '';
        this.playerNameInput.readOnly = false;
        this.playerNameError.textContent = '';
        this.saveResultButton.disabled = true;
        this.resultModal.showModal();
        (practice ? this.practiceButton : this.playerNameInput).focus();
    }

    closeResult() {
        this.activeResult = null;
        this.resultModal.close();
        this.showMainScreen(this.playButton);
    }

    updateImpossibleRadio() {
        if (!this.settingsImpossible) return;
        const impossibleLabelFlex = document.querySelector('.impossible-label-flex');
        if (this.impossibleUnlocked) {
            this.settingsImpossible.disabled = false;
            impossibleLabelFlex.classList.remove('blocked');
            impossibleLabelFlex.classList.add('unlocked');
        } else {
            this.settingsImpossible.disabled = true;
            impossibleLabelFlex.classList.remove('unlocked');
            impossibleLabelFlex.classList.add('blocked');
        }
    }

    checkPlayerNameValidity() {
        if (!this.activeResult || this.activeResult.pending) return;
        if (this.playerNameInput.value.trim().length < 3) {
            this.saveResultButton.disabled = true;
            this.playerNameError.textContent = 'Введите минимум 3 символа';
        } else {
            this.saveResultButton.disabled = false;
            this.playerNameError.textContent = '';
        }
    }

    showNotification(message) {
        const notification = document.getElementById('notification');
        if (!notification) {
            console.error('Элемент уведомления не найден');
            return;
        }
        notification.textContent = message;
        notification.classList.add('visible');
        setTimeout(() => {
            notification.classList.remove('visible');
        }, 1500);
    }

    async handleSaveResult() {
        const attempt = this.activeResult;
        if (!attempt || attempt.pending) return;
        this.checkPlayerNameValidity();
        if (this.saveResultButton.disabled) return;
        attempt.pending = true;
        this.saveResultButton.disabled = true;
        this.playerNameInput.readOnly = true;
        this.playerNameError.textContent = 'Сохраняем результат…';
        const result = {
            name: this.playerNameInput.value.trim(),
            score: this.score,
            difficulty: this.difficulty,
            date: new Date().toISOString().slice(0, 10)
        };

        // Идентификатор партии нужен только локально и в рейтинг не отправляется.
        attempt.localId ??= crypto.getRandomValues(new Uint32Array(4)).join('-');
        attempt.persisted = saveLocalResult(attempt.localId, result);
        let saved = false;
        try {
            saved = await window.firebaseFunctions.saveResult(result, attempt);
        } catch {
            // Пользователь сможет повторить отправку или закрыть окно.
        }
        // За время запроса пользователь мог уже начать другую партию.
        if (this.activeResult !== attempt) return;
        if (saved) {
            this.closeResult();
            this.showNotification('Результат сохранён');
        } else {
            attempt.pending = false;
            this.playerNameInput.readOnly = false;
            this.saveResultButton.disabled = false;
            this.playerNameError.textContent = attempt.persisted
                ? 'Результат сохранён на устройстве. Не удалось отправить в рейтинг. Попробуйте ещё раз.'
                : 'Результат сохранён только в этой вкладке. Попробуйте отправить ещё раз.';
        }
    }
}

// Скрипт находится после разметки. Игра не ждёт загрузки внешних модулей.
(() => {
    const game = new ColorDifferenceGame();

    // --- Цветной H1 с одной выделенной буквой ---
    const h1 = game.mainScreen.querySelector('h1');
    let prevColor = null;
    let prevSpecialColor = null;
    let prevIdx = null;
    let mobileAnimationInterval = null;

    function relativeLuminance(hue, saturation, lightness) {
        const l = lightness / 100;
        const a = saturation / 100 * Math.min(l, 1 - l);
        // HSL → sRGB → линейные компоненты для расчёта контраста по WCAG.
        function channel(n) {
            const k = (n + hue / 30) % 12;
            const c = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
            return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        }
        return 0.2126 * channel(0) + 0.7152 * channel(8) + 0.0722 * channel(4);
    }

    function getRandomHSL() {
        const hue = Math.floor(Math.random() * 360);
        let lightness = Math.floor(Math.random() * 30) + 40;
        // Контраст с белым ≥ 3:1 при яркости ≤ 0,30. Оставляем запас на округление RGB.
        while (relativeLuminance(hue, 80, lightness) > 0.29) lightness--;
        return [hue, 80, lightness];
    }

    function hslToString([h, s, l]) {
        return `hsl(${h}, ${s}%, ${l}%)`;
    }

    function isSimilar(a, b) {
        if (!a || !b) return false;
        return Math.abs(a[0] - b[0]) < 30; // проверяем только оттенок
    }

    function updateH1Colors() {
        if (!h1) return;
        const originalText = h1.textContent;

        // Основной цвет
        let color, colorHSL;
        do {
            colorHSL = getRandomHSL();
            color = hslToString(colorHSL);
        } while (isSimilar(colorHSL, prevColor));
        prevColor = colorHSL;

        // Особый цвет для буквы
        let specialColor, specialColorHSL;
        do {
            specialColorHSL = getRandomHSL();
            specialColor = hslToString(specialColorHSL);
        } while (isSimilar(specialColorHSL, prevSpecialColor));
        prevSpecialColor = specialColorHSL;

        // Выбираем случайную букву
        const letters = Array.from(originalText);
        const letterIndexes = letters
            .map((c, i) => /[\wА-Яа-яЁё]/.test(c) ? i : -1)
            .filter(i => i !== -1);

        let randIdx;
        do {
            randIdx = letterIndexes[Math.floor(Math.random() * letterIndexes.length)];
        } while (randIdx === prevIdx && letterIndexes.length > 1);
        prevIdx = randIdx;

        // Обновляем HTML
        h1.innerHTML = letters.map((c, i) => 
            i === randIdx ? `<span style="color:${specialColor}">${c}</span>` : c
        ).join('');
        h1.style.color = color;
    }

    if (h1) {
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
        const compact = window.matchMedia('(max-width: 991px)');
        function updateAnimation() {
            const animate = compact.matches && !reduced.matches && !document.hidden &&
                !game.mainScreen.classList.contains('hidden');
            if (animate && !mobileAnimationInterval) {
                mobileAnimationInterval = setInterval(updateH1Colors, 1500);
            } else if (!animate && mobileAnimationInterval) {
                clearInterval(mobileAnimationInterval);
                mobileAnimationInterval = null;
            }
        }
        h1.addEventListener('mouseenter', () => {
            if (!reduced.matches) updateH1Colors();
        });
        document.addEventListener('visibilitychange', updateAnimation);
        compact.addEventListener('change', updateAnimation);
        reduced.addEventListener('change', updateAnimation);
        new MutationObserver(updateAnimation).observe(game.mainScreen, { attributes: true, attributeFilter: ['class'] });
        updateAnimation();
    }

    // --- Мобильный тултип для невозможного уровня ---
    const impossibleLabel = document.querySelector('label.impossible-label-flex.blocked');
    if (impossibleLabel) {
        let tooltipTimeout = null;
        impossibleLabel.addEventListener('click', function(e) {
            if (window.innerWidth > 900 || !impossibleLabel.classList.contains('blocked')) return; // Только для планшета и мобильных
            const tooltip = impossibleLabel.querySelector('.impossible-tooltip-text');
            if (!tooltip) return;
            tooltip.style.visibility = 'visible';
            tooltip.style.opacity = '1';
            if (tooltipTimeout) clearTimeout(tooltipTimeout);
            tooltipTimeout = setTimeout(() => {
                tooltip.style.visibility = 'hidden';
                tooltip.style.opacity = '0';
            }, 1500);
            e.preventDefault();
            e.stopPropagation();
        });
    }
})();

function formatDateRu(dateStr) {
    const months = [
        'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
        'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'
    ];
    const [year, month, day] = dateStr.split('-');
    return `${Number(day)} ${months[Number(month)-1]} ${year}`;
}

function getLocalLeaderboard(raw) {
    try {
        const rows = JSON.parse(raw || '[]');
        if (Array.isArray(rows)) return rows;
    } catch {
        // Некорректная запись не должна мешать новой игре.
    }
    return [];
}

// При отказе хранилища держим в памяти только ещё не записанные партии.
const unsavedResults = new Map();
function saveLocalResult(localId, result) {
    unsavedResults.set(localId, { ...result, localId });
    try {
        // Перед повтором перечитываем таблицу, чтобы сохранить записи из других вкладок.
        const rows = getLocalLeaderboard(localStorage.getItem('leaderboard'));
        for (const [id, record] of unsavedResults) {
            const index = rows.findIndex(row => row?.localId === id);
            if (index === -1) rows.push(record);
            else rows[index] = record;
        }
        localStorage.setItem('leaderboard', JSON.stringify(rows));
        unsavedResults.clear();
        return true;
    } catch {
        gameStorage.warn();
        return false;
    }
}
