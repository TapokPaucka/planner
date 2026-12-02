const taskInput = document.getElementById('task-input');
const sectionSelect = document.getElementById('section-select');
const addBtn = document.getElementById('add-btn');
const taskList = document.getElementById('task-list');
const sectionForm = document.getElementById('section-form');
const sectionNameInput = document.getElementById('section-name');
const sectionMessage = document.getElementById('section-message');

const checklistTab = document.getElementById('checklist-tab');
const flashcardsTab = document.getElementById('flashcards-tab');
const checklistPanel = document.getElementById('checklist-panel');
const flashcardsPanel = document.getElementById('flashcards-panel');
const folderForm = document.getElementById('folder-form');
const folderNameInput = document.getElementById('folder-name');
const folderMessage = document.getElementById('folder-message');
const flashcardForm = document.getElementById('flashcard-form');
const cardFolderSelect = document.getElementById('card-folder');
const cardFrontInput = document.getElementById('card-front');
const cardBackInput = document.getElementById('card-back');
const folderFilterSelect = document.getElementById('folder-filter-select');
const dueCount = document.getElementById('due-count');
const cardTotal = document.getElementById('card-total');
const studyPrompt = document.getElementById('study-prompt');
const studyAnswer = document.getElementById('study-answer');
const showAnswerBtn = document.getElementById('show-answer-btn');
const ratingButtons = document.getElementById('rating-buttons');
const flashcardList = document.getElementById('flashcard-list');

const storageKey = 'planner-vocabulary-cards';
const folderStorageKey = 'planner-vocabulary-folders';
const taskSectionStorageKey = 'planner-checklist-sections';
const taskStorageKey = 'planner-checklist-tasks';
const cards = JSON.parse(localStorage.getItem(storageKey) || '[]');
const folders = JSON.parse(localStorage.getItem(folderStorageKey) || '[]');
const taskSections = JSON.parse(localStorage.getItem(taskSectionStorageKey) || '[]');
const tasks = JSON.parse(localStorage.getItem(taskStorageKey) || '[]');
let currentCardId = null;

function setActiveTab(tab) {
  const showFlashcards = tab === 'flashcards';
  checklistTab.classList.toggle('active', !showFlashcards);
  flashcardsTab.classList.toggle('active', showFlashcards);
  checklistTab.setAttribute('aria-selected', String(!showFlashcards));
  flashcardsTab.setAttribute('aria-selected', String(showFlashcards));
  checklistPanel.hidden = showFlashcards;
  flashcardsPanel.hidden = !showFlashcards;
}

checklistTab.addEventListener('click', () => setActiveTab('checklist'));
flashcardsTab.addEventListener('click', () => setActiveTab('flashcards'));

function addTask() {
  const text = taskInput.value.trim();
  const sectionId = sectionSelect.value;
  if (!text || !taskSections.some((section) => section.id === sectionId)) return;

  tasks.push({
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    text,
    sectionId,
    completed: false
  });
  saveTasks();
  taskInput.value = '';
  renderTaskSections();
}

addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') addTask();
});

function saveTaskSections() {
  localStorage.setItem(taskSectionStorageKey, JSON.stringify(taskSections));
}

function saveTasks() {
  localStorage.setItem(taskStorageKey, JSON.stringify(tasks));
}

function renderSectionSelect() {
  const selectedSection = sectionSelect.value;
  sectionSelect.replaceChildren();

  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = taskSections.length ? 'Choose a section' : 'Create a section first';
  placeholder.disabled = taskSections.length > 0;
  sectionSelect.appendChild(placeholder);

  taskSections.forEach((section) => {
    const option = document.createElement('option');
    option.value = section.id;
    option.textContent = section.name;
    sectionSelect.appendChild(option);
  });

  sectionSelect.value = taskSections.some((section) => section.id === selectedSection)
    ? selectedSection
    : '';
  addBtn.disabled = taskSections.length === 0;
}

