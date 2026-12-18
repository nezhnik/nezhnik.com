class ColorDifferenceGame {
    constructor() {
        this.gridSize = 5;
        this.score = 0;
        this.timeLeft = 30;
        this.isGameRunning = false;
        this.timerInterval = null;
        this.differentColorIndex = null;
        this.prevDifferentColorIndex = null; // Для контроля повторов
        this.difficulty = localStorage.getItem('savedDifficulty') || 'easy';
        this.timerEnabled = true;
        this.bestScoreElement = document.getElementById('bestScore');
        this.bestScore = Number(localStorage.getItem('bestScore')) || 0;
        // Для постепенного усложнения:
        this.currentColorDiff = 20;
        this.minColorDiff = 13;
        this.currentDifficulty = this.difficulty;
        this.correctStreak = 0;
        this.funnyModeCheckbox = document.getElementById('funnyMode');
        this.funnyModeEnabled = false;
        this.impossibleUnlocked = localStorage.getItem('impossibleUnlocked') === 'true';
        if (this.funnyModeCheckbox) {
            this.funnyModeCheckbox.addEventListener('change', () => {
                this.funnyModeEnabled = this.funnyModeCheckbox.checked;
            });
        }
        this.prevEmojiPairIndex = null;
        this.notification = document.getElementById('notification');

        // DOM элементы
        this.mainScreen = document.getElementById('mainScreen');
        this.gameScreen = document.getElementById('gameScreen');
        this.settingsScreen = document.getElementById('settingsScreen');
        this.grid = document.getElementById('grid');
        this.scoreElement = document.getElementById('score');
        this.timerElement = document.getElementById('timer');
        this.backButton = document.getElementById('backButton');
        this.settingsButton = document.getElementById('settingsButton');
        this.settingsBackButton = document.getElementById('settingsBackButton');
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
        this.settingsHeaderBackBtn = document.getElementById('settingsHeaderBackBtn');
        if (this.settingsHeaderBackBtn) {
            this.settingsHeaderBackBtn.addEventListener('click', () => this.showMainScreen());
        }
        this.leaderboardHeaderBackBtn = document.getElementById('leaderboardHeaderBackBtn');
        if (this.leaderboardHeaderBackBtn) {
            this.leaderboardHeaderBackBtn.addEventListener('click', () => {
                document.getElementById('leaderboardScreen').classList.add('hidden');
                this.mainScreen.classList.remove('hidden');
            });
        }

        // Привязка обработчиков событий
        this.backButton.addEventListener('click', () => this.endGame());
        this.settingsButton.addEventListener('click', () => {
            console.log('Клик по кнопке Настройки');
            this.showSettingsScreen();
        });
        if (this.settingsBackButton) {
            this.settingsBackButton.addEventListener('click', () => this.showMainScreen());
        }
        this.settingsSaveButton.addEventListener('click', () => this.saveSettings());
        this.playButton.addEventListener('click', () => this.startGame());
        if (this.playerNameInput && this.saveResultButton) {
            this.playerNameInput.addEventListener('input', () => this.checkPlayerNameValidity());
            this.saveResultButton.addEventListener('click', () => this.handleSaveResult());
        }

        // Показываем главный экран при инициализации
        this.showMainScreen();
        this.updateBestScoreUI();

        // Инициализация состояния невозможного уровня
        this.updateImpossibleRadio();
        
        // Обновляем состояние кнопки "Играть" в соответствии с сохраненной сложностью
        if (this.difficulty === 'impossible') {
            this.playButton.classList.add('impossible-active');
            this.playButton.textContent = 'Играть 😈';
        } else {
            this.playButton.classList.remove('impossible-active');
            this.playButton.textContent = 'Играть 🎮';
        }

        // --- Таблица лидеров ---
        const leaderboardButton = document.getElementById('leaderboardButton');
        const leaderboardScreen = document.getElementById('leaderboardScreen');
        const leaderboardBackButton = document.getElementById('leaderboardBackButton');
        const leaderboardTabs = document.getElementById('leaderboardTabs');
        const leaderboardTableBody = document.getElementById('leaderboardTableBody');
        let currentLeaderboardDiff = 'all';

        this.localLeaderboard = getLocalLeaderboard();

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

        async function updateLeaderboard() {
            fetchLeaderboardFromFirebase(function(data) {
                let filtered = data;
                if (currentLeaderboardDiff !== 'all') {
                    filtered = data.filter(row => row.difficulty === currentLeaderboardDiff);
                }
                filtered = filtered.sort((a, b) => b.score - a.score);
                renderLeaderboardTable(filtered);
            });
        }

        leaderboardButton.addEventListener('click', async () => {
            leaderboardScreen.classList.remove('hidden');
            this.mainScreen.classList.add('hidden');
            document.querySelectorAll('.leaderboard-tab').forEach(tab => {
                tab.classList.remove('active');
                tab.classList.remove('impossible-active');
                if (tab.getAttribute('data-diff') === 'easy') tab.classList.add('active');
            });
            currentLeaderboardDiff = 'easy';
            await updateLeaderboard.call(this);
        });
        if (leaderboardBackButton) {
            leaderboardBackButton.addEventListener('click', () => {
                leaderboardScreen.classList.add('hidden');
                this.mainScreen.classList.remove('hidden');
            });
        }
        leaderboardTabs.addEventListener('click', async (e) => {
            if (e.target.classList.contains('leaderboard-tab')) {
                document.querySelectorAll('.leaderboard-tab').forEach(tab => {
                    tab.classList.remove('active');
                    tab.classList.remove('impossible-active');
                });
                e.target.classList.add('active');
                currentLeaderboardDiff = e.target.getAttribute('data-diff');
                if (currentLeaderboardDiff === 'impossible') {
                    e.target.classList.add('impossible-active');
                }
                await updateLeaderboard.call(this);
            }
        });
        // --- Конец таблицы лидеров ---

        // --- Реакция на смену сложности ---
        const updateImpossibleButtons = () => {
        };
        // Навешиваем обработчики на radio-кнопки сложности
        [this.settingsEasy, this.settingsMedium, this.settingsHard, this.settingsImpossible].forEach(radio => {
            if (radio) radio.addEventListener('change', updateImpossibleButtons);
        });
        // Инициализация состояния кнопок при открытии настроек
        updateImpossibleButtons();

        // --- Клик по заголовку для возврата назад ---
        const settingsHeader = document.querySelector('.settings-header h1');
        if (settingsHeader) {
            settingsHeader.style.cursor = 'pointer';
            settingsHeader.addEventListener('click', () => {
                this.showMainScreen();
            });
        }
        const leaderboardHeader = document.querySelector('.leaderboard-header h1');
        if (leaderboardHeader) {
            leaderboardHeader.style.cursor = 'pointer';
            leaderboardHeader.addEventListener('click', () => {
                document.getElementById('leaderboardScreen').classList.add('hidden');
                this.mainScreen.classList.remove('hidden');
            });
        }
    }

    showMainScreen() {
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
    }

    showSettingsScreen() {
        console.log('Открываю настройки');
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
    }

    saveSettings() {
        if (this.settingsEasy.checked) this.currentDifficulty = this.difficulty = 'easy';
        if (this.settingsMedium.checked) this.currentDifficulty = this.difficulty = 'medium';
        if (this.settingsHard.checked) this.currentDifficulty = this.difficulty = 'hard';
        if (this.settingsImpossible && this.settingsImpossible.checked && !this.settingsImpossible.disabled) this.currentDifficulty = this.difficulty = 'impossible';
        this.timerEnabled = !this.disableTimerCheckbox.checked;
        if (this.funnyModeCheckbox) this.funnyModeEnabled = this.funnyModeCheckbox.checked;
        // Сохраняем выбранную сложность
        localStorage.setItem('savedDifficulty', this.difficulty);
        this.updateBestScoreUI();
        
        // Обновляем состояние кнопок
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
        
        this.showMainScreen();
    }

    startGame() {
        // Синхронизация состояния чекбоксов с переменными класса
        if (this.funnyModeCheckbox) this.funnyModeEnabled = this.funnyModeCheckbox.checked;
        if (this.disableTimerCheckbox) this.timerEnabled = !this.disableTimerCheckbox.checked;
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
        this.updateBestScoreUI();
    }

    restartGame() {
        this.stopTimer();
        this.startGame();
    }

    generateNewLevel() {
        const funnyEmojis = [
            ['🍏','🍎'], ['🐶','🐱'], ['🌞','🌚'], ['🍋','🍌'], ['⚽','🏀'],
            ['🚗','🚕'], ['🎩','👑'], ['🦄','🐴'], ['🍪','🍩'], ['🌵','🌲'],
            ['🐸','🐢'], ['🍉','🍒'], ['🧊','🔥'], ['🐧','🦆'], ['🧀','🍞']
        ];
        const useFunny = this.funnyModeEnabled && Math.random() < 0.05;
        if (useFunny) {
            let emojiPairIdx;
            do {
                emojiPairIdx = Math.floor(Math.random()*funnyEmojis.length);
            } while (emojiPairIdx === this.prevEmojiPairIndex && funnyEmojis.length > 1);
            this.prevEmojiPairIndex = emojiPairIdx;
            const [baseEmoji, diffEmoji] = funnyEmojis[emojiPairIdx];
            let newIndex;
            do {
                newIndex = Math.floor(Math.random() * this.gridSize * this.gridSize);
            } while (this.prevDifferentColorIndex !== null && newIndex === this.prevDifferentColorIndex && this.gridSize * this.gridSize > 1);
            this.prevDifferentColorIndex = newIndex;
            this.differentColorIndex = newIndex;
            this.grid.innerHTML = '';
            this.grid.style.gridTemplateColumns = `repeat(${this.gridSize}, 1fr)`;
            for (let i = 0; i < this.gridSize * this.gridSize; i++) {
                const item = document.createElement('div');
                item.className = 'grid-item';
                item.style.background = 'none';
                item.style.display = 'flex';
                item.style.alignItems = 'center';
                item.style.justifyContent = 'center';
                item.style.fontSize = '2.5rem';
                item.textContent = i === this.differentColorIndex ? diffEmoji : baseEmoji;
                item.addEventListener('click', () => this.handleClick(i));
                this.grid.appendChild(item);
            }
            return;
        }
        // Генерируем baseColor только по hue
        const h = Math.floor(Math.random() * 360);
        const baseColor = `hsl(${h}, 70%, 50%)`;
        const differentColor = this.getDifferentColor(baseColor);
        // Выбираем индекс, отличный от предыдущего
        let newIndex;
        do {
            newIndex = Math.floor(Math.random() * this.gridSize * this.gridSize);
        } while (this.prevDifferentColorIndex !== null && newIndex === this.prevDifferentColorIndex && this.gridSize * this.gridSize > 1);
        this.prevDifferentColorIndex = newIndex;
        this.differentColorIndex = newIndex;
        
        this.grid.innerHTML = '';
        this.grid.style.gridTemplateColumns = `repeat(${this.gridSize}, 1fr)`;
        for (let i = 0; i < this.gridSize * this.gridSize; i++) {
            const item = document.createElement('div');
            item.className = 'grid-item';
            item.style.backgroundColor = i === this.differentColorIndex ? differentColor : baseColor;
            item.addEventListener('click', () => this.handleClick(i));
            this.grid.appendChild(item);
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
                localStorage.setItem('impossibleUnlocked', 'true');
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
                console.log('[startTimer] Таймер дошёл до нуля, вызываю endGame');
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
        const key = 'bestScore_' + (this.currentDifficulty || 'easy');
        const score = Number(localStorage.getItem(key)) || 0;
        if (this.bestScoreElement) {
            this.bestScoreElement.textContent = score;
            // --- Корона ---
            const parent = this.bestScoreElement.closest('.best-score');
            if (parent) {
                let crown = parent.querySelector('.crown-svg, .crown-img');
                if (crown) crown.remove();
                let showCrown = false;
                if (this.currentDifficulty === 'easy' && score >= 500) showCrown = true;
                if (this.currentDifficulty === 'medium' && score >= 300) showCrown = true;
                if (this.currentDifficulty === 'hard' && score >= 150) showCrown = true;
                if (this.currentDifficulty === 'impossible' && score >= 50) showCrown = true;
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
        console.log('[endGame] called');
        try {
            this.isGameRunning = false;
            this.stopTimer();
            if (this.score === 0) {
                this.showMainScreen();
                return;
            }
            const key = 'bestScore_' + (this.difficulty || 'easy');
            const prev = Number(localStorage.getItem(key)) || 0;
            if (this.score > prev) {
                localStorage.setItem(key, this.score);
                this.updateBestScoreUI();
            }
            // alert(`Игра окончена! Ваш счет: ${this.score}`);
            this.showSaveResultModal();
        } catch (e) {
            console.error('Ошибка в endGame:', e);
        }
    }

    showSaveResultModal() {
        try {
            console.log('[showSaveResultModal] funnyModeEnabled:', this.funnyModeEnabled, 'timerEnabled:', this.timerEnabled);
            const saveResultModal = document.getElementById('saveResultModal');
            console.log('[showSaveResultModal] saveResultModal:', saveResultModal);
            const modalTitleBlock = saveResultModal && saveResultModal.querySelector('.modal-title-block');
            console.log('[showSaveResultModal] modalTitleBlock:', modalTitleBlock);
            const modalTitle = modalTitleBlock && modalTitleBlock.querySelector('.modal-title');
            console.log('[showSaveResultModal] modalTitle:', modalTitle);
            const modalSubtitle = modalTitleBlock && modalTitleBlock.querySelector('.modal-subtitle');
            console.log('[showSaveResultModal] modalSubtitle:', modalSubtitle);
            const saveResultForm = saveResultModal && saveResultModal.querySelector('.save-result-form');
            console.log('[showSaveResultModal] saveResultForm:', saveResultForm);
            const modalButtons = saveResultModal && saveResultModal.querySelector('.modal-buttons');
            console.log('[showSaveResultModal] modalButtons:', modalButtons);
            // Сохраняем стандартное содержимое
            const defaultTitle = 'Хотите сохранить результат?';
            const defaultSubtitle = 'Он отобразится в таблице лидеров 🥇';
            const defaultFormDisplay = saveResultForm.style.display;
            const defaultButtons = modalButtons.innerHTML;

            // Проверка на читы
            const cheatsEnabled = !this.timerEnabled || this.funnyModeEnabled;
            if (cheatsEnabled) {
                // Подменяем содержимое
                modalTitle.textContent = 'Спасибо за игру!';
                modalSubtitle.textContent = 'Игра с читами не учитывается в таблице лидеров 😏';
                saveResultForm.style.display = 'none';
                modalButtons.innerHTML = '<button id="cheatOkButton" class="btn-primary-modal btn-fullwidth">Буду знать 🙏</button>';
                saveResultModal.classList.remove('hidden');
                // Обработчик для кнопки
                const cheatOkButton = document.getElementById('cheatOkButton');
                cheatOkButton.onclick = () => {
                    saveResultModal.classList.add('hidden');
                    // Возвращаем стандартное содержимое
                    modalTitle.textContent = defaultTitle;
                    modalSubtitle.textContent = defaultSubtitle;
                    saveResultForm.style.display = defaultFormDisplay;
                    modalButtons.innerHTML = defaultButtons;
                    this.showMainScreen();
                };
                // Крестик
                const closeSaveResultModal = document.getElementById('closeSaveResultModal');
                closeSaveResultModal.onclick = () => {
                    saveResultModal.classList.add('hidden');
                    // Возвращаем стандартное содержимое
                    modalTitle.textContent = defaultTitle;
                    modalSubtitle.textContent = defaultSubtitle;
                    saveResultForm.style.display = defaultFormDisplay;
                    modalButtons.innerHTML = defaultButtons;
                    this.showMainScreen();
                };
                // Не показываем поле для имени и обычные кнопки
                return;
            }
            // Обычный сценарий
            this.playerNameInput.value = '';
            this.saveResultButton.disabled = true;
            saveResultModal.classList.remove('hidden');
            console.log('[showSaveResultModal] modal hidden:', saveResultModal.classList.contains('hidden'));
            this.playerNameInput.focus();
            this.playerNameError.textContent = '';
            // Не буду
            const skipSaveButton = document.getElementById('skipSaveButton');
            skipSaveButton.onclick = () => {
                saveResultModal.classList.add('hidden');
                this.showMainScreen();
            };
            // Крестик
            const closeSaveResultModal = document.getElementById('closeSaveResultModal');
            closeSaveResultModal.onclick = () => {
                saveResultModal.classList.add('hidden');
                this.showMainScreen();
            };
        } catch (e) {
            console.error('Ошибка в showSaveResultModal:', e);
        }
    }

    updateImpossibleRadio() {
        if (!this.settingsImpossible) return;
        const impossibleHint = document.getElementById('impossibleHint');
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
        if (!this.playerNameInput || !this.saveResultButton) return;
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
        if (!this.playerNameInput || !this.saveResultButton) return;
        if (this.playerNameInput.value.trim().length < 3) {
            this.playerNameError.textContent = 'Введите минимум 3 символа';
            this.saveResultButton.disabled = true;
            return;
        }
        
        const result = {
            name: this.playerNameInput.value.trim(),
            score: this.score,
            difficulty: this.difficulty,
            date: new Date().toISOString().slice(0, 10)
        };
        
        // Сохраняем в Firebase
        const saved = await saveResultToFirebase(result);
        
        // В любом случае сохраняем локально как резерв
        this.localLeaderboard = getLocalLeaderboard();
        this.localLeaderboard.push(result);
        saveLocalLeaderboard(this.localLeaderboard);
        
        document.getElementById('saveResultModal').classList.add('hidden');
        this.showMainScreen();
        
        // Показываем уведомление об успешном сохранении
        this.showNotification(saved ? 'Результаты сохранены' : 'Результат сохранён только на этом устройстве');
    }
}

// Инициализация игры при загрузке страницы
window.addEventListener('load', () => {
    const game = new ColorDifferenceGame();
    
    // Обновляем состояние кнопок в соответствии с сохраненной сложностью
    function updateButtonsState() {
        const difficulty = localStorage.getItem('savedDifficulty') || 'easy';
        const playButton = document.getElementById('playButton');
        const settingsSaveButton = document.getElementById('settingsSaveButton');
        
        if (difficulty === 'impossible') {
            playButton.classList.add('impossible-active');
            playButton.textContent = 'Играть 😈';
            if (settingsSaveButton) {
                settingsSaveButton.classList.add('impossible-active');
                settingsSaveButton.textContent = 'Сохранить 👾';
            }
        } else {
            playButton.classList.remove('impossible-active');
            playButton.textContent = 'Играть 🎮';
            if (settingsSaveButton) {
                settingsSaveButton.classList.remove('impossible-active');
                settingsSaveButton.textContent = 'Сохранить 💾';
            }
        }
    }
    
    // Вызываем обновление состояния кнопок при загрузке
    updateButtonsState();
    
    // --- Цветной H1 с одной выделенной буквой ---
    const h1 = document.querySelector('h1');
    let prevColor = null;
    let prevSpecialColor = null;
    let prevIdx = null;
    let mobileAnimationInterval = null;

    function getRandomHSL() {
        return [
            Math.floor(Math.random() * 360),
            80, // фиксированная насыщенность
            Math.floor(Math.random() * 30) + 40 // яркость 40-70%
        ];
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
        // Десктопная версия
        h1.addEventListener('mouseenter', updateH1Colors);

        // Мобильная версия
        if (window.innerWidth <= 991) {
            mobileAnimationInterval = setInterval(updateH1Colors, 1500);
        }

        // Обработчик изменения размера окна
        window.addEventListener('resize', () => {
            if (window.innerWidth <= 991 && !mobileAnimationInterval) {
                mobileAnimationInterval = setInterval(updateH1Colors, 1500);
            } else if (window.innerWidth > 991 && mobileAnimationInterval) {
                clearInterval(mobileAnimationInterval);
                mobileAnimationInterval = null;
            }
        });
    }

    // --- Мобильный тултип для невозможного уровня ---
    const impossibleLabel = document.querySelector('label.impossible-label-flex.blocked');
    if (impossibleLabel) {
        let tooltipTimeout = null;
        impossibleLabel.addEventListener('click', function(e) {
            if (window.innerWidth > 900) return; // Только для планшета и мобильных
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
});

function formatDateRu(dateStr) {
    const months = [
        'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
        'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'
    ];
    const [year, month, day] = dateStr.split('-');
    return `${Number(day)} ${months[Number(month)-1]} ${year}`;
}

// --- Работа с LocalStorage для лидерборда ---
function getLocalLeaderboard() {
    return JSON.parse(localStorage.getItem('leaderboard') || '[]');
}
function saveLocalLeaderboard(data) {
    localStorage.setItem('leaderboard', JSON.stringify(data));
}

// === Firebase интеграция для таблицы лидеров ===
async function saveResultToFirebase(result) {
    if (!window.firebaseFunctions) {
        console.error('Firebase функции не инициализированы');
        return false;
    }
    
    try {
        const success = await window.firebaseFunctions.saveResult(result);
        if (!success) {
            alert('Ошибка при сохранении результата');
        }
        return success;
    } catch (error) {
        console.error('Ошибка при сохранении в Firebase:', error);
      alert('Ошибка при сохранении в Firebase: ' + error.message);
        return false;
    }
}

async function fetchLeaderboardFromFirebase(callback) {
    if (!window.firebaseFunctions) {
        console.error('Firebase функции не инициализированы');
    callback([]);
    return;
  }
    
    try {
        const data = await window.firebaseFunctions.fetchLeaderboard();
        callback(data);
    } catch (error) {
        console.error('Ошибка при загрузке из Firebase:', error);
      callback([]);
    }
}