function renderTaskSections() {
  taskList.replaceChildren();

  if (!taskSections.length) {
    const emptyMessage = document.createElement('p');
    emptyMessage.className = 'empty-list';
    emptyMessage.textContent = 'Create a section to start organizing your tasks.';
    taskList.appendChild(emptyMessage);
    return;
  }

  taskSections.forEach((section) => {
    const sectionContainer = document.createElement('section');
    const sectionHeader = document.createElement('div');
    const heading = document.createElement('h3');
    const toggleButton = document.createElement('button');
    const list = document.createElement('ul');
    const sectionTasks = tasks.filter((task) => task.sectionId === section.id);
    const isCollapsed = section.collapsed === true;

    sectionContainer.className = 'task-section';
    sectionHeader.className = 'task-section-header';
    heading.textContent = section.name;
    list.id = `tasks-${section.id}`;
    list.hidden = isCollapsed;
    toggleButton.type = 'button';
    toggleButton.className = 'section-toggle';
    toggleButton.textContent = isCollapsed ? 'Expand' : 'Collapse';
    toggleButton.setAttribute('aria-expanded', String(!isCollapsed));
    toggleButton.setAttribute('aria-controls', list.id);
    toggleButton.setAttribute(
      'aria-label',
      `${isCollapsed ? 'Expand' : 'Collapse'} section: ${section.name}`
    );
    toggleButton.addEventListener('click', () => {
      section.collapsed = !section.collapsed;
      list.hidden = section.collapsed;
      toggleButton.textContent = section.collapsed ? 'Expand' : 'Collapse';
      toggleButton.setAttribute('aria-expanded', String(!section.collapsed));
      toggleButton.setAttribute(
        'aria-label',
        `${section.collapsed ? 'Expand' : 'Collapse'} section: ${section.name}`
      );
      saveTaskSections();
    });

    sectionHeader.append(heading, toggleButton);
    sectionContainer.append(sectionHeader, list);

    if (!sectionTasks.length) {
      const emptyItem = document.createElement('li');
      emptyItem.className = 'empty-list';
      emptyItem.textContent = 'No tasks in this section yet.';
      list.appendChild(emptyItem);
    }

    sectionTasks.forEach((task) => {
      const item = document.createElement('li');
      const taskLeft = document.createElement('div');
      const checkbox = document.createElement('input');
      const taskText = document.createElement('span');

      item.className = 'task-item';
      taskLeft.className = 'task-left';
      checkbox.type = 'checkbox';
      checkbox.className = 'task-checkbox';
      checkbox.checked = task.completed;
      taskText.className = 'task-text';
      taskText.textContent = task.text;
      taskText.classList.toggle('completed', task.completed);
      checkbox.addEventListener('change', () => {
        task.completed = checkbox.checked;
        taskText.classList.toggle('completed', task.completed);
        saveTasks();
      });

      taskLeft.append(checkbox, taskText);
      item.appendChild(taskLeft);
      list.appendChild(item);
    });

    taskList.appendChild(sectionContainer);
  });
}

sectionForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const name = sectionNameInput.value.trim();
  if (!name) return;

  if (taskSections.some((section) => section.name.toLocaleLowerCase() === name.toLocaleLowerCase())) {
    sectionMessage.textContent = 'A section with that name already exists.';
    return;
  }

  const section = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    name
  };
  taskSections.push(section);
  saveTaskSections();
  renderSectionSelect();
  sectionSelect.value = section.id;
  sectionMessage.textContent = '';
  sectionForm.reset();
  renderTaskSections();
});

function saveCards() {
  localStorage.setItem(storageKey, JSON.stringify(cards));
}

function saveFolders() {
  localStorage.setItem(folderStorageKey, JSON.stringify(folders));
}

function renderFolderSelects() {
  const selectedCardFolder = cardFolderSelect.value;
  const selectedFilter = folderFilterSelect.value || 'all';
  cardFolderSelect.replaceChildren();
  folderFilterSelect.replaceChildren();

  const unfiledOption = document.createElement('option');
  unfiledOption.value = '';
  unfiledOption.textContent = 'Unfiled';
  cardFolderSelect.appendChild(unfiledOption);

  const allOption = document.createElement('option');
  allOption.value = 'all';
  allOption.textContent = 'All folders';
  folderFilterSelect.appendChild(allOption);

  const filterUnfiledOption = document.createElement('option');
  filterUnfiledOption.value = '';
  filterUnfiledOption.textContent = 'Unfiled';
  folderFilterSelect.appendChild(filterUnfiledOption);

  folders.forEach((folder) => {
    const cardOption = document.createElement('option');
    cardOption.value = folder.id;
    cardOption.textContent = folder.name;
    cardFolderSelect.appendChild(cardOption);

    const filterOption = document.createElement('option');
    filterOption.value = folder.id;
    filterOption.textContent = folder.name;
    folderFilterSelect.appendChild(filterOption);
  });

  cardFolderSelect.value = folders.some((folder) => folder.id === selectedCardFolder)
    ? selectedCardFolder
    : '';
  folderFilterSelect.value = selectedFilter === 'all' || selectedFilter === ''
    || folders.some((folder) => folder.id === selectedFilter)
    ? selectedFilter
    : 'all';
}

function getVisibleCards() {
  const selectedFolder = folderFilterSelect.value;
  if (selectedFolder === 'all') return cards;
  return cards.filter((card) => (card.folderId || '') === selectedFolder);
}

function getDueCards() {
  const now = Date.now();
  return getVisibleCards()
    .filter((card) => card.due <= now)
    .sort((a, b) => a.due - b.due);
}

function renderStudyCard() {
  const visibleCards = getVisibleCards();
  const dueCards = getDueCards();
  dueCount.textContent = `${dueCards.length} due`;
  currentCardId = dueCards.length ? dueCards[0].id : null;
  studyAnswer.hidden = true;
  showAnswerBtn.hidden = !currentCardId;
  ratingButtons.hidden = true;

  if (!currentCardId) {
    studyPrompt.textContent = visibleCards.length
      ? 'You are all caught up. Come back when a card is due.'
      : 'This folder is empty. Add a flashcard to get started.';
    studyAnswer.textContent = '';
    return;
  }

  studyPrompt.textContent = cards.find((card) => card.id === currentCardId).front;
}

function renderCardList() {
  const visibleCards = getVisibleCards();
  flashcardList.replaceChildren();
  cardTotal.textContent = `${visibleCards.length} cards`;

  if (!visibleCards.length) {
    const emptyItem = document.createElement('li');
    emptyItem.className = 'empty-list';
    emptyItem.textContent = 'No cards in this folder yet.';
    flashcardList.appendChild(emptyItem);
    return;
  }

  visibleCards.forEach((card) => {
    const item = document.createElement('li');
    const textContainer = document.createElement('div');
    const front = document.createElement('span');
    const back = document.createElement('span');
    const folderLabel = document.createElement('span');
    const deleteButton = document.createElement('button');

    front.className = 'flashcard-front';
    front.textContent = card.front;
    back.className = 'flashcard-back';
    back.textContent = card.back;
    folderLabel.className = 'flashcard-folder';
    const folder = folders.find((item) => item.id === card.folderId);
    folderLabel.textContent = folder ? folder.name : 'Unfiled';
    textContainer.append(front, back, folderLabel);
    deleteButton.type = 'button';
    deleteButton.className = 'delete-card-btn';
    deleteButton.textContent = 'Delete';
    deleteButton.setAttribute('aria-label', `Delete card: ${card.front}`);
    deleteButton.addEventListener('click', () => {
      const cardIndex = cards.findIndex((item) => item.id === card.id);
      if (cardIndex === -1) return;
      cards.splice(cardIndex, 1);
      saveCards();
      renderCardList();
      renderStudyCard();
    });

    item.append(textContainer, deleteButton);
    flashcardList.appendChild(item);
  });
}

folderForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const name = folderNameInput.value.trim();
  if (!name) return;

  if (folders.some((folder) => folder.name.toLocaleLowerCase() === name.toLocaleLowerCase())) {
    folderMessage.textContent = 'A folder with that name already exists.';
    return;
  }

  const folder = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    name
  };
  folders.push(folder);
  saveFolders();
  renderFolderSelects();
  cardFolderSelect.value = folder.id;
  folderFilterSelect.value = folder.id;
  folderMessage.textContent = '';
  folderForm.reset();
  renderCardList();
  renderStudyCard();
});

folderFilterSelect.addEventListener('change', () => {
  renderCardList();
  renderStudyCard();
});

flashcardForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const front = cardFrontInput.value.trim();
  const back = cardBackInput.value.trim();
  if (!front || !back) return;

  cards.push({
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    front,
    back,
    folderId: cardFolderSelect.value,
    due: Date.now(),
    interval: 0,
    repetitions: 0,
    easeFactor: 2.5
  });
  saveCards();
  flashcardForm.reset();
  renderCardList();
  renderStudyCard();
});

showAnswerBtn.addEventListener('click', () => {
  const card = cards.find((item) => item.id === currentCardId);
  if (!card) return;
  studyAnswer.textContent = card.back;
  studyAnswer.hidden = false;
  showAnswerBtn.hidden = true;
  ratingButtons.hidden = false;
});

ratingButtons.addEventListener('click', (event) => {
  const rating = event.target.dataset.rating;
  const card = cards.find((item) => item.id === currentCardId);
  if (!card || !rating) return;

  if (rating === 'again') {
    card.repetitions = 0;
    card.interval = 1;
    card.easeFactor = Math.max(1.3, card.easeFactor - 0.2);
  } else if (rating === 'hard') {
    card.interval = Math.max(1, card.interval * 1.2);
    card.repetitions += 1;
    card.easeFactor = Math.max(1.3, card.easeFactor - 0.15);
  } else if (rating === 'good') {
    if (card.repetitions === 0) card.interval = 1;
    else if (card.repetitions === 1) card.interval = 6;
    else card.interval *= card.easeFactor;
    card.repetitions += 1;
  } else if (rating === 'easy') {
    card.interval = card.repetitions === 0
      ? 4
      : Math.max(1, card.interval * card.easeFactor * 1.3);
    card.repetitions += 1;
    card.easeFactor += 0.15;
  } else {
    return;
  }

  card.due = Date.now() + card.interval * 24 * 60 * 60 * 1000;
  saveCards();
  renderStudyCard();
  renderCardList();
});

renderSectionSelect();
renderTaskSections();
renderFolderSelects();
renderCardList();
renderStudyCard();